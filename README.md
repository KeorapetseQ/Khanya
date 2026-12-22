# Khanya

**Khanya** ("light" in Sesotho) helps LGCSE students in Lesotho find the universities, colleges, courses and scholarships they qualify for.

Students enter their LGCSE subjects and grades and Khanya:

- shows every course they qualify for, grouped by institution
- highlights their **top 5** best-fit courses
- lists **"almost eligible"** courses and says exactly which grade is missing
- lists scholarships and bursaries (such as the NMDS loan bursary) and **checks which ones the student’s grades meet**
- shows **what improving one grade would unlock** (What-if simulator)
- shows **when bursaries usually open**, with phone calendar reminders (Key Dates)
- offers an **AI Advisor** chat that gives personal advice based on their results

The app is built mobile-first, because most students will use a phone.

---

## Tech stack

- [Next.js](https://nextjs.org) (App Router) + TypeScript + Tailwind CSS
- [Framer Motion](https://motion.dev) (the `motion` package) for animations
- Data stored as typed TypeScript files in [`/data`](data) (no database)
- AI Advisor via **Google Gemini** (free tier) or the **Anthropic API** (`claude-sonnet-5-5`, paid), called from a server route so the API key stays secret
- [Vitest](https://vitest.dev) for unit tests

## Getting started

You need **Node.js 20.9 or newer** (22 LTS recommended).

```bash
# 1. Install dependencies
npm install

# 2. Add an AI key (needed only for the AI Advisor)
cp .env.example .env.local
#    then open .env.local and set GEMINI_API_KEY=...  (free: https://aistudio.google.com/apikey)
#    or ANTHROPIC_API_KEY=...  (paid credits: https://console.anthropic.com)

# 3. Start the development server
npm run dev
```

Open <http://localhost:3000>.

The rest of the app works without an API key. Only the AI Advisor page needs it.

### Useful scripts

| Command             | What it does                          |
| ------------------- | ------------------------------------- |
| `npm run dev`       | Start the development server          |
| `npm test`          | Run the unit tests once               |
| `npm run test:watch`| Run tests in watch mode               |
| `npm run typecheck` | Check TypeScript types                |
| `npm run lint`      | Run ESLint                            |
| `npm run build`     | Build for production                  |
| `npm start`         | Run the production build              |

---

## Project structure

```
data/                      Seed data (edit these to update the app)
  institutions.ts          Universities and colleges
  courses.ts               Courses + entry requirements
  scholarships.ts          Scholarships and bursaries
  subjects.ts              LGCSE subjects for the dropdown
src/
  config/grades.ts         Grade → points mapping, ranking weights, "almost" rules
  lib/
    types.ts               Data types (schema)
    eligibility.ts         Eligibility engine (pure functions)
    ranking.ts             Scoring and top-5 ranking (pure functions)
    matches.ts             Runs eligibility + ranking over all courses
    advisor-prompt.ts      Builds the AI system prompt from app data + student results
    profile.ts             Validates saved/sent student data
    bursaries.ts           Bursary matching (checks grades against each bursary’s rules)
    whatif.ts              What-if simulator (compare results, best one-grade improvements)
    keydates.ts            Estimates next application windows + builds calendar (.ics) files
    storage.ts             Saves results in the browser (localStorage)
  config/images.ts         Every photo used on the site (path, alt text, credit)
  config/site.ts           Khanya's contact details and navigation links
  components/              Shared UI (header, footer, cards, badges, Markdown)
    motion.tsx             Reusable animations (Reveal, TiltCard, CountUp, WordReveal…)
    theme.tsx              Dark/light toggle
    home/                  Home page sections
  app/
    page.tsx               Home
    results/               Results entry form
    matches/               My matches (top 5, bursaries you may qualify for, all eligible, almost eligible)
    what-if/               What-if grade simulator
    key-dates/             Key dates calendar + .ics reminders
    universities/          Universities list + [id] detail pages
    scholarships/          Scholarships with filters
    advisor/               AI Advisor chat
    api/chat/route.ts      Streaming chat endpoint (server-side, uses the API key)
  lib/ai/providers.ts      Gemini and Claude streaming (picked by the key in .env.local)
tests/                     Unit tests
```

## Data schema

All types live in [`src/lib/types.ts`](src/lib/types.ts).

**Institution**: `id`, `name`, `shortName`, `type`, `location`, `website`, `contacts { phone, email, address }`, `applicationDates { opens, closes, note }`, `fees { summary, note }`, `description`, `programmesNote`, `sources[]`, `verify`

**Course**: `id`, `institutionId`, `name`, `faculty`, `qualification` (Certificate / Diploma / Degree), `duration` (as stated, e.g. "4 years", "15 months"), `mode` (Full-time / Part-time / Distance learning), `requirements`, `requirementsText` (the official rule in plain words), `keySubjects`, `interests`, `source`, `verify`, `notes`

**Entry requirements** — written to match the institution's own wording. Example: NUL's BSc ("B or better in Mathematics; C or better in Biology or Physical Science; D or better in English; C in two other subjects; D in the rest"):

```ts
{
  minSubjects: 6,                                   // "sat for a minimum of six subjects"
  required: [
    { subject: "Mathematics", minGrade: "B" },
    { subject: ["Biology", "Physical Science", "Combined Science"], minGrade: "C" }, // any one
    { subject: "English Language", minGrade: "D" },
  ],
  gradeCounts: [
    { grade: "C", count: 4, excluding: ["English Language"] }, // Maths + science + "two other subjects"
    { grade: "D", count: 6 },                                  // "D in the remaining subjects"
  ],
  maxAPS: 26,          // optional: NUL Admission Points Score limit (lower is better)
  maxPoints: { max, slots, label }, // optional: points limit over named subjects (NUL Nursing)
  conditions: [ ... ], // things Khanya can't check: portfolio, interview, psychometric test, ranking
}
```

`requirements: null` means the institution does not publish requirements online (e.g. Limkokwing Lesotho). Those programmes are listed but never matched.

**Scholarship**: `id`, `name`, `provider`, `type` (Lesotho Government / Company / Foundation / NGO / Foreign government), `studyLocation`, `status` (open / annual / paused), `eligibility[]`, `coverage[]`, `deadline` (ISO date or `null`), `deadlineNote`, `howToApply`, `contact`, `link`, `sources[]`, `lastChecked`, `verify`

### Where the data comes from (checked December 2026)

| Institution | Source | Programmes |
| ----------- | ------ | ---------- |
| National University of Lesotho | [Undergraduate Prospectus 2027/2028](https://nul.ls/download/prospectus-2027-2028/), [applications notice](https://nul.ls/download/2027-2028-applications-notice/) (closes 18 March 2027) + faculty pages on nul.ls | 39 direct-entry programmes |
| Lerotholi Polytechnic | [Prospectus 2026](https://www.lp.ac.ls/wp-content/uploads/2026/01/2026-LP-PROSPECTUS.pdf) | 23 programmes |
| Lesotho College of Education | [Programmes Brochure 2026](https://www.lce.ac.ls/Docs/2026/Brochure%20LCE.pdf) | 8 programmes |
| National Health Training College | Programme pages on [nhtc.ac.ls](https://www.nhtc.ac.ls/programmes) | 7 pre-service programmes |
| Centre for Accounting Studies | [BAFS](https://cas.ac.ls/bachelor-of-arts-in-financial-services-bafs/) and [CAT](https://cas.ac.ls/course/certified-accounting-certificate-cat/) pages | 2 programmes |
| Limkokwing (Lesotho) | [Lesotho website](https://limkokwing.net/lesotho-home) | 29 programmes, **no published requirements** (not matched) |
| Botho, IDM, LAC, Maluti, Scott | Nothing usable published online | Not listed — the site says to contact them |

Only programmes a school leaver can enter **directly with LGCSE** are included. Programmes that need a prior diploma or degree, work experience or professional registration, and postgraduate programmes, are left out.

### The `verify` flag

`verify: true` means a detail could not be confirmed from an official source, and the app shows a "Please verify" badge. Courses taken from prospectuses are `verify: false`. Botho, LAC, Maluti and Scott are still marked for checking, as are the India and China scholarships. Requirements change every year — update the data when new prospectuses come out.

## How matching works

### Grade points

Grades are mapped to points in [`src/config/grades.ts`](src/config/grades.ts) (used for ranking):

| A* | A | B | C | D | E | F | G | U |
|----|---|---|---|---|---|---|---|---|
| 8  | 7 | 6 | 5 | 4 | 3 | 2 | 1 | 0 |

NUL's **Admission Points Score (APS)** uses its own scale from the prospectus (2027/2028, section 3): A\*=1, A=2, B=3, C=4, D=5, E=6, F=7, G=8, added up over the best six subjects — **lower is better** (e.g. "APS not exceeding 26").

### Eligibility

For each course, the engine ([`src/lib/eligibility.ts`](src/lib/eligibility.ts)) checks:

1. the number of LGCSE subjects written
2. each required subject and its minimum grade (alternatives allowed, e.g. "Biology or Physical Science")
3. each subject count, e.g. "C or better in 4 subjects" (optionally not counting some subjects)
4. the NUL APS limit, if the programme has one (NUL's 2027/2028 prospectus sets APS 26 or lower for every bachelor's degree)
5. a points limit over a few named subjects, if the programme has one (e.g. NUL Nursing: a total point score of 9 or lower in Mathematics, one science and a second science or English)

A course is **eligible** if all checks pass. It is **almost eligible** if the student misses by at most 2 grade steps in total, across at most 2 requirements, and has taken all the required subjects. These limits are set in `grades.ts`.

Conditions that grades can't show (portfolio, interview, psychometric test, ranking/competition, NMDS sponsorship rules) are shown on the course card. **Meeting the minimum does not guarantee a place.**

### Ranking (top 5)

Each eligible course gets a score from 0 to 100 ([`src/lib/ranking.ts`](src/lib/ranking.ts)):

- **40%**: how far the student exceeds the requirements
- **35%**: the student's grades in the course's key subjects
- **25%**: match with the student's interests (if none are chosen, the other two parts are re-weighted)

## AI Advisor

`POST /api/chat` takes the conversation and the student's saved results. The server **recomputes eligibility itself** from the app data and adds it to the system prompt, together with a summary of all institutions, courses and scholarships. The answer streams back as plain text.

The advisor is told to:

- be friendly and use simple English
- use only the app's data for facts, and say when it is not sure
- remind students to confirm requirements, fees and deadlines with the institution

### Choosing the AI provider

| Provider | Cost | Key | Model |
| -------- | ---- | --- | ----- |
| Google Gemini | Free tier (daily limits, no card needed) | `GEMINI_API_KEY` from [Google AI Studio](https://aistudio.google.com/apikey) | `gemini-3.5-flash-lite` (change with `GEMINI_MODEL`) |
| Anthropic Claude | Paid credits (about $0.01–0.03 per answer) | `ANTHROPIC_API_KEY` from the [Anthropic Console](https://console.anthropic.com) | `claude-sonnet-5-5` |

- If `GEMINI_API_KEY` is set, Gemini is used. Otherwise Claude is used. To force one, set `AI_PROVIDER=gemini` or `AI_PROVIDER=anthropic`.
- Restart `npm run dev` after changing `.env.local`.
- **Privacy note:** on the Gemini free tier, Google may use prompts (including the student's grades) to improve its products. For a public launch, consider a paid tier of either provider.
- If the advisor shows an error, the real reason is printed in the terminal running the server (lines starting with `[advisor:...]`).

API keys are read on the server only and are never sent to the browser.

## Design

- **Theme:** "Khanya" means light, so the design uses sunrise gold glows over deep Lesotho blue, with flag green as an accent. Colours are CSS variables in [`src/app/globals.css`](src/app/globals.css), with a light and a dark set.
- **Dark / light mode:** the switch in the nav bar. The choice is saved in `localStorage` (`khanya.theme`). With no saved choice, the site follows the phone or computer setting. A small script in `<head>` applies the theme before the page paints, so there is no flash.
- **Animations** ([`src/components/motion.tsx`](src/components/motion.tsx)): sections fade in on scroll; cards lift, glow and tilt on hover; the hero headline reveals word by word; numbers count up; top-5 matches pop in one by one; pages fade between each other.
- **Reduced motion:** if the device asks for reduced motion, movement is switched off (Framer Motion's `reducedMotion="user"` plus a CSS fallback), and the matches loading screen is skipped.
- **Accessibility:** skip link, visible focus rings, keyboard-usable carousel and mobile menu (Esc closes it, Tab stays inside it), `aria-current` on the active page, and alt text on every content image.

### Text you should replace before launch

| What                  | Where                                                    |
| --------------------- | -------------------------------------------------------- |
| Student quotes        | [`data/testimonials.ts`](data/testimonials.ts) — currently **sample** quotes, labelled "Sample" on the site. Use real quotes (with permission) and set `sample: false`. |

## Images

Photos live in [`/public/images`](public/images) and are listed in [`src/config/images.ts`](src/config/images.ts). They are shown with `next/image`, which resizes and compresses them automatically. Only the hero image loads straight away; the rest lazy-load.

**To use your own photo:** put the file in `/public/images`, then update `src`, `alt` (describe what is in the photo) and `credit` in `src/config/images.ts`.

| File | What it shows | Used on | Photographer | Source / license |
| ---- | ------------- | ------- | ------------ | ---------------- |
| `nul-admin-block.jpg` | **Real photo:** NUL Administration Block, Roma | NUL card and page | K. Kendall | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:National_University_of_Lesotho_Administration_Block.jpg), **CC BY 2.0 — credit required** (shown on the NUL page and in the footer) |
| `hero-sehlabathebe.jpg` | Hiker crossing green highlands, **Sehlabathebe, Lesotho** | Home hero | Arthur Hickinbotham | [Unsplash](https://unsplash.com/photos/BtCaXJ8BJjY) |
| `lesotho-mountains-lake.jpg` | Green mountains and a winding lake, **Lesotho** | Background of institution pages that show a logo | Tatenda Mapigoti | [Unsplash](https://unsplash.com/photos/5wtBRWXCQp8) |
| `graduates-walking.jpg` | Two graduates in green gowns | Home scholarships section | Raymond Owusu-Afriyie | [Unsplash](https://unsplash.com/photos/PCYPAmfyvvs) |

### Institution cards: photo → logo → initials

Each institution is shown, in this order of preference (see `institutionVisual` in `src/config/images.ts`):

1. **A real campus photo** (`institutionPhotos`): currently only NUL.
2. **The official logo** (`institutionLogos`, files in `/public/images/logos`), downloaded from each institution's own website (Botho's from Wikipedia). Logos are used only to identify the institution.
3. **An initials badge**, made automatically when there is no photo or logo.

| Institution | Shown as | Logo source |
| ----------- | -------- | ----------- |
| NUL | Real campus photo | — |
| Limkokwing | Logo (white, on a dark plate) | [limkokwing.net](https://limkokwing.net/lesotho-home) |
| Lerotholi Polytechnic | Logo | [lp.ac.ls](https://www.lp.ac.ls/) |
| Botho University | Logo | [Wikipedia](https://en.wikipedia.org/wiki/Botho_University) (Botswana version of the brand) |
| Lesotho College of Education | Logo (small: the website only offers a 68px file) | [lce.ac.ls](https://www.lce.ac.ls/) |
| National Health Training College | Logo | [nhtc.ac.ls](https://www.nhtc.ac.ls/) |
| IDM | Logo | [idmbls.com](https://www.idmbls.com/) |
| Lesotho Agricultural College | Initials (LAC) | No official website found |
| Centre for Accounting Studies | Initials (CAS) | The logo file linked on cas.ac.ls is broken (404) |
| Maluti Adventist College | Initials (MAC) | No official website found |
| Scott College of Nursing | Initials (SCN) | No official website found |

**Upgrading a card:** to add a real campus photo, get permission from the institution (or use a freely licensed photo), add it to `images` with `realCampus: true`, `credit` and `license`, and point the institution to it in `institutionPhotos`. To add a logo, put the file in `/public/images/logos` and add it to `institutionLogos` (set `dark: true` for white logos).

**Notes**

- Freely licensed photos of campuses other than NUL could not be found (Wikimedia Commons was searched). Photos on the institutions' own websites are copyrighted, so ask before using them.
- No suitable free photo of **Maletsunyane Falls** was found. If you have your own, add it as a new entry in `images.ts`.
- The footer "Photo credits" list is built from `images.ts`, so it updates when you change photos.

## Scholarships research

The scholarships in [`data/scholarships.ts`](data/scholarships.ts) are for **undergraduate** study and were researched from official pages and Lesotho news reports (each entry lists its `sources` and `lastChecked` date).

- Left out on purpose: postgraduate-only schemes (e.g. Chevening), secondary-school bursaries (e.g. Standard Lesotho Bank, Capernaum Trust, the Ministry of Social Development's OVC bursary), and schemes that could not be confirmed.
- **Letšeng Diamonds** is marked **paused**: it announced in February 2026 that it would not take new scholars for the 2026 intake.
- Most schemes open **once a year**. When a new call is announced, update `deadline`, `deadlineNote`, `status` and `lastChecked`.

## Bursary matching, What-if and Key dates

**Bursary matching** ([`src/lib/bursaries.ts`](src/lib/bursaries.ts)). Each scholarship can have `criteria` in [`data/scholarships.ts`](data/scholarships.ts):

| Rule | Example |
| ---- | ------- |
| `minAveragePercent` | Vodacom: 70% average. Grades are turned into an approximate % using `GRADE_PERCENT` in `grades.ts` (A*=90, A=80, B=70, C=60…). |
| `minGradeCount` | Moshoeshoe I: at least 7 As |
| `requiresCourseMatch` | NMDS: the student must qualify for a course |
| `fields` | STEM only (matched with the student’s interests) |
| `maxAge`, `needBased`, `otherConditions` | Shown as “You also need” — Khanya cannot check these |
| `lgcseNotEnough` | NMDS South Africa: needs A-Level/Matric etc. |

Results: **Your grades meet the requirements**, **You may be able to apply** (no grade rule to check), **Not yet** (with what is missing), **Needs more than LGCSE**, or **Paused**. Shown on My matches and on each scholarship card.

**What-if simulator** ([`src/lib/whatif.ts`](src/lib/whatif.ts), page `/what-if`). “Quick wins” tries improving each subject by one grade and ranks the changes by how many courses and bursaries they unlock. The sandbox lets students change any grade or add a subject. Saved results are never changed.

**Key dates** ([`src/lib/keydates.ts`](src/lib/keydates.ts), page `/key-dates`). Scholarships with a `window` (last confirmed open/close dates) are moved forward to the next year to estimate when they will open again. Students can download an `.ics` file (works with Google, Samsung and Apple calendars) with an alert the day before. **These are estimates** and the page says so — when a scheme announces new dates, update `window` in `data/scholarships.ts`.

## Privacy

Student results are stored **only in the browser** (localStorage). They are sent to the server only when the student uses the AI Advisor, so the advice can be personal. Nothing is stored on the server.

## Disclaimer

Khanya is a guide only. Entry requirements, fees and dates change every year. Always confirm with the institution before applying.
