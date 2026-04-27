# Learning Tutor

A Socratic coding chatbot for college students — built on the principles surfaced in our interviews with UC Berkeley CS/Data TAs about AI in CS education.

It is **not** a code generator. It's a tutor: it asks what you've tried, helps you build the mental model, scaffolds you through the problem, and only escalates the help when you've actually engaged. The system prompt is a deployable adaptation of the [`learning-tutor` Claude Code skill](../learning-tutor-project/learning-tutor/SKILL.md) (in this same repo).

## Stack

- Next.js 16 (App Router) + Tailwind v4
- Vercel AI SDK v6 (`ai` + `@ai-sdk/anthropic` + `@ai-sdk/react`)
- Anthropic `claude-sonnet-4-5`
- Streaming responses via `streamText` and `useChat`

## Run locally

1. Install deps:
   ```bash
   npm install
   ```
2. Get an Anthropic API key at <https://console.anthropic.com/settings/keys>.
3. Create `.env.local`:
   ```bash
   cp .env.local.example .env.local
   # then edit and paste your key
   ```
4. Start the dev server:
   ```bash
   npm run dev
   ```
5. Open <http://localhost:3000>.

## Deploy to Vercel

### Option A — Vercel CLI (fastest)

```bash
npm install -g vercel
vercel login                # one time
vercel                      # follow prompts; pick "create new project"
vercel env add ANTHROPIC_API_KEY production   # paste key when prompted
vercel --prod
```

### Option B — GitHub + Vercel dashboard

1. Push this folder to a GitHub repo.
2. Go to <https://vercel.com/new> and import the repo.
3. In the project settings, add an environment variable:
   - `ANTHROPIC_API_KEY` = your Anthropic API key
4. Deploy. Vercel auto-detects Next.js and you get a URL like `learning-tutor.vercel.app`.

That's it — the API route at `/api/chat` is a serverless function that streams responses. No additional config needed; `maxDuration = 60` is set in the route handler.

## How the tutoring behavior works

The system prompt in `lib/system-prompt.ts` encodes:

- **Productive struggle** — never give answers immediately
- **Calibrate friction to engagement** — students who genuinely tried get more help
- **Three-step soft-refusal ladder** when a student demands code
- **Debugging discipline** — teach the meta-skills (read-the-error, trace-on-small-input)
- **Six-tier hint hierarchy** (question → analogy → worked-different-example → pseudocode → snippet → annotated code)
- **Ask once for context** when ambiguous between learning and shipping
- **Route to other resources** — course spec, OH, peers, docs, past exams

These were validated with a small eval suite (`learning-tutor-project/learning-tutor-workspace/iteration-1/`) showing the prompted behavior at 100% pass rate vs. 53% baseline.

## Files

```
app/
├── api/chat/route.ts     — streaming chat endpoint (POST)
├── layout.tsx
├── page.tsx              — chat UI with example starters
└── globals.css
lib/
└── system-prompt.ts      — the tutor persona (edit to tune behavior)
```

## Tuning the tutor

The single biggest knob is `lib/system-prompt.ts`. The "Calibrating friction" section is where the model gets its judgment about how hard to push back vs. just answer. If responses feel too gatekeepy, soften that section. If responses feel too eager to dump answers, strengthen the soft-refusal ladder.

The chatbot uses temperature 0.7 — bump down if you want more consistent responses, up if you want more variety in how it asks questions.
