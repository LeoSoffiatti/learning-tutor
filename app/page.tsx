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

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  // Auto-grow the textarea up to a max height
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
    // Enter to send, Shift+Enter for newline
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as unknown as React.FormEvent);
    }
  }

  return (
    <div className="flex h-dvh flex-col bg-stone-50 text-stone-900">
      <header className="border-b border-stone-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <div>
            <h1 className="text-lg font-semibold tracking-tight">
              Learning Tutor
            </h1>
            <p className="text-xs text-stone-500">
              A coding tutor that helps you learn — not just gives you the answer.
            </p>
          </div>
          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
            v1
          </span>
        </div>
      </header>

      <main ref={scrollRef} className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-4 py-6">
          {messages.length === 0 ? (
            <Welcome onPick={(q) => sendMessage({ text: q })} />
          ) : (
            <ul className="flex flex-col gap-6">
              {messages.map((message) => (
                <li key={message.id} className="flex flex-col gap-1">
                  <div className="text-xs font-medium uppercase tracking-wider text-stone-500">
                    {message.role === "user" ? "You" : "Tutor"}
                  </div>
                  <div
                    className={
                      message.role === "user"
                        ? "rounded-2xl bg-stone-900 px-4 py-3 text-stone-50"
                        : "prose prose-stone max-w-none rounded-2xl bg-white px-4 py-3 ring-1 ring-stone-200"
                    }
                  >
                    {message.parts.map((part, i) => {
                      if (part.type === "text") {
                        return message.role === "assistant" ? (
                          <ReactMarkdown key={i}>{part.text}</ReactMarkdown>
                        ) : (
                          <p key={i} className="whitespace-pre-wrap">
                            {part.text}
                          </p>
                        );
                      }
                      return null;
                    })}
                  </div>
                </li>
              ))}
              {isLoading && (
                <li className="flex items-center gap-2 text-sm text-stone-500">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-stone-400" />
                  thinking…
                </li>
              )}
              {error && (
                <li className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-red-200">
                  Something went wrong: {error.message}
                </li>
              )}
            </ul>
          )}
        </div>
      </main>

      <footer className="border-t border-stone-200 bg-white">
        <div className="mx-auto max-w-3xl px-4 py-3">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
              placeholder="Paste your code, your question, or your assignment spec…"
              className="flex-1 resize-none rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-stone-500 focus:outline-none focus:ring-1 focus:ring-stone-500"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="self-end rounded-xl bg-stone-900 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Send
            </button>
          </form>
          <p className="mt-2 text-[11px] text-stone-500">
            Tip: Shift+Enter for a newline. Paste your spec, your code, and what
            you&apos;ve tried — the more context, the better the help.
          </p>
        </div>
      </footer>
    </div>
  );
}

function Welcome({ onPick }: { onPick: (q: string) => void }) {
  const examples = [
    {
      title: "Concept help",
      prompt:
        "I'm in CS 61A and recursion is not clicking for me. The base case / recursive case stuff feels circular. Can you help me build the right mental model?",
    },
    {
      title: "Debugging",
      prompt:
        "My code for CS 61A HW3 isn't passing the autograder. Here's what I have:\n\n```python\ndef count_change(amount, denominations):\n    if amount == 0:\n        return 1\n    if amount < 0:\n        return 0\n    if not denominations:\n        return 0\n    return count_change(amount - denominations[0], denominations) + count_change(amount, denominations[1:])\n```\n\nWhat am I missing?",
    },
    {
      title: "Concept review",
      prompt:
        "Can you walk me through how a SQL JOIN works? I'm in Data 100 and I keep mixing up INNER vs LEFT JOIN.",
    },
    {
      title: "Stuck on a problem",
      prompt:
        "I'm trying to write a Python function to find the longest palindromic substring in a string but I have no idea where to start. Can you help me think through it without just giving me the answer?",
    },
  ];

  return (
    <div className="flex flex-col items-center gap-8 py-10 text-center">
      <div className="max-w-xl">
        <h2 className="text-2xl font-semibold tracking-tight">
          Hey — paste your question, code, or spec.
        </h2>
        <p className="mt-2 text-sm text-stone-600">
          I&apos;m a tutor, not a code generator. I&apos;ll ask what you&apos;ve
          tried, point you at the right concept, and help you actually
          understand the thing — instead of handing you a solution you&apos;ll
          forget by next week.
        </p>
      </div>

      <div className="grid w-full max-w-2xl grid-cols-1 gap-3 text-left sm:grid-cols-2">
        {examples.map((ex) => (
          <button
            key={ex.title}
            onClick={() => onPick(ex.prompt)}
            className="group flex flex-col gap-1 rounded-xl border border-stone-200 bg-white px-4 py-3 text-left shadow-sm transition hover:border-stone-400 hover:shadow"
          >
            <span className="text-xs font-medium uppercase tracking-wider text-stone-500">
              {ex.title}
            </span>
            <span className="line-clamp-3 text-sm text-stone-800">
              {ex.prompt.split("\n")[0]}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
