"use client";
import { useEffect, useRef, useState, type InputHTMLAttributes } from "react";
import { X } from "lucide-react";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> & {
  value: string;
  onValueChange: (v: string) => void;
  onClear?: () => void;
  clearLabel?: string;
};

/**
 * Search-style input. The clear button empties it at once while a ghost copy
 * of the old text blurs away and fades. Pressing Escape clears it too.
 */
export function ClearableInput({
  value,
  onValueChange,
  onClear,
  clearLabel = "Clear",
  className = "",
  onKeyDown,
  ...rest
}: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [ghost, setGhost] = useState<{ text: string; id: number } | null>(null);

  // Safety net: remove the ghost even if the animation never fires
  // (reduced motion, hidden tab, interrupted animation).
  useEffect(() => {
    if (!ghost) return;
    const t = window.setTimeout(() => setGhost(null), 700);
    return () => window.clearTimeout(t);
  }, [ghost]);

  const clear = () => {
    if (!value) return;
    setGhost({ text: value, id: Date.now() });
    onValueChange("");
    onClear?.();
    input.current?.focus();
  };

  return (
    <span className="clearable">
      <input
        ref={input}
        className={`control control--pill clearable__input ${className}`.trim()}
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        {...rest}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (e.key === "Escape" && value && !e.defaultPrevented) {
            e.preventDefault();
            clear();
          }
        }}
      />
      {ghost && (
        <span
          key={ghost.id}
          className="clearable__ghost"
          aria-hidden="true"
          onAnimationEnd={() => setGhost(null)}
        >
          {ghost.text}
        </span>
      )}
      {value && (
        <button type="button" className="clearable__btn" aria-label={clearLabel} onClick={clear}>
          <X size={16} aria-hidden="true" />
        </button>
      )}
    </span>
  );
}