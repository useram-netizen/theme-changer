"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Magnetic from "./magnetic";

gsap.registerPlugin(ScrollTrigger);

const SERVICES = [
  {
    label: "GoHighLevel",
    icon: "https://res.cloudinary.com/k73rnh8k/image/upload/v1784647671/kycw5ubzqp7konos4jve.png",
    accent: "#FEC503",
    lightText: "#92400E",
    desc: "CRM & pipeline automation",
    rot: -8,
    depth: 14,
    offsetY: 26,
    z: 1,
    scrub: { x: -220, y: -30, rot: -20 },
  },
  {
    label: "Automations",
    icon: "https://res.cloudinary.com/k73rnh8k/image/upload/v1784645972/snv5cwiwfnryo4jsxvna.png",
    accent: "#0098FD",
    lightText: "#0369A1",
    desc: "End-to-end workflow systems",
    rot: -4,
    depth: 10,
    offsetY: 8,
    z: 3,
    scrub: { x: -135, y: 40, rot: -12 },
  },
  {
    label: "Integrations",
    icon: "https://res.cloudinary.com/k73rnh8k/image/upload/v1784647154/epv8f94x2un0hlrnlh7t.png",
    accent: "#00D001",
    lightText: "#15803D",
    desc: "Connect your entire stack",
    rot: -1,
    depth: 7,
    offsetY: -10,
    z: 5,
    scrub: { x: -45, y: 95, rot: -4 },
  },
  {
    label: "AI Agents",
    icon: "https://res.cloudinary.com/k73rnh8k/image/upload/v1784647153/lhj6mbdb66kptnayrvne.png",
    accent: "#FEC503",
    lightText: "#92400E",
    desc: "Intelligent autonomous systems",
    rot: 2,
    depth: 8,
    offsetY: -6,
    z: 6,
    scrub: { x: 45, y: 95, rot: 4 },
  },
  {
    label: "Conversational AI",
    icon: "https://res.cloudinary.com/k73rnh8k/image/upload/v1784647153/g96arvfo3x0gokttlvyp.png",
    accent: "#0098FD",
    lightText: "#0369A1",
    desc: "AI that talks, sells & supports",
    rot: 5,
    depth: 11,
    offsetY: 12,
    z: 4,
    scrub: { x: 135, y: 40, rot: 14 },
  },
  {
    label: "CMS",
    icon: "https://res.cloudinary.com/k73rnh8k/image/upload/v1784665373/hhvio24z2gerdl494a1w.png",
    accent: "#00D001",
    lightText: "#15803D",
    desc: "CMS website builds & management",
    rot: 8,
    depth: 14,
    offsetY: 28,
    z: 2,
    scrub: { x: 220, y: -30, rot: 22 },
  },
];

export default function TypingHero() {
  const [isLight, setIsLight] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const heroRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const bigWordRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sync = () => setIsLight(document.documentElement.getAttribute("data-theme") === "light");
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, []);

  // Auto-cycle active service every 3.2s (fade in/out synced with card highlight)
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SERVICES.length);
    }, 3200);
    return () => clearInterval(id);
  }, [paused]);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cards = cardsRef.current.filter((c): c is HTMLButtonElement => Boolean(c));

    let mx = 0;
    let my = 0;
    let tx = 0;
    let ty = 0;
    let rafId = 0;

    const ctx = gsap.context(() => {
      if (reduce) {
        gsap.set(".hero-word-inner", { y: "0%" });
        gsap.set(".hero-big-letter", { y: 0, opacity: 1 });
        gsap.set(".hero-subline", { y: 0, opacity: 1 });
        cards.forEach((card, i) => {
          gsap.set(card, { y: SERVICES[i].offsetY, rotation: SERVICES[i].rot, opacity: 1, scale: 1 });
        });
        return;
      }

      // Initial off-screen states for smooth, unhurried entrance
      gsap.set(".hero-word-inner", { y: "105%" });
      gsap.set(".hero-big-letter", { y: 70, opacity: 0 });
      gsap.set(".hero-subline", { y: 24, opacity: 0 });
      cards.forEach((card, i) => {
        gsap.set(card, {
          y: -520,
          rotation: SERVICES[i].rot + 18,
          opacity: 0,
          scale: 0.78,
        });
      });

      const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
      intro
        .to(
          ".hero-word-inner",
          {
            y: "0%",
            duration: 1.0,
            stagger: 0.09,
          },
          0.15,
        )
        .to(
          ".hero-big-letter",
          {
            y: 0,
            opacity: 1,
            duration: 1.05,
            stagger: 0.045,
            ease: "back.out(1.4)",
          },
          0.35,
        )
        .to(
          cards,
          {
            y: (i) => SERVICES[i].offsetY,
            opacity: 1,
            scale: 1,
            rotation: (i) => SERVICES[i].rot,
            duration: 1.55,
            stagger: { each: 0.14, from: "center" },
            ease: "power3.out",
          },
          0.6,
        )
        .to(
          ".hero-subline",
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
          },
          1.45,
        );

      // Gentle continuous float after drop-in
      cards.forEach((card, i) => {
        gsap.to(card, {
          y: `+=${8 + (i % 3) * 4}`,
          rotation: SERVICES[i].rot + (i % 2 === 0 ? 1.4 : -1.4),
          duration: 3.4 + (i % 3) * 0.6,
          delay: 2.1 + i * 0.12,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });
      });

      // Scroll-driven fan-out
      ScrollTrigger.create({
        trigger: hero,
        start: "top top",
        end: "bottom top",
        scrub: 0.8,
        onUpdate: (self) => {
          const p = self.progress;
          gsap.set(".hero-big-wrap", { scale: 1 + 0.14 * p, opacity: 1 - 0.45 * p });
          gsap.set(".hero-headline", { y: -55 * p, opacity: 1 - p * 1.4 });
          gsap.set(".hero-subline", { opacity: 1 - p * 1.8 });
          cards.forEach((card, i) => {
            const s = SERVICES[i];
            gsap.set(card, {
              x: s.scrub.x * p,
              y: s.offsetY + s.scrub.y * p,
              rotation: s.rot + s.scrub.rot * p,
            });
          });
        },
      });
    }, hero);

    // Smooth mouse parallax
    const onMouseMove = (e: MouseEvent) => {
      const r = hero.getBoundingClientRect();
      mx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      my = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };
    const onMouseLeave = () => {
      mx = 0;
      my = 0;
    };
    hero.addEventListener("mousemove", onMouseMove);
    hero.addEventListener("mouseleave", onMouseLeave);

    const tickParallax = () => {
      tx += (mx - tx) * 0.05;
      ty += (my - ty) * 0.05;
      cards.forEach((card, i) => {
        const d = SERVICES[i].depth;
        card.style.translate = `${tx * d}px ${ty * d * 0.5}px`;
      });
      rafId = requestAnimationFrame(tickParallax);
    };
    rafId = requestAnimationFrame(tickParallax);

    return () => {
      cancelAnimationFrame(rafId);
      hero.removeEventListener("mousemove", onMouseMove);
      hero.removeEventListener("mouseleave", onMouseLeave);
      ctx.revert();
    };
  }, []);

  const handleCardHover = (idx: number, e: React.MouseEvent<HTMLButtonElement>) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const card = cardsRef.current[idx];
    if (!card) return;
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(card, {
      rotateX: -py * 15,
      rotateY: px * 15,
      scale: 1.09,
      zIndex: 30,
      duration: 0.4,
      ease: "power2.out",
      transformPerspective: 750,
      overwrite: "auto",
    });
  };

  const handleCardLeave = (idx: number) => {
    const card = cardsRef.current[idx];
    if (!card) return;
    gsap.to(card, {
      rotateX: 0,
      rotateY: 0,
      scale: 1,
      zIndex: SERVICES[idx].z,
      duration: 0.75,
      ease: "elastic.out(1, 0.6)",
      overwrite: "auto",
    });
  };

  const selectService = (idx: number) => {
    setActiveIndex(idx);
    setPaused(true);
    setTimeout(() => setPaused(false), 6000);
  };

  const handleBigWordEnter = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.to(".hero-big-letter", {
      y: -8,
      duration: 0.45,
      stagger: 0.03,
      ease: "back.out(1.6)",
    });
  };

  const handleBigWordLeave = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.to(".hero-big-letter", {
      y: 0,
      duration: 0.55,
      stagger: 0.03,
      ease: "elastic.out(1, 0.6)",
    });
  };

  const active = SERVICES[activeIndex];

  return (
    <section
      ref={heroRef}
      id="typing-hero"
      className="relative flex flex-col items-center justify-center w-full overflow-hidden min-h-[100dvh] px-4 sm:px-8 pt-28 pb-16"
      style={{
        fontFamily: "var(--font-outfit)",
        background: isLight
          ? "radial-gradient(120% 70% at 50% 0%, #FFFDF8 0%, #FFF8E9 58%, #F2E7CF 100%)"
          : "radial-gradient(120% 70% at 50% 0%, #0E1018 0%, #05060B 60%, #000000 100%)",
      }}
    >
      {/* Subtle tactile film grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50"
        style={{
          opacity: isLight ? 0.045 : 0.035,
          mixBlendMode: isLight ? "multiply" : "screen",
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.1 0 0 0 0 0.1 0 0 0 0 0.1 0 0 0 0.6 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
        }}
      />

      {/* Top Headline (masked word reveal) */}
      <h1
        className="hero-headline relative z-20 text-center font-bold tracking-[-0.035em] leading-[1.02] text-[var(--text-primary)]"
        style={{ fontSize: "clamp(2.35rem, 5.6vw, 5.2rem)" }}
      >
        <span className="inline-block overflow-hidden align-top">
          <span className="hero-word-inner inline-block">The Force</span>
        </span>{" "}
        <span className="inline-block overflow-hidden align-top">
          <span className="hero-word-inner inline-block">Behind</span>
        </span>{" "}
        <span className="inline-block overflow-hidden align-top">
          <span className="hero-word-inner inline-block">Your</span>
        </span>
      </h1>

      {/* Giant Italic Fade-In / Fade-Out Active Service Word */}
      <div
        ref={bigWordRef}
        onMouseEnter={handleBigWordEnter}
        onMouseLeave={handleBigWordLeave}
        className="hero-big-wrap relative z-10 w-full flex justify-center items-center -mt-1 sm:-mt-4 select-none min-h-[1.05em]"
        style={{
          fontSize:
            active.label.length > 12
              ? "clamp(42px, 9.6vw, 150px)"
              : "clamp(58px, 13.5vw, 200px)",
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={active.label}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            className="font-extrabold italic tracking-[-0.045em] leading-[0.9] whitespace-nowrap text-center"
            style={{
              color: isLight ? "rgba(20, 20, 22, 0.11)" : "rgba(255, 255, 255, 0.09)",
            }}
          >
            {active.label.split("").map((ch, i) => (
              <span
                key={`${ch}-${i}`}
                className="hero-big-letter inline-block origin-bottom"
              >
                {ch === " " ? "\u00A0" : ch}
              </span>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Fanned 3D Service Cards Row */}
      <div className="relative z-20 -mt-4 sm:-mt-10 lg:-mt-14 flex items-center justify-center w-full max-w-6xl py-8">
        <div className="flex items-center justify-center flex-wrap sm:flex-nowrap gap-3 sm:gap-0">
          {SERVICES.map((svc, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={svc.label}
                ref={(el) => {
                  cardsRef.current[idx] = el;
                }}
                type="button"
                onClick={() => selectService(idx)}
                onMouseMove={(e) => handleCardHover(idx, e)}
                onMouseLeave={() => handleCardLeave(idx)}
                className="group relative flex flex-col justify-between items-center text-center rounded-[20px] p-4 sm:p-5 cursor-pointer select-none sm:-mx-2.5 lg:-mx-3 transition-shadow duration-300"
                style={{
                  zIndex: isSelected ? 25 : svc.z,
                  width: "clamp(138px, 14.5vw, 196px)",
                  height: "clamp(192px, 20vw, 268px)",
                  background: isLight
                    ? `linear-gradient(175deg, #FFFDF9 0%, ${svc.accent}1A 55%, ${svc.accent}36 100%)`
                    : `linear-gradient(175deg, rgba(28,31,42,0.95) 0%, rgba(16,18,26,0.96) 55%, ${svc.accent}2E 100%)`,
                  border: isSelected
                    ? `2px solid ${svc.accent}`
                    : isLight
                      ? "1px solid rgba(20, 20, 22, 0.09)"
                      : "1px solid rgba(255, 255, 255, 0.12)",
                  boxShadow: isSelected
                    ? isLight
                      ? `0 28px 50px -16px ${svc.accent}66, 0 0 0 4px ${svc.accent}24, inset 0 1.5px 0 rgba(255,255,255,0.9)`
                      : `0 28px 52px -14px ${svc.accent}77, 0 0 0 4px ${svc.accent}2E, inset 0 1px 0 rgba(255,255,255,0.2)`
                    : isLight
                      ? `0 26px 46px -18px rgba(40, 30, 10, 0.22), 0 10px 22px -8px ${svc.accent}33, inset 0 1.5px 0 rgba(255,255,255,0.8)`
                      : `0 28px 50px -16px rgba(0, 0, 0, 0.75), 0 12px 26px -10px ${svc.accent}44, inset 0 1px 0 rgba(255,255,255,0.14)`,
                  backdropFilter: "blur(12px)",
                }}
              >
                {/* Top pill indicator */}
                <div className="w-full flex items-center justify-between">
                  <span
                    className="text-[10px] font-semibold tracking-wider uppercase"
                    style={{ color: isLight ? svc.lightText : svc.accent }}
                  >
                    0{idx + 1}
                  </span>
                  <span
                    className="h-2 w-2 rounded-full transition-transform duration-300 group-hover:scale-125"
                    style={{
                      backgroundColor: svc.accent,
                      boxShadow: `0 0 8px ${svc.accent}`,
                    }}
                  />
                </div>

                {/* 3D Service Icon */}
                <div className="relative my-auto flex items-center justify-center">
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full blur-xl opacity-35 group-hover:opacity-60 transition-opacity"
                    style={{ background: svc.accent }}
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={svc.icon}
                    alt={svc.label}
                    className="relative h-16 w-16 sm:h-20 sm:w-20 lg:h-24 lg:w-24 object-contain transition-transform duration-300 group-hover:scale-110"
                  />
                </div>

                {/* Service Title & Tagline */}
                <div className="w-full">
                  <p className="text-xs sm:text-sm font-bold text-[var(--text-primary)] leading-tight">
                    {svc.label}
                  </p>
                  <p className="mt-1 text-[10px] sm:text-[11px] text-[var(--text-muted)] leading-snug line-clamp-2">
                    {svc.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Subline & Magnetic CTAs */}
      <div className="hero-subline relative z-20 mt-6 sm:mt-8 flex flex-col items-center text-center">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Magnetic>
            <a
              href="#work"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById("work")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="group inline-flex items-center gap-3 rounded-full pl-6 pr-2.5 py-2.5 text-sm font-semibold text-black transition-transform duration-300 hover:-translate-y-0.5"
              style={{
                background: "#FEC503",
                boxShadow: isLight
                  ? "0 14px 26px -10px rgba(254,197,3,0.55)"
                  : "0 0 26px rgba(254,197,3,0.38)",
              }}
            >
              <span>See Recent Projects</span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black text-white transition-transform duration-300 group-hover:rotate-45">
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                >
                  <line x1="7" y1="17" x2="17" y2="7" />
                  <polyline points="7 7 17 7 17 17" />
                </svg>
              </span>
            </a>
          </Magnetic>

          <Magnetic>
            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-[var(--text-primary)] transition-transform duration-300 hover:-translate-y-0.5"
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

        <p className="mt-5 text-xs tracking-[0.08em] uppercase text-[var(--text-subtle)]">
          {active.label} · {active.desc} — 60+ shipped workflows
        </p>
      </div>
    </section>
  );
}
