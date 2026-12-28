"use client";
import { useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BrandName } from "@/components/brand/Logo";
import { ChatPanel } from "./ChatPanel";
import { BrandMark } from "./BrandMark";
import "./chat-widget.css";

export const OPEN_CHAT_EVENT = "aashiana-open-chat";
const TEASER_KEY = "aashiana-chat-teaser-seen";

const seenTeaser = () => { try { return sessionStorage.getItem(TEASER_KEY) === "1"; } catch { return true; } };
const markTeaser = () => { try { sessionStorage.setItem(TEASER_KEY, "1"); } catch { /* storage blocked */ } };

/** Floating chatbot available on every public page. */
export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [wide, setWide] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();

  const close = () => { setOpen(false); button.current?.focus(); };

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_CHAT_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Small hello bubble, shown once per session after a short delay.
  useEffect(() => {
    if (open) { setTeaser(false); markTeaser(); return; }
    if (seenTeaser()) return;
    const show = window.setTimeout(() => setTeaser(true), 4000);
    const hide = window.setTimeout(() => { setTeaser(false); markTeaser(); }, 16000);
    return () => { window.clearTimeout(show); window.clearTimeout(hide); };
  }, [open]);

  const enter = reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.96 };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.section
            key="panel"
            className={`cw-window ${wide ? "is-wide" : ""}`}
            role="dialog"
            aria-label="Aashiana chat assistant"
            style={{ transformOrigin: "bottom right" }}
            initial={enter}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={enter}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <header className="cw-head">
              <span className="cw-avatar" aria-hidden="true">
                <BrandMark size={20} />
                <span className="cw-status" />
              </span>
              <div className="cw-head__text">
                <span className="cw-head__title">
                  <BrandName className="cw-head__name" />
                  <span className="cw-badge">Demo</span>
                </span>
              </div>
              <button type="button" className="cw-iconbtn cw-expand" onClick={() => setWide(!wide)} aria-label={wide ? "Make chat smaller" : "Make chat larger"}>
                {wide ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              </button>
              <button type="button" className="cw-iconbtn cw-close" onClick={close} aria-label="Close chat">
                <X size={18} />
              </button>
            </header>
            <ChatPanel autoFocus />
          </motion.section>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {teaser && !open && (
          <motion.div
            key="teaser"
            className="cw-teaser"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.25 }}
          >
            <button type="button" className="cw-teaser__main" onClick={() => setOpen(true)}>
              <span className="cw-avatar cw-avatar--sm" aria-hidden="true"><BrandMark size={14} /></span>
              <span>Need help choosing an area? Ask me.</span>
            </button>
            <button type="button" className="cw-teaser__x" onClick={() => { setTeaser(false); markTeaser(); }} aria-label="Dismiss">
              <X size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        ref={button}
        type="button"
        className={`cw-fab ${open ? "is-open" : ""}`}
        whileHover={reduce ? undefined : { y: -2 }}
        whileTap={{ scale: 0.92 }}
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={open ? "Close chat assistant" : "Open chat assistant"}
      >
        <span className="cw-fab__logo"><BrandMark size={22} /></span>
      </motion.button>
    </>
  );
}