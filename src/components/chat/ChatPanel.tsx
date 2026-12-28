"use client";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { ArrowDown, Check, Copy, KeyRound, MapPin, RotateCcw, Scale, SendHorizontal, Tag, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { useReducedMotion } from "framer-motion";
import type { ChatMessage } from "@/types";
import { askAssistant } from "@/lib/assistant";
import { KEYS } from "@/lib/storage";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { ShimmerText } from "@/components/motion/ShimmerText";
import { BrandMark } from "./BrandMark";

export const CHAT_SUGGESTIONS = ["Compare DHA and Clifton", "Is renting better than buying?", "How do I check an asking price?", "Tell me about Gulshan-e-Iqbal"];
const SUGGESTION_ICONS = [Scale, KeyRound, Tag, MapPin];
const WELCOME: ChatMessage = { id: "welcome", role: "assistant", text: "Salam! Ask me about areas, buying, renting or price checks." };
const MAX_LENGTH = 400;

/** Time label taken from ids like "u1700000000000" / "a1700000000000". */
function timeOf(id: string) {
  const match = /^[ua](\d{10,})$/.exec(id);
  if (!match) return "";
  return new Date(Number(match[1])).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

/** Tiny safe formatter: line breaks and **bold**. No HTML is injected. */
function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split("\n").map((line, i) =>
        line === "" ? (
          <br key={i} />
        ) : (
          <span key={i} className="cw-line">
            {line.split(/(\*\*[^*]+\*\*)/g).map((part, j) =>
              part.length > 4 && part.startsWith("**") && part.endsWith("**") ? <strong key={j}>{part.slice(2, -2)}</strong> : part,
            )}
          </span>
        ),
      )}
    </>
  );
}

function Avatar() {
  return (
    <span className="cw-avatar cw-avatar--sm" aria-hidden="true">
      <BrandMark size={14} />
    </span>
  );
}

function Bubble({ m, animate, copied, onCopy }: { m: ChatMessage; animate: boolean; copied: boolean; onCopy: () => void }) {
  const isUser = m.role === "user";
  const time = timeOf(m.id);
  return (
    <motion.div
      className={`cw-row ${isUser ? "cw-row--user" : "cw-row--assistant"}`}
      initial={animate ? { opacity: 0, y: 10 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
    >
      {!isUser && <Avatar />}
      <div className="cw-col">
        <div className={`cw-bubble ${isUser ? "cw-bubble--user" : "cw-bubble--assistant"}`}>
          <RichText text={m.text} />
        </div>
        {(time || !isUser) && (
          <div className="cw-meta">
            {time && <span>{time}</span>}
            {!isUser && m.id !== "welcome" && (
              <button type="button" className="cw-meta__btn" onClick={onCopy} aria-label={copied ? "Copied" : "Copy reply"}>
                {copied ? <Check size={12} /> : <Copy size={12} />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}

/** Chat logic (scripted demo replies; no real AI model is connected). */
export function ChatPanel({ autoFocus = false }: { autoFocus?: boolean }) {
  const reduce = useReducedMotion();
  const [messages, setMessages] = useLocalStorage<ChatMessage[]>(KEYS.chat, [WELCOME]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [away, setAway] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const lastQuestion = useRef("");

  const list = Array.isArray(messages) && messages.length ? messages : [WELCOME];
  const onlyWelcome = list.length <= 1;
  const initialCount = useRef(list.length);

  const toBottom = (smooth: boolean) => endRef.current?.scrollIntoView({ block: "end", behavior: smooth && !reduce ? "smooth" : "auto" });

  useEffect(() => { toBottom(list.length > 1); }, [list.length, loading]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (autoFocus) inputRef.current?.focus(); }, [autoFocus]);
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 112)}px`;
  }, [input]);

  const onScroll = () => {
    const el = logRef.current;
    if (el) setAway(el.scrollHeight - el.scrollTop - el.clientHeight > 140);
  };

  const send = async (text: string, retry = false) => {
    const q = text.trim().slice(0, MAX_LENGTH);
    if (!q || loading) return;
    lastQuestion.current = q;
    setError(""); setInput(""); setLoading(true); setConfirmClear(false);
    if (!retry) setMessages((m) => [...(Array.isArray(m) && m.length ? m : [WELCOME]), { id: `u${Date.now()}`, role: "user", text: q }]);
    try {
      const reply = await askAssistant(q);
      setMessages((m) => [...m, { id: `a${Date.now()}`, role: "assistant", text: reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong, so please try again.");
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (e: FormEvent) => { e.preventDefault(); void send(input); };
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void send(input); }
  };
  const copy = async (m: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(m.text);
      setCopiedId(m.id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch { /* clipboard blocked: ignore */ }
  };
  const clearChat = () => { setMessages([WELCOME]); setConfirmClear(false); setError(""); };

  return (
    <div className="cw-panel">
      <div className="cw-logwrap">
        <div ref={logRef} className="cw-log" role="log" aria-live="polite" aria-label="Conversation" onScroll={onScroll}>
          {list.map((m, i) => (
            <Bubble key={m.id} m={m} animate={i >= initialCount.current} copied={copiedId === m.id} onCopy={() => void copy(m)} />
          ))}

          {onlyWelcome && !loading && (
            <div className="cw-suggest">
              <p className="cw-suggest__title">Try asking</p>
              <div className="cw-suggest__grid">
                {CHAT_SUGGESTIONS.map((s, i) => {
                  const Icon = SUGGESTION_ICONS[i % SUGGESTION_ICONS.length];
                  return (
                    <button key={s} type="button" className="cw-card" onClick={() => void send(s)}>
                      <span className="cw-card__icon"><Icon size={16} /></span>
                      <span className="cw-card__text">{s}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {loading && (
            <div className="cw-row cw-row--assistant" aria-label="Assistant is typing">
              <Avatar />
              <div className="cw-bubble cw-bubble--assistant cw-typing">
                <i /><i /><i />
                <ShimmerText>Thinking</ShimmerText>
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {away && (
          <button type="button" className="cw-jump" onClick={() => toBottom(true)}>
            <ArrowDown size={14} /> Latest
          </button>
        )}
      </div>

      {error && (
        <div className="cw-error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={() => void send(lastQuestion.current, true)}>
            <RotateCcw size={13} /> Retry
          </button>
        </div>
      )}

      {!onlyWelcome && (
        <div className="cw-chips" aria-label="Suggested questions">
          {CHAT_SUGGESTIONS.map((s) => (
            <button key={s} type="button" className="cw-chip" disabled={loading} onClick={() => void send(s)}>{s}</button>
          ))}
        </div>
      )}

      <form className="cw-form" onSubmit={onSubmit}>
        <div className="cw-field">
          <textarea
            ref={inputRef}
            rows={1}
            className="cw-input"
            aria-label="Message"
            placeholder="Ask about areas, prices, renting"
            value={input}
            maxLength={MAX_LENGTH}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            disabled={loading}
          />
          {input.length > MAX_LENGTH - 80 && <span className="cw-count">{MAX_LENGTH - input.length}</span>}
        </div>
        <button type="submit" className="cw-send" aria-label="Send message" disabled={loading || !input.trim()}>
          <SendHorizontal size={18} />
        </button>
      </form>

      <div className="cw-foot">
        <span>Demo assistant with scripted replies.</span>
        {!onlyWelcome && (confirmClear ? (
          <span className="cw-confirm">
            Clear chat?
            <button type="button" onClick={clearChat}>Yes</button>
            <button type="button" onClick={() => setConfirmClear(false)}>No</button>
          </span>
        ) : (
          <button type="button" className="cw-foot__btn" onClick={() => setConfirmClear(true)}><Trash2 size={12} /> Clear</button>
        ))}
      </div>
    </div>
  );
}