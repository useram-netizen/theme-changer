"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "motion/react";
import gsap from "gsap";
import Magnetic from "./magnetic";

const HeroArteryCanvas = dynamic(() => import("./hero-artery-canvas"), { ssr: false });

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

// Staggered horizontal offsets for the 5 inactive icons along the right-hand helix curve
const ORBIT_OFFSETS = [0, 26, 40, 26, 0];

export default function TypingHero() {
  const [wordIndex, setWordIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [isLight, setIsLight] = useState(false);
  const [paused, setPaused] = useState(false);

  const heroRef = useRef<HTMLElement>(null);
  const ringTargetRef = useRef<HTMLDivElement>(null);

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

  const otherServices = CATEGORIES.map((cat, idx) => ({ cat, idx })).filter(
    ({ idx }) => idx !== wordIndex,
  );

  function selectCategory(idx: number) {
    setWordIndex(idx);
    setSubIndex(CATEGORIES[idx].label.length);
    setDeleting(false);
    setPaused(true);
    setTimeout(() => setPaused(false), 6000);
  }

  return (
    <section
      ref={heroRef}
      id="typing-hero"
      className="relative flex flex-col justify-center w-full overflow-hidden bg-[var(--page-bg)] min-h-[100dvh]"
      style={{
        fontFamily: "var(--font-outfit)",
        padding: "clamp(104px, 12vh, 136px) clamp(20px, 4vw, 56px) clamp(32px, 5vh, 52px)",
      }}
    >
      {/* Artery-inspired WebGL Helix, Energy Ring & Bokeh Dust */}
      <HeroArteryCanvas
        isLight={isLight}
        accentHex={active.glow}
        ringTargetRef={ringTargetRef}
      />

      {/* Soft ambient radial glow matched to Light (#FFF8E9) or Dark (#000000) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          zIndex: 1,
          background: isLight
            ? `radial-gradient(36% 44% at 4% 22%, ${active.glow}22, transparent 70%), radial-gradient(38% 52% at 96% 46%, rgba(0,152,253,0.12), transparent 72%), radial-gradient(45% 30% at 40% 100%, rgba(254,197,3,0.12), transparent 70%)`
            : `radial-gradient(36% 44% at 4% 22%, ${active.glow}24, transparent 70%), radial-gradient(38% 52% at 96% 46%, rgba(0,152,253,0.18), transparent 72%), radial-gradient(45% 30% at 40% 100%, rgba(254,197,3,0.14), transparent 70%)`,
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl grid grid-cols-1 lg:grid-cols-[1.02fr_0.98fr] items-center gap-12 lg:gap-8">
        {/* LEFT COLUMN: Editorial Headline, CTAs & Service Ruler */}
        <div className="max-w-xl">
          <div
            data-hero-stagger
            className="mb-6 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium"
            style={{
              background: "var(--surface-glass-strong)",
              border: "1px solid var(--border-glass-strong)",
              color: "var(--text-primary)",
              backdropFilter: "blur(10px)",
            }}
          >
            <span className="h-2 w-2 rounded-full bg-[#00D001] animate-pulse" />
            AI-Powered Agency
          </div>

          <h1
            data-hero-stagger
            className="font-semibold leading-[1.02] tracking-[-0.03em] text-[var(--text-primary)]"
            style={{ fontSize: "clamp(2.4rem, 4.9vw, 4.4rem)" }}
          >
            The Force Behind
            <br />
            <span className="inline-flex items-center gap-3 flex-wrap mt-2 min-h-[1.25em]">
              <span>Your</span>
              <span
                className="inline-flex items-center rounded-2xl min-h-[1.18em] min-w-[2ch]"
                style={{
                  background: isLight ? `${active.glow}1A` : "var(--hero-pill-bg)",
                  border: `1px solid ${isLight ? `${active.glow}55` : "var(--border-glass-strong)"}`,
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
            className="mt-5 mb-8 text-base leading-relaxed text-[var(--text-muted)] max-w-[42ch]"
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
                className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-[var(--text-primary)] transition-transform duration-200 hover:scale-105"
                style={{
                  background: "var(--surface-glass-strong)",
                  border: "1px solid var(--border-glass-strong)",
                  backdropFilter: "blur(12px)",
                }}
              >
                Let&apos;s Connect
              </a>
            </Magnetic>
          </div>

          {/* Artery-style Precision Micro-Tick Ruler & Active Index */}
          <div data-hero-stagger className="mt-10 max-w-sm">
            <div className="flex items-center justify-between text-xs mb-2.5">
              <span
                className="inline-flex items-center gap-2 rounded-lg px-2.5 py-1 font-medium backdrop-blur-md"
                style={{
                  background: isLight ? `${active.glow}18` : "rgba(255,255,255,0.08)",
                  border: `1px solid ${active.glow}55`,
                  color: isLight ? active.lightText : active.glow,
                }}
              >
                0{wordIndex + 1} / 0{CATEGORIES.length} · {active.label}
              </span>
              <span className="text-[var(--text-subtle)]">Click any node to inspect</span>
            </div>
            <div className="relative pt-2">
              {/* Fine Artery-style tick ruler */}
              <div
                aria-hidden="true"
                className="h-3 w-full pointer-events-none"
                style={{
                  WebkitMaskImage: "linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)",
                  maskImage: "linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)",
                  background: isLight
                    ? "repeating-linear-gradient(90deg, rgba(20,20,22,0.22) 0 1px, transparent 1px 7px) bottom/100% 52% no-repeat, repeating-linear-gradient(90deg, rgba(20,20,22,0.38) 0 1px, transparent 1px 35px) bottom/100% 100% no-repeat"
                    : "repeating-linear-gradient(90deg, rgba(255,235,210,0.28) 0 1px, transparent 1px 7px) bottom/100% 52% no-repeat, repeating-linear-gradient(90deg, rgba(255,235,210,0.45) 0 1px, transparent 1px 35px) bottom/100% 100% no-repeat",
                }}
              />
              {/* Glowing active needle */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 h-5 w-[2px] rounded-full transition-all duration-500 ease-out"
                style={{
                  left: `${((wordIndex + 0.5) / CATEGORIES.length) * 100}%`,
                  transform: "translateX(-50%)",
                  background: active.glow,
                  boxShadow: `0 0 10px ${active.glow}`,
                }}
              />
              {/* Clickable segments */}
              <div className="mt-2 flex items-center gap-1.5">
                {CATEGORIES.map((cat, idx) => (
                  <button
                    key={cat.label}
                    type="button"
                    aria-label={`Select ${cat.label}`}
                    onClick={() => selectCategory(idx)}
                    className="h-1.5 flex-1 rounded-full transition-all duration-300 cursor-pointer"
                    style={{
                      background:
                        idx === wordIndex
                          ? cat.glow
                          : isLight
                            ? "rgba(20, 20, 22, 0.14)"
                            : "rgba(255, 255, 255, 0.16)",
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Energy Circle (Active Icon + Name) & Blinking Constellation Icons */}
        <div
          data-hero-stagger
          className="relative flex flex-col sm:flex-row items-center justify-center lg:justify-between gap-8 sm:gap-6 py-4"
        >
          {/* Active Service Energy Circle — WebGL Ring wraps this exact element */}
          <div
            ref={ringTargetRef}
            className="relative flex items-center justify-center rounded-full shrink-0"
            style={{
              width: "clamp(248px, 26.5vw, 330px)",
              height: "clamp(248px, 26.5vw, 330px)",
            }}
          >
            {/* Precision Rotating HUD Dial Ring */}
            <motion.svg
              aria-hidden="true"
              viewBox="0 0 200 200"
              className="pointer-events-none absolute inset-3 h-[calc(100%-24px)] w-[calc(100%-24px)]"
              animate={{ rotate: 360 }}
              transition={{ duration: 36, repeat: Infinity, ease: "linear" }}
            >
              <circle
                cx="100"
                cy="100"
                r="96"
                fill="none"
                stroke={isLight ? "rgba(20,20,22,0.12)" : "rgba(255,255,255,0.14)"}
                strokeWidth="1"
                strokeDasharray="3 6"
              />
              <circle
                cx="100"
                cy="100"
                r="88"
                fill="none"
                stroke={active.glow}
                strokeOpacity={isLight ? 0.35 : 0.4}
                strokeWidth="1"
                strokeDasharray="24 114"
                strokeLinecap="round"
              />
            </motion.svg>

            <AnimatePresence mode="wait">
              <motion.div
                key={active.label}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="relative z-10 flex flex-col items-center justify-center text-center px-6"
              >
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
                  className="mb-3 flex h-20 w-20 items-center justify-center rounded-2xl"
                  style={{
                    background: `${active.glow}1C`,
                    border: `1px solid ${active.glow}45`,
                    boxShadow: `0 12px 30px -10px ${active.glow}55`,
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={active.icon}
                    alt={active.label}
                    className="h-12 w-12 object-contain"
                  />
                </motion.div>

                <span
                  className="text-[10px] font-semibold uppercase tracking-[0.2em] mb-1"
                  style={{ color: isLight ? active.lightText : active.glow }}
                >
                  0{wordIndex + 1} · Core System
                </span>
                <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--text-primary)] leading-tight">
                  {active.label}
                </h2>
                <p className="mt-1.5 text-xs text-[var(--text-muted)] max-w-[20ch] leading-snug">
                  {active.desc}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right-Side Blinking Service Icons along the Helix */}
          <div className="relative flex sm:flex-col items-center sm:items-end justify-center gap-3 sm:gap-3.5">
            {/* Subtle curved orbital guide behind the right-side nodes on desktop */}
            <svg
              aria-hidden="true"
              viewBox="0 0 80 340"
              className="pointer-events-none hidden sm:block absolute -left-8 top-2 h-[calc(100%-16px)] w-20 opacity-45"
              fill="none"
            >
              <path
                d="M70 10 C 12 85, 12 255, 70 330"
                stroke={isLight ? "rgba(20,20,22,0.18)" : "rgba(255,255,255,0.2)"}
                strokeWidth="1"
                strokeDasharray="3 5"
              />
            </svg>
            {otherServices.map(({ cat, idx }, i) => (
              <motion.button
                key={cat.label}
                type="button"
                onClick={() => selectCategory(idx)}
                whileHover={{ scale: 1.06, x: -4 }}
                whileTap={{ scale: 0.96 }}
                className="group relative flex items-center gap-3 rounded-2xl px-3 py-2.5 sm:px-3.5 cursor-pointer transition-colors"
                style={{
                  transform: `translateX(-${ORBIT_OFFSETS[i] ?? 0}px)`,
                  background: isLight
                    ? "rgba(255, 253, 249, 0.86)"
                    : "rgba(18, 19, 26, 0.72)",
                  border: "1px solid var(--border-glass-strong)",
                  boxShadow: "var(--shadow-tile)",
                  backdropFilter: "blur(14px)",
                }}
              >
                {/* Blinking beacon dot */}
                <span className="relative flex h-2.5 w-2.5 shrink-0">
                  <span
                    className="absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping"
                    style={{
                      backgroundColor: cat.glow,
                      animationDelay: `${i * 0.45}s`,
                      animationDuration: "2.2s",
                    }}
                  />
                  <span
                    className="relative inline-flex h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: cat.glow }}
                  />
                </span>

                {/* 3D Service Icon */}
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110"
                  style={{ background: `${cat.glow}18` }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cat.icon}
                    alt={cat.label}
                    className="h-6 w-6 object-contain"
                  />
                </div>

                <div className="hidden sm:block text-left pr-1">
                  <p className="text-xs font-semibold text-[var(--text-primary)] leading-tight whitespace-nowrap">
                    {cat.label}
                  </p>
                  <p className="text-[10px] text-[var(--text-subtle)] leading-tight whitespace-nowrap">
                    Activate
                  </p>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
