"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import Magnetic from "./magnetic";
import Hero3DScene from "./hero-3d-scene";

const CATEGORIES = [
  {
    label: "GoHighLevel",
    icon: "https://res.cloudinary.com/k73rnh8k/image/upload/v1784647671/kycw5ubzqp7konos4jve.png",
    glow: "#FEC503",
    lightText: "#B45309",
    desc: "CRM & pipeline automation",
  },
  {
    label: "Automations",
    icon: "https://res.cloudinary.com/k73rnh8k/image/upload/v1784645972/snv5cwiwfnryo4jsxvna.png",
    glow: "#0098FD",
    lightText: "#0369A1",
    desc: "End-to-end workflow systems",
  },
  {
    label: "Integrations",
    icon: "https://res.cloudinary.com/k73rnh8k/image/upload/v1784647154/epv8f94x2un0hlrnlh7t.png",
    glow: "#00D001",
    lightText: "#15803D",
    desc: "Connect your entire stack",
  },
  {
    label: "AI Agents",
    icon: "https://res.cloudinary.com/k73rnh8k/image/upload/v1784647153/lhj6mbdb66kptnayrvne.png",
    glow: "#FEC503",
    lightText: "#B45309",
    desc: "Intelligent autonomous systems",
  },
  {
    label: "Conversational AI",
    icon: "https://res.cloudinary.com/k73rnh8k/image/upload/v1784647153/g96arvfo3x0gokttlvyp.png",
    glow: "#0098FD",
    lightText: "#0369A1",
    desc: "AI that talks, sells & supports",
  },
  {
    label: "CMS",
    icon: "https://res.cloudinary.com/k73rnh8k/image/upload/v1784665373/hhvio24z2gerdl494a1w.png",
    glow: "#00D001",
    lightText: "#15803D",
    desc: "CMS website builds & management",
  },
];

export default function TypingHero() {
  const [wordIndex, setWordIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [isLight, setIsLight] = useState(false);

  useEffect(() => {
    const sync = () => setIsLight(document.documentElement.getAttribute("data-theme") === "light");
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const currentWord = CATEGORIES[wordIndex].label;
    if (!deleting && subIndex === currentWord.length) {
      const t = setTimeout(() => setDeleting(true), 1400);
      return () => clearTimeout(t);
    }
    if (deleting && subIndex === 0) {
      setDeleting(false);
      setWordIndex((i) => (i + 1) % CATEGORIES.length);
      return;
    }
    const t = setTimeout(
      () => setSubIndex((i) => i + (deleting ? -1 : 1)),
      deleting ? 40 : 80,
    );
    return () => clearTimeout(t);
  }, [subIndex, deleting, wordIndex]);

  const typedText = CATEGORIES[wordIndex].label.slice(0, subIndex);
  const active = CATEGORIES[wordIndex];

  function selectCategory(idx: number) {
    setWordIndex(idx);
    setSubIndex(CATEGORIES[idx].label.length);
    setDeleting(false);
  }

  return (
    <section
      id="typing-hero"
      className="relative w-full bg-[var(--page-bg)] overflow-x-hidden lg:h-[100dvh] lg:min-h-[680px] lg:max-h-[960px] lg:overflow-hidden"
      style={{ fontFamily: "var(--font-outfit)" }}
    >
      <div className="relative z-10 flex flex-col lg:flex-row lg:h-full items-center gap-6 px-6 sm:px-10 lg:px-20 pt-36 pb-12 lg:pt-24 lg:pb-12">
        {/* ── LEFT — text ── */}
        <div className="flex flex-col justify-center w-full lg:w-1/2 shrink-0">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-5 inline-flex w-fit items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-[var(--text-muted)]"
            style={{
              background: "var(--surface-glass-md)",
              border: "1px solid var(--border-glass)",
            }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#00D001] animate-pulse" />
            AI-Powered Agency
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="font-semibold leading-tight tracking-tight text-[var(--text-primary)] mb-5"
            style={{ fontSize: "clamp(2rem, 3.6vw, 3.5rem)" }}
          >
            The Force Behind
            <br />
            <span className="inline-flex items-center gap-3 flex-wrap mt-1 min-h-[2.6em] sm:min-h-[1.35em]">
              <span>Your</span>
              <span
                className="inline-flex items-center rounded-2xl min-h-[1.25em] min-w-[2ch]"
                style={{
                  background: isLight ? `${active.glow}1A` : "var(--hero-pill-bg)",
                  border: `1px solid ${isLight ? `${active.glow}55` : "var(--border-glass-strong)"}`,
                  boxShadow: isLight ? "0 8px 24px -10px rgba(28,25,23,0.12)" : "none",
                  backdropFilter: "blur(12px)",
                  padding: "0.05em 0.4em",
                  whiteSpace: "nowrap",
                  color: isLight ? active.lightText : active.glow,
                }}
              >
                {typedText}
                <span className="ml-0.5 inline-block w-[2px] h-[0.85em] align-middle animate-pulse" style={{ background: isLight ? active.lightText : active.glow }} />
              </span>
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-[var(--text-muted)] leading-relaxed mb-8"
            style={{
              fontSize: "clamp(0.9rem, 1.1vw, 1.05rem)",
              maxWidth: "40ch",
            }}
          >
            We build the automation, AI, and systems that scale your business —
            done for you.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45 }}
            className="flex flex-wrap items-center gap-3"
          >
            <Magnetic>
              <a
                href="#work"
                onClick={(e) => {
                  e.preventDefault();
                  document
                    .getElementById("work")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
                className="flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold text-black transition-all duration-300 hover:scale-105 active:scale-95"
                style={{
                  background: "#FEC503",
                  boxShadow: isLight
                    ? "0 10px 26px -8px rgba(254,197,3,0.45)"
                    : "0 0 24px rgba(254,197,3,0.35)",
                }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="2" y="3" width="20" height="14" rx="2" />
                  <path d="M8 21h8M12 17v4" />
                </svg>
                See Recent Projects
              </a>
            </Magnetic>
            <Magnetic>
              <a
                href="#contact"
                className="flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium text-[var(--text-primary)] transition-all duration-300 hover:scale-105"
                style={{
                  background: "var(--surface-glass-strong)",
                  border: "1.5px solid var(--border-glass-strong)",
                  boxShadow: "var(--shadow-tile)",
                  backdropFilter: "blur(12px)",
                }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
                Let's Connect
              </a>
            </Magnetic>
          </motion.div>
          {/* Clickable category selector pills */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.55 }}
            className="mt-8 flex flex-wrap items-center gap-2 max-w-lg"
          >
            {CATEGORIES.map((cat, i) => {
              const isSelected = i === wordIndex;
              return (
                <button
                  key={cat.label}
                  type="button"
                  onClick={() => selectCategory(i)}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-all duration-200 cursor-pointer"
                  style={{
                    background: isSelected ? `${cat.glow}22` : "var(--surface-glass)",
                    border: `1px solid ${isSelected ? `${cat.glow}75` : "var(--border-glass)"}`,
                    color: isSelected
                      ? isLight
                        ? cat.lightText
                        : cat.glow
                      : "var(--text-muted)",
                  }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ background: cat.glow, opacity: isSelected ? 1 : 0.45 }}
                  />
                  {cat.label}
                </button>
              );
            })}
          </motion.div>
        </div>

        {/* ── RIGHT — Architectural Kinetic 3D Scene (desktop & mobile) ── */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative w-full lg:w-1/2 shrink-0 h-[360px] sm:h-[440px] lg:h-[580px]"
          style={{
            WebkitMaskImage:
              "radial-gradient(ellipse 90% 88% at 50% 50%, black 60%, transparent 100%)",
            maskImage:
              "radial-gradient(ellipse 90% 88% at 50% 50%, black 60%, transparent 100%)",
          }}
        >
          <Hero3DScene activeColor={active.glow} />
        </motion.div>
      </div>
    </section>
  );
}
