"use client";

import { useEffect, useRef, useState } from "react";

interface SearchBarProps {
  value: string;
  onChange: (v: string) => void;
  placeholders: string[];
  disabled?: boolean;
  disabledMessage?: string;
}

export default function SearchBar({
  value,
  onChange,
  placeholders,
  disabled = false,
  disabledMessage = "Search disabled",
}: SearchBarProps) {
  const [displayed, setDisplayed] = useState("");
  const [phIndex, setPhIndex] = useState(0);
  const [typing, setTyping] = useState(true);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Typing effect for placeholder
  useEffect(() => {
    if (value || disabled) return; // stop animation when user is typing or search is disabled
    const current = placeholders[phIndex];

    if (typing) {
      if (displayed.length < current.length) {
        timeoutRef.current = setTimeout(
          () => setDisplayed(current.slice(0, displayed.length + 1)),
          60,
        );
      } else {
        timeoutRef.current = setTimeout(() => setTyping(false), 1800);
      }
    } else {
      if (displayed.length > 0) {
        timeoutRef.current = setTimeout(
          () => setDisplayed(displayed.slice(0, -1)),
          35,
        );
      } else {
        setPhIndex((i) => (i + 1) % placeholders.length);
        setTyping(true);
      }
    }

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [displayed, typing, phIndex, value, placeholders, disabled]);

  return (
    <div
      className="relative flex h-11 items-center w-full max-w-lg rounded-full px-5 transition-all duration-300"
      style={{
        background: "var(--surface-glass)",
        border: "1px solid var(--border-glass-strong)",
        backdropFilter: "blur(20px)",
        boxShadow: "var(--shadow-glass)",
        opacity: disabled ? 0.5 : 1,
      }}
    >
      {/* top shimmer — same as navbar */}
      <div
        className="pointer-events-none absolute inset-x-6 top-0 h-px"
        style={{ background: "linear-gradient(to right, transparent, var(--shimmer-line), transparent)" }}
      />
      {/* Search icon */}
      <svg
        className="mr-3 h-4 w-4 shrink-0 text-[var(--text-subtle)]"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>

      <div className="relative flex-1">
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className="w-full bg-transparent text-sm text-[var(--text-primary)] outline-none placeholder-transparent disabled:cursor-not-allowed"
          spellCheck={false}
        />
        {/* Static message while disabled, animated placeholder otherwise (only when input is empty) */}
        {disabled ? (
          <span className="pointer-events-none absolute inset-0 flex items-center text-sm text-[var(--text-subtle)] select-none">
            {disabledMessage}
          </span>
        ) : (
          !value && (
            <span className="pointer-events-none absolute inset-0 flex items-center text-sm text-[var(--text-subtle)] select-none">
              Try &quot;{displayed}
              <span className="animate-pulse">|</span>&quot;
            </span>
          )
        )}
      </div>

      {/* Clear button */}
      {value && (
        <button
          onClick={() => {
            onChange("");
            inputRef.current?.focus();
          }}
          className="ml-2 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-glass-hover)] hover:text-[var(--text-primary)]"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="h-3 w-3"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      )}
    </div>
  );
}
