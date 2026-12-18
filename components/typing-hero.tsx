"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import gsap from "gsap";
import Magnetic from "./magnetic";
import SplineHeroScene from "./spline-hero-scene";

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

// Paste any Spline .splinecode URL here (from app.spline.design -> Export -> Code -> React)
const SPLINE_SCENE_URL = process.env.NEXT_PUBLIC_SPLINE_HERO_URL || "";

export default function TypingHero() {
  const [wordIndex, setWordIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [isLight, setIsLight] = useState(false);
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const sync = () => setIsLight(document.documentElement.getAttribute("data-theme") === "light");
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const root = heroRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        root.querySelectorAll("[data-hero-stagger]"),
        { y: 22, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, stagger: 0.08, ease: "power3.out" },
      );
    }, root);
    return () => ctx.revert();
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
      ref={heroRef}
      id="typing-hero"
      className="relative w-full bg-[var(--page-bg)] overflow-hidden min-h-[680px] lg:min-h-[100dvh] flex flex-col justify-center"
      style={{ fontFamily: "var(--font-outfit)" }}
    >
      {/* Optional Spline 3D scene if NEXT_PUBLIC_SPLINE_HERO_URL is set */}
      {SPLINE_SCENE_URL && (
        <div className="pointer-events-none absolute inset-0 z-0 opacity-90">
          <SplineHeroScene sceneUrl={SPLINE_SCENE_URL} />
        </div>
      )}

      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 pt-32 pb-16 sm:pt-36">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <div
            data-hero-stagger
            className="mb-5 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-[var(--text-muted)]"
            style={{
              background: "var(--surface-glass-md)",
              border: "1px solid var(--border-glass)",
              backdropFilter: "blur(12px)",
            }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#00D001] animate-pulse" />
            AI-Powered Agency
          </div>

          <h1
            data-hero-stagger
            className="font-semibold leading-[1.1] tracking-tight text-[var(--text-primary)] mb-5"
            style={{ fontSize: "clamp(2.35rem, 4.8vw, 4.25rem)" }}
          >
            The Force Behind
            <br />
            <span className="inline-flex items-center justify-center gap-3 flex-wrap mt-1.5 min-h-[1.35em]">
              <span>Your</span>
              <span
                className="inline-flex items-center rounded-2xl min-h-[1.25em] min-w-[2ch]"
                style={{
                  background: isLight ? `${active.glow}1A` : "var(--hero-pill-bg)",
                  border: `1px solid ${isLight ? `${active.glow}55` : "var(--border-glass-strong)"}`,
                  boxShadow: isLight ? "0 8px 24px -10px rgba(28,25,23,0.12)" : "none",
                  backdropFilter: "blur(12px)",
                  padding: "0.05em 0.42em",
                  whiteSpace: "nowrap",
                  color: isLight ? active.lightText : active.glow,
                }}
              >
                {typedText}
                <span
                  className="ml-0.5 inline-block w-[2px] h-[0.85em] align-middle animate-pulse"
                  style={{ background: isLight ? active.lightText : active.glow }}
                />
              </span>
            </span>
          </h1>

          <p
            data-hero-stagger
            className="text-[var(--text-muted)] leading-relaxed mb-8 max-w-[46ch]"
            style={{ fontSize: "clamp(0.95rem, 1.15vw, 1.1rem)" }}
          >
            We build the automation, AI, and systems that scale your business —
            done for you.
          </p>

          <div
            data-hero-stagger
            className="flex flex-wrap items-center justify-center gap-3 mb-14"
          >
            <Magnetic>
              <a
                href="#work"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById("work")?.scrollIntoView({ behavior: "smooth" });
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
                  border: "1px solid var(--border-glass-strong)",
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
                Let&apos;s Connect
              </a>
            </Magnetic>
          </div>
        </div>

        {/* Sleek 6-Service Interactive Dock */}
        <div
          data-hero-stagger
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5"
        >
          {CATEGORIES.map((cat, i) => {
            const isSelected = i === wordIndex;
            return (
              <motion.button
                key={cat.label}
                type="button"
                onClick={() => selectCategory(i)}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.2 }}
                className="group relative flex flex-col items-center rounded-2xl p-4 text-center cursor-pointer transition-colors duration-300"
                style={{
                  background: isSelected
                    ? isLight
                      ? "#FFFDF9"
                      : "rgba(255,255,255,0.08)"
                    : "var(--surface-glass)",
                  border: isSelected
                    ? `1px solid ${cat.glow}`
                    : "1px solid var(--border-glass)",
                  boxShadow: isSelected
                    ? `0 16px 34px -14px ${cat.glow}55`
                    : "var(--shadow-tile)",
                }}
              >
                <div
                  className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110"
                  style={{
                    background: `${cat.glow}18`,
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cat.icon}
                    alt={cat.label}
                    className="h-8 w-8 object-contain"
                  />
                </div>
                <p className="text-xs font-semibold text-[var(--text-primary)] leading-tight">
                  {cat.label}
                </p>
                <p className="mt-1 text-[11px] text-[var(--text-subtle)] leading-snug line-clamp-2">
                  {cat.desc}
                </p>
                {isSelected && (
                  <span
                    className="mt-2.5 h-1 w-8 rounded-full"
                    style={{ background: cat.glow }}
                  />
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
