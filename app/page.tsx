"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";

export default function Home() {
  const [input, setInput] = useState("");
  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  });

  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 240) + "px";
  }, [input]);

  const isLoading = status === "submitted" || status === "streaming";

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    sendMessage({ text: trimmed });
    setInput("");
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as unknown as React.FormEvent);
    }
  }

  return (
    <div className="flex h-dvh flex-col text-stone-900">
      {/* ----- Header: Berkeley Blue spine with gold ribbon ----- */}
      <header className="berkeley-header text-white">
        <div className="mx-auto flex max-w-3xl items-end justify-between px-4 pb-4 pt-3">
          <div className="flex items-baseline gap-3">
            <span
              className="font-handwriting text-3xl font-bold tracking-tight text-cal-gold"
              style={{ fontFamily: "var(--font-caveat)" }}
            >
              Office Hours
            </span>
            <span
              className="hidden text-xs uppercase tracking-[0.2em] text-white/70 sm:inline"
              style={{ fontFamily: "var(--font-geist-sans)" }}
            >
              · learning tutor · spring &apos;26
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="rounded-sm bg-cal-gold px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-berkeley-blue"
              style={{ fontFamily: "var(--font-geist-sans)" }}
            >
              v1
            </span>
          </div>
        </div>
      </header>

      {/* ----- Conversation area ----- */}
      <main ref={scrollRef} className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-4 py-8">
          {messages.length === 0 ? (
            <Welcome onPick={(q) => sendMessage({ text: q })} />
          ) : (
            <ul className="flex flex-col gap-8">
              {messages.map((message, idx) => (
                <Message key={message.id} message={message} index={idx} />
              ))}
              {isLoading && <ThinkingIndicator />}
              {error && (
                <li className="rounded-md border border-rose-garden/40 bg-white px-4 py-3 text-sm text-rose-garden">
                  Something went wrong: {error.message}
                </li>
              )}
            </ul>
          )}
        </div>
      </main>

      {/* ----- Input footer ----- */}
      <footer className="border-t-2 border-berkeley-blue/15 bg-paper-deep/60 backdrop-blur">
        <div className="mx-auto max-w-3xl px-4 py-3">
          <form onSubmit={handleSubmit} className="flex gap-3">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
              placeholder="Paste your code, your question, or your assignment spec…"
              className="flex-1 resize-none rounded-md border-2 border-dashed border-berkeley-blue/40 bg-white/95 px-3 py-2 text-sm leading-snug shadow-inner placeholder:text-pacific/60 focus:border-berkeley-blue focus:outline-none"
              style={{ fontFamily: "var(--font-geist-sans)" }}
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="marker-button self-end rounded-md px-4 py-2 text-sm font-bold uppercase tracking-wider disabled:cursor-not-allowed disabled:opacity-40"
              style={{ fontFamily: "var(--font-kalam)" }}
            >
              Send
            </button>
          </form>
          <p
            className="mt-2 text-[11px] text-pacific/80"
            style={{ fontFamily: "var(--font-patrick)" }}
          >
            Shift+Enter for a newline. The more context you give (spec, code,
            what you tried) — the better the help.
          </p>
        </div>
      </footer>
    </div>
  );
}

/* -------------------- Message -------------------- */

function Message({
  message,
  index,
}: {
  message: ReturnType<typeof useChat>["messages"][number];
  index: number;
}) {
  const isUser = message.role === "user";

  // Slightly varied tilt per message so the page feels alive but not chaotic
  const tilt = isUser
    ? index % 2 === 0
      ? "tilt-l"
      : "tilt-r"
    : index % 2 === 0
      ? "tilt-r"
      : "tilt-l";

  return (
    <li className="flex flex-col gap-2">
      <div
        className={`flex items-baseline gap-2 px-1 ${
          isUser ? "justify-end" : "justify-start"
        }`}
      >
        <span
          className="text-[15px] font-bold uppercase tracking-wider"
          style={{
            fontFamily: "var(--font-kalam)",
            color: isUser ? "var(--color-medalist)" : "var(--color-berkeley-blue)",
          }}
        >
          {isUser ? "You →" : "← Tutor"}
        </span>
      </div>
      <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
        {isUser ? (
          <div
            className={`sticky-note ${tilt} max-w-[88%] rounded-sm px-5 py-4`}
            style={{ fontFamily: "var(--font-kalam)" }}
          >
            {message.parts.map((part, i) =>
              part.type === "text" ? (
                <p
                  key={i}
                  className="whitespace-pre-wrap text-[15px] leading-relaxed text-berkeley-blue"
                >
                  {part.text}
                </p>
              ) : null,
            )}
          </div>
        ) : (
          <div
            className={`lined-paper relative max-w-[92%] rounded-md border border-berkeley-blue/15 px-12 py-5 ${tilt}`}
            style={{
              boxShadow:
                "1px 1px 0 rgba(0,0,0,0.04), 4px 6px 14px rgba(0,0,0,0.08)",
            }}
          >
            {/* Decorative paperclip */}
            <span
              aria-hidden
              className="absolute -left-2 top-3 text-2xl text-pacific/40"
              style={{ transform: "rotate(-25deg)" }}
            >
              ✎
            </span>
            <div className="prose prose-sm prose-paper max-w-none">
              {message.parts.map((part, i) =>
                part.type === "text" ? (
                  <ReactMarkdown key={i}>{part.text}</ReactMarkdown>
                ) : null,
              )}
            </div>
          </div>
        )}
      </div>
    </li>
  );
}

/* -------------------- Thinking indicator -------------------- */

function ThinkingIndicator() {
  return (
    <li className="flex justify-start">
      <div
        className="lined-paper tilt-r relative rounded-md border border-berkeley-blue/15 px-12 py-3"
        style={{ fontFamily: "var(--font-patrick)" }}
      >
        <span className="text-sm text-pacific">
          thinking
          <span className="inline-block w-6 text-left">
            <span className="animate-pulse">.</span>
            <span className="animate-pulse [animation-delay:200ms]">.</span>
            <span className="animate-pulse [animation-delay:400ms]">.</span>
          </span>
        </span>
      </div>
    </li>
  );
}

/* -------------------- Welcome screen -------------------- */

function Welcome({ onPick }: { onPick: (q: string) => void }) {
  const examples = [
    {
      title: "Concept help",
      blurb: "I don't get recursion in 61A",
      tilt: "tilt-l",
      pin: "var(--color-rose-garden)",
      prompt:
        "I'm in CS 61A and recursion is not clicking for me. The base case / recursive case stuff feels circular. Can you help me build the right mental model?",
    },
    {
      title: "Debugging",
      blurb: "My count_change is failing the autograder",
      tilt: "tilt-r",
      pin: "var(--color-cal-gold)",
      prompt:
        "My code for CS 61A HW3 isn't passing the autograder. Here's what I have:\n\n```python\ndef count_change(amount, denominations):\n    if amount == 0:\n        return 1\n    if amount < 0:\n        return 0\n    if not denominations:\n        return 0\n    return count_change(amount - denominations[0], denominations) + count_change(amount, denominations[1:])\n```\n\nWhat am I missing?",
    },
    {
      title: "Concept review",
      blurb: "INNER vs LEFT JOIN — keep mixing them up",
      tilt: "tilt-r-strong",
      pin: "var(--color-lawrence)",
      prompt:
        "Can you walk me through how a SQL JOIN works? I'm in Data 100 and I keep mixing up INNER vs LEFT JOIN.",
    },
    {
      title: "Stuck",
      blurb: "No idea where to start",
      tilt: "tilt-l-strong",
      pin: "var(--color-sather-gate)",
      prompt:
        "I'm trying to write a Python function to find the longest palindromic substring in a string but I have no idea where to start. Can you help me think through it without just giving me the answer?",
    },
  ];

  return (
    <div className="flex flex-col items-center gap-10 py-6">
      {/* Big handwritten greeting */}
      <div className="max-w-2xl text-center">
        <h2
          className="font-handwriting text-5xl font-semibold leading-tight text-berkeley-blue sm:text-6xl"
          style={{ fontFamily: "var(--font-caveat)" }}
        >
          <span className="handdrawn-underline">Hey, take a seat.</span>
        </h2>
        <p
          className="mt-4 text-lg text-pacific"
          style={{ fontFamily: "var(--font-patrick)" }}
        >
          Paste your question, your code, or your spec. I&apos;m a{" "}
          <span className="highlight-gold font-semibold">tutor</span>, not a
          code generator — I&apos;ll ask what you tried, point you at the right
          concept, and help you actually <em>understand</em> the thing instead
          of handing you a solution you&apos;ll forget by Wednesday.
        </p>
      </div>

      {/* Hand-drawn arrow pointing at the cards */}
      <div
        className="text-3xl text-cal-gold"
        style={{ fontFamily: "var(--font-caveat)", transform: "rotate(-3deg)" }}
        aria-hidden
      >
        ↓ try one of these ↓
      </div>

      {/* Index card grid */}
      <div className="grid w-full max-w-3xl grid-cols-1 gap-6 sm:grid-cols-2">
        {examples.map((ex) => (
          <button
            key={ex.title}
            onClick={() => onPick(ex.prompt)}
            className={`index-card group relative overflow-visible px-5 py-4 text-left transition hover:-translate-y-1 hover:shadow-lg ${ex.tilt}`}
          >
            {/* Pushpin */}
            <span
              aria-hidden
              className="absolute -top-2.5 left-4 h-5 w-5 rounded-full border border-black/15 shadow"
              style={{
                background: `radial-gradient(circle at 35% 35%, white, ${ex.pin} 70%)`,
              }}
            />
            <div
              className="text-[10px] font-bold uppercase tracking-[0.2em] text-medalist"
              style={{ fontFamily: "var(--font-kalam)" }}
            >
              {ex.title}
            </div>
            <div
              className="mt-1 text-[19px] leading-snug text-berkeley-blue"
              style={{ fontFamily: "var(--font-patrick)" }}
            >
              &ldquo;{ex.blurb}&rdquo;
            </div>
          </button>
        ))}
      </div>

      {/* Note from the TA */}
      <div className="max-w-xl">
        <div
          className="lined-paper tilt-r mx-auto rounded-md border border-berkeley-blue/15 px-12 py-5 shadow-md"
          style={{ fontFamily: "var(--font-patrick)" }}
        >
          <p
            className="mb-2 text-xs font-bold uppercase tracking-widest text-berkeley-blue"
            style={{ fontFamily: "var(--font-kalam)" }}
          >
            ↳ A quick note from the TA
          </p>
          <p className="text-[15px] leading-relaxed text-pacific">
            I&apos;ll push back when you ask for the answer. That&apos;s the
            point. Tell me what you&apos;ve tried, what you think is going on,
            and where you&apos;re stuck — and we&apos;ll get there together.
          </p>
        </div>
      </div>
    </div>
  );
}
