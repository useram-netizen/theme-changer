"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "motion/react";
import gsap from "gsap";
import Magnetic from "./magnetic";

const HeroFintarCanvas = dynamic(() => import("./hero-fintar-canvas"), { ssr: false });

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
  const [paused, setPaused] = useState(false);
  const [pulseNonce, setPulseNonce] = useState(0);

  const heroRef = useRef<HTMLElement>(null);
  const iconAnchorRef = useRef<HTMLDivElement>(null);
  const stairRefs = useRef<(HTMLButtonElement | null)[]>([]);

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
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.85, stagger: 0.1, ease: "power3.out" },
      );
    }, root);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (paused) return;
    const currentWord = CATEGORIES[wordIndex].label;
    if (!deleting && subIndex === currentWord.length) {
      const t = setTimeout(() => setDeleting(true), 2200);
      return () => clearTimeout(t);
    }
    if (deleting && subIndex === 0) {
      setDeleting(false);
      setWordIndex((i) => (i + 1) % CATEGORIES.length);
      return;
    }
    const t = setTimeout(
      () => setSubIndex((i) => i + (deleting ? -1 : 1)),
      deleting ? 36 : 72,
    );
    return () => clearTimeout(t);
  }, [subIndex, deleting, wordIndex, paused]);

  const active = CATEGORIES[wordIndex];
  const typedText = active.label.slice(0, subIndex);
  const stairServices = CATEGORIES.map((cat, idx) => ({ cat, idx })).filter(
    ({ idx }) => idx !== wordIndex,
  );

  const selectCategory = useCallback((idx: number) => {
    setWordIndex(idx);
    setSubIndex(CATEGORIES[idx].label.length);
    setDeleting(false);
    setPaused(true);
    setPulseNonce((n) => n + 1);
    setTimeout(() => setPaused(false), 6000);
  }, []);

  const handlePodiumIconClick = useCallback(() => {
    setPulseNonce((n) => n + 1);
    setWordIndex((prev) => {
      const next = (prev + 1) % CATEGORIES.length;
      setSubIndex(CATEGORIES[next].label.length);
      setDeleting(false);
      return next;
    });
    setPaused(true);
    setTimeout(() => setPaused(false), 6000);
  }, []);

  return (
    <section
      ref={heroRef}
      id="typing-hero"
      className="relative flex flex-col justify-center w-full overflow-hidden bg-[var(--page-bg)] min-h-[100dvh] pt-28 pb-72 lg:py-24"
      style={{
        fontFamily: "var(--font-outfit)",
        paddingLeft: "clamp(20px, 4vw, 56px)",
        paddingRight: "clamp(20px, 4vw, 56px)",
      }}
    >
      {/* Minimal 5-Tier Podium & Studio Glow (stairs dynamically colored by active service) */}
      <HeroFintarCanvas
        isLight={isLight}
        accentHex={active.glow}
        pulseNonce={pulseNonce}
        iconAnchorRef={iconAnchorRef}
        stairRefs={stairRefs}
      />

      {/* Active 3D Service Icon + Tagline Floating Above the Podium */}
      <div
        ref={iconAnchorRef}
        className="pointer-events-auto absolute left-0 top-0 z-20 flex flex-col items-center cursor-pointer select-none"
        style={{ willChange: "transform" }}
        onClick={handlePodiumIconClick}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={active.label}
            initial={{ opacity: 0, y: 16, scale: 0.86 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.9 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="flex flex-col items-center"
          >
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
              className="relative flex items-center justify-center"
            >
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-full blur-2xl opacity-45"
                style={{ background: active.glow }}
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={active.icon}
                alt={active.label}
                className="relative h-24 w-24 sm:h-32 sm:w-32 lg:h-36 lg:w-36 object-contain drop-shadow-[0_22px_28px_rgba(0,0,0,0.22)]"
              />
            </motion.div>

            <div
              className="mt-2 flex flex-col items-center rounded-2xl px-4 py-2 text-center backdrop-blur-md"
              style={{
                background: isLight ? "rgba(255, 253, 249, 0.86)" : "rgba(15, 18, 28, 0.82)",
                border: `1px solid ${active.glow}66`,
                boxShadow: `0 12px 28px -12px ${active.glow}80`,
              }}
            >
              <div
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold"
                style={{ color: isLight ? active.lightText : active.glow }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full animate-pulse"
                  style={{ backgroundColor: active.glow }}
                />
                {active.label}
              </div>
              <p className="mt-0.5 text-[11px] text-[var(--text-muted)] whitespace-nowrap">
                {active.desc}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 5 Other Services Seated Equally Along the 3D Stairs */}
      {stairServices.map(({ cat, idx }, slotIdx) => (
        <button
          key={cat.label}
          ref={(el) => {
            stairRefs.current[slotIdx] = el;
          }}
          type="button"
          onClick={() => selectCategory(idx)}
          className="group pointer-events-auto absolute left-0 top-0 z-10 flex items-center gap-2 rounded-2xl px-2.5 py-2 sm:px-3 sm:py-2 text-left cursor-pointer transition-shadow duration-200 hover:z-30 hover:scale-105 active:scale-95"
          style={{
            willChange: "transform",
            background: isLight
              ? "rgba(255, 253, 249, 0.84)"
              : "rgba(15, 18, 28, 0.78)",
            border: "1px solid var(--border-glass-strong)",
            boxShadow: `0 10px 24px -12px rgba(0,0,0,0.28), 0 0 0 1px ${cat.glow}22`,
            backdropFilter: "blur(12px)",
          }}
        >
          <div
            className="relative flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110"
            style={{ background: `${cat.glow}1F` }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={cat.icon}
              alt={cat.label}
              className="h-5 w-5 sm:h-6 sm:w-6 object-contain"
            />
          </div>
          <div className="min-w-0 pr-0.5">
            <p className="text-[11px] sm:text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap leading-tight">
              {cat.label}
            </p>
            <p className="hidden md:block text-[10px] text-[var(--text-subtle)] whitespace-nowrap leading-tight mt-0.5">
              {cat.desc}
            </p>
          </div>
        </button>
      ))}

      <div className="relative z-10 mx-auto w-full max-w-7xl grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] items-center gap-10 pointer-events-none">
        {/* LEFT COLUMN: Editorial Headline, CTAs & 3D Service Icon Dock */}
        <div className="max-w-xl pointer-events-auto">
          <div
            data-hero-stagger
            className="mb-5 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium"
            style={{
              background: isLight ? "rgba(255, 253, 249, 0.72)" : "rgba(18, 20, 30, 0.65)",
              border: "1px solid var(--border-glass-strong)",
              color: "var(--text-primary)",
              backdropFilter: "blur(12px)",
            }}
          >
            <span className="h-2 w-2 rounded-full bg-[#00D001] animate-pulse" />
            AI-Powered Agency
          </div>

          <h1
            data-hero-stagger
            className="font-semibold leading-[1.02] tracking-[-0.03em] text-[var(--text-primary)]"
            style={{ fontSize: "clamp(2.4rem, 4.7vw, 4.25rem)" }}
          >
            The Force Behind
            <br />
            <span className="inline-flex items-center gap-3 flex-wrap mt-2 min-h-[1.25em]">
              <span>Your</span>
              <span
                className="inline-flex items-center rounded-2xl min-h-[1.18em] min-w-[2ch]"
                style={{
                  background: isLight ? `${active.glow}1F` : "var(--hero-pill-bg)",
                  border: `1px solid ${isLight ? `${active.glow}66` : "var(--border-glass-strong)"}`,
                  backdropFilter: "blur(12px)",
                  padding: "0.03em 0.36em",
                  whiteSpace: "nowrap",
                  color: isLight ? active.lightText : active.glow,
                }}
              >
                {typedText}
                <span
                  className="ml-0.5 inline-block w-[2px] h-[0.82em] align-middle animate-pulse"
                  style={{ background: isLight ? active.lightText : active.glow }}
                />
              </span>
            </span>
          </h1>

          <p
            data-hero-stagger
            className="mt-5 mb-7 text-base leading-relaxed text-[var(--text-muted)] max-w-[42ch]"
          >
            We build the automation, AI agents, and CRM systems that scale your
            business — done for you, running 24/7.
          </p>

          <div data-hero-stagger className="flex flex-wrap gap-3">
            <Magnetic>
              <a
                href="#work"
                onClick={(e) => {
                  e.preventDefault();
                  setPulseNonce((n) => n + 1);
                  document.getElementById("work")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-black transition-transform duration-200 hover:scale-105 active:scale-95"
                style={{
                  background: "#FEC503",
                  boxShadow: isLight
                    ? "0 10px 26px -8px rgba(254,197,3,0.45)"
                    : "0 0 24px rgba(254,197,3,0.35)",
                }}
              >
                See Recent Projects
              </a>
            </Magnetic>
            <Magnetic>
              <a
                href="#contact"
                onClick={() => setPulseNonce((n) => n + 1)}
                className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-[var(--text-primary)] transition-transform duration-200 hover:scale-105"
                style={{
                  background: isLight ? "rgba(255, 253, 249, 0.72)" : "var(--surface-glass-strong)",
                  border: "1px solid var(--border-glass-strong)",
                  backdropFilter: "blur(12px)",
                }}
              >
                Let&apos;s Connect
              </a>
            </Magnetic>
          </div>
        </div>

        {/* RIGHT COLUMN: Open stage for the 3D Service Icon & 5-Tier Podium */}
        <div className="hidden lg:block min-h-[420px]" />
      </div>
    </section>
  );
}
