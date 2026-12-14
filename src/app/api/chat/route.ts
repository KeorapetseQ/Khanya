import { buildSystemPrompt } from "@/lib/advisor-prompt";
import { sanitizeProfile } from "@/lib/profile";
import { AdvisorError, pickProvider, streamAnthropic, streamGemini, type ChatMessage } from "@/lib/ai/providers";

const MAX_MESSAGES = 40;
const MAX_CHARS = 4000;

function validMessages(value: unknown): ChatMessage[] | null {
  if (!Array.isArray(value) || value.length === 0) return null;
  const msgs = value.slice(-MAX_MESSAGES);
  const out: ChatMessage[] = [];
  for (const m of msgs) {
    if (!m || (m.role !== "user" && m.role !== "assistant") || typeof m.content !== "string") return null;
    const content = m.content.trim().slice(0, MAX_CHARS);
    if (content) out.push({ role: m.role, content });
  }
  // The conversation must start and end with the student.
  while (out.length && out[0].role !== "user") out.shift();
  if (out.length === 0 || out[out.length - 1].role !== "user") return null;
  return out;
}

export async function POST(req: Request) {
  const provider = pickProvider();
  if (!provider) {
    return Response.json(
      { error: "The AI Advisor is not set up yet. Add GEMINI_API_KEY (free) or ANTHROPIC_API_KEY to .env.local and restart the server." },
      { status: 503 },
    );
  }

  let body: { messages?: unknown; profile?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  const messages = validMessages(body.messages);
  if (!messages) return Response.json({ error: "Please send a message." }, { status: 400 });

  // Eligibility is recomputed on the server from the app's own data, so the advice is grounded.
  const system = buildSystemPrompt(sanitizeProfile(body.profile));
  const run = provider === "gemini" ? streamGemini : streamAnthropic;

  const encoder = new TextEncoder();
  const abort = new AbortController();
  req.signal.addEventListener("abort", () => abort.abort());

  const readable = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (text: string) => {
        try {
          controller.enqueue(encoder.encode(text));
        } catch {
          // stream already closed (student left the page)
        }
      };
      try {
        await run({ system, messages, signal: abort.signal, send });
      } catch (err) {
        if (abort.signal.aborted) {
          // The student closed the page or pressed stop; nothing to report.
        } else if (err instanceof AdvisorError) {
          console.error(`[advisor:${provider}]`, err.detail);
          send(`\n\n⚠ ${err.studentMessage}`);
        } else {
          console.error(`[advisor:${provider}] stream error`, err);
          send("\n\n⚠ The connection was interrupted. Please try again.");
        }
      } finally {
        try {
          controller.close();
        } catch {
          // already closed
        }
      }
    },
    cancel() {
      abort.abort();
    },
  });

  return new Response(readable, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });
}
