/**
 * AI providers for the advisor. Each one streams text to `send` and throws on API errors.
 *
 * Which one is used (see pickProvider):
 *   - AI_PROVIDER=gemini | anthropic   (optional, forces one)
 *   - otherwise Gemini if GEMINI_API_KEY is set (free tier available),
 *     else Anthropic if ANTHROPIC_API_KEY is set.
 */
import Anthropic from "@anthropic-ai/sdk";
import { ApiError, GoogleGenAI } from "@google/genai";

export type ChatMessage = { role: "user" | "assistant"; content: string };
export type Provider = "gemini" | "anthropic";

export interface StreamArgs {
  system: { stable: string; student: string };
  messages: ChatMessage[];
  signal: AbortSignal;
  send: (text: string) => void;
}

/** Friendly message for the student, plus details for the server log. */
export class AdvisorError extends Error {
  constructor(
    public readonly studentMessage: string,
    public readonly detail: string,
  ) {
    super(detail);
  }
}

export function pickProvider(): Provider | null {
  const forced = process.env.AI_PROVIDER?.toLowerCase();
  if (forced === "gemini" || forced === "anthropic") return forced;
  if (process.env.GEMINI_API_KEY) return "gemini";
  if (process.env.ANTHROPIC_API_KEY) return "anthropic";
  return null;
}

// ---------------- Google Gemini ----------------

export const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

export async function streamGemini({ system, messages, signal, send }: StreamArgs): Promise<void> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  let wrote = false;
  let finish: string | undefined;
  try {
    const stream = await ai.models.generateContentStream({
      model: GEMINI_MODEL,
      contents: messages.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      })),
      config: {
        systemInstruction: `${system.stable}\n\n${system.student}`,
        maxOutputTokens: 4096,
        abortSignal: signal,
      },
    });
    for await (const chunk of stream) {
      const text = chunk.text;
      if (text) {
        send(text);
        wrote = true;
      }
      finish = chunk.candidates?.[0]?.finishReason ?? finish;
    }
  } catch (err) {
    if (err instanceof ApiError) {
      if (err.status === 429)
        throw new AdvisorError("The advisor is busy right now (free limit reached). Please try again in a minute.", `Gemini 429: ${err.message}`);
      if (err.status === 400 || err.status === 401 || err.status === 403)
        throw new AdvisorError("The AI Advisor is not set up correctly. Please check the server setup.", `Gemini ${err.status}: ${err.message}`);
      if (err.status === 404)
        throw new AdvisorError("The AI Advisor is not set up correctly. Please check the server setup.", `Gemini model "${GEMINI_MODEL}" not found: ${err.message}`);
      throw new AdvisorError("Something went wrong on our side. Please try again.", `Gemini ${err.status}: ${err.message}`);
    }
    throw err;
  }
  if (finish === "SAFETY" || (!wrote && finish && finish !== "STOP")) {
    send(`${wrote ? "\n\n" : ""}Sorry, I can't help with that. Please ask me about courses, careers, applications or bursaries.`);
  } else if (finish === "MAX_TOKENS") {
    send("\n\n(My answer was cut short — ask me to continue.)");
  } else if (!wrote) {
    send("Sorry, I couldn't come up with an answer. Please try asking in a different way.");
  }
}

// ---------------- Anthropic Claude ----------------

export const ANTHROPIC_MODEL = "claude-sonnet-5-5";

export async function streamAnthropic({ system, messages, signal, send }: StreamArgs): Promise<void> {
  const client = new Anthropic();
  const stream = client.beta.messages.stream(
    {
      model: ANTHROPIC_MODEL,
      max_tokens: 16000,
      output_config: { effort: "medium" },
      // If the model declines a request for safety reasons, the API retries on a fallback model.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: [
        { type: "text", text: system.stable, cache_control: { type: "ephemeral" } },
        { type: "text", text: system.student },
      ],
      messages,
    },
    { signal },
  );
  stream.on("text", send);
  try {
    const final = await stream.finalMessage();
    if (final.stop_reason === "refusal") {
      send("\n\nSorry, I can't help with that. Please ask me about courses, careers, applications or bursaries.");
    } else if (final.stop_reason === "max_tokens") {
      send("\n\n(My answer was cut short — ask me to continue.)");
    }
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError)
      throw new AdvisorError("The AI Advisor is not set up correctly. Please check the server setup.", `Anthropic auth: ${err.message}`);
    if (err instanceof Anthropic.RateLimitError)
      throw new AdvisorError("The advisor is busy right now. Please try again in a minute.", `Anthropic 429: ${err.message}`);
    if (err instanceof Anthropic.APIError)
      throw new AdvisorError("Something went wrong on our side. Please try again.", `Anthropic ${err.status}: ${err.message}`);
    throw err;
  }
}
