"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { MessageCircle, SendHorizontal, X } from "lucide-react";

type Message = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = ["What's popular?", "Any deals today?", "Where are you located?"];

const GREETING: Message = {
  role: "assistant",
  content: "Hey! I'm the Griddle assistant. Ask me about the menu, prices or how to find us.",
};

/** Turns bare URLs in the assistant's text into clickable links. */
function linkify(text: string): ReactNode[] {
  return text.split(/(https?:\/\/[^\s)]+)/g).map((part, i) =>
    /^https?:\/\//.test(part) ? (
      <a
        key={i}
        href={part}
        target="_blank"
        rel="noopener noreferrer"
        className="break-words text-brand underline underline-offset-2 hover:text-brand-bright"
      >
        {part.includes("google.com/maps") ? "Open in Google Maps" : part}
      </a>
    ) : (
      part
    )
  );
}

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => () => abortRef.current?.abort(), []);

  async function send(text: string) {
    const content = text.trim();
    if (!content || loading) return;

    const history: Message[] = [...messages, { role: "user", content }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setInput("");
    setLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;

    const setReply = (reply: string) =>
      setMessages((prev) => [...prev.slice(0, -1), { role: "assistant", content: reply }]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // The greeting is UI-only; the API expects the conversation to start with the user.
        body: JSON.stringify({ messages: history.filter((m) => m !== GREETING) }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        setReply(data?.error ?? "Sorry, I couldn't answer that. Please try again.");
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let reply = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += decoder.decode(value, { stream: true });
        setReply(reply);
      }
      if (!reply.trim()) setReply("Sorry, I didn't get an answer. Please try again.");
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setReply("Connection problem. Please try again.");
      }
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void send(input);
  }

  return (
    <>
      {open && (
        <div
          role="dialog"
          aria-label="Chat with Griddle"
          className="fixed inset-x-4 bottom-24 z-50 flex max-h-[min(600px,calc(100dvh-8rem))] flex-col overflow-hidden rounded-2xl border border-line bg-ink-2 shadow-2xl shadow-black/60 sm:inset-x-auto sm:right-6 sm:w-[380px]"
        >
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
              <p className="font-display text-lg font-extrabold text-white">Ask Griddle</p>
              <p className="font-mono text-[10px] tracking-[0.2em] text-zinc-500 uppercase">
                Menu · Prices · Directions
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="flex h-9 w-9 items-center justify-center rounded-full text-zinc-400 transition hover:bg-ink-3 hover:text-white"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed whitespace-pre-wrap ${
                    m.role === "user"
                      ? "rounded-br-md bg-brand text-ink"
                      : "rounded-bl-md border border-line bg-ink text-zinc-200"
                  }`}
                >
                  {m.content ? (
                    m.role === "assistant" ? linkify(m.content) : m.content
                  ) : (
                    <span className="inline-flex gap-1 py-1" aria-label="Typing">
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-500" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-500 [animation-delay:150ms]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-500 [animation-delay:300ms]" />
                    </span>
                  )}
                </div>
              </div>
            ))}

            {messages.length === 1 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => void send(s)}
                    className="rounded-full border border-line px-3 py-1.5 text-sm text-zinc-300 transition hover:border-brand hover:text-brand"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-line p-3">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about the menu…"
              maxLength={1000}
              aria-label="Your message"
              className="min-w-0 flex-1 rounded-full border border-line bg-ink px-4 py-2.5 text-[15px] text-white placeholder:text-zinc-500 focus:border-brand focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand text-ink transition hover:bg-brand-bright disabled:opacity-40"
            >
              <SendHorizontal className="h-5 w-5" aria-hidden="true" />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close chat" : "Open chat"}
        aria-expanded={open}
        className="fixed right-4 bottom-4 z-50 flex h-16 w-16 items-center justify-center rounded-full bg-brand text-ink shadow-lg shadow-brand/30 transition hover:scale-105 hover:bg-brand-bright sm:right-6 sm:bottom-6"
      >
        {open ? <X className="h-7 w-7" aria-hidden="true" /> : <MessageCircle className="h-7 w-7" aria-hidden="true" />}
      </button>
    </>
  );
}
