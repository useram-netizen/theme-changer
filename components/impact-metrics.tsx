"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const METRIC_PAIRS = [
  {
    id: "pair-1",
    pill: "01 · Speed & Recovery",
    cards: [
      {
        id: "response",
        prefix: "< ",
        target: 10,
        suffix: "s",
        tag: "Speed",
        label: "AI Lead Response",
        detail: "Instant SMS & voice follow-up before competitors even see the notification.",
        accent: "#0098FD",
        fillPct: 94,
        spark: "M 0 24 C 18 22, 24 8, 42 12 C 58 16, 68 4, 88 6 C 102 8, 110 3, 120 2",
        area: "M 0 24 C 18 22, 24 8, 42 12 C 58 16, 68 4, 88 6 C 102 8, 110 3, 120 2 L 120 30 L 0 30 Z",
      },
      {
        id: "calls",
        prefix: "",
        target: 67,
        suffix: "%",
        tag: "Recovery",
        label: "Calls Never Returned",
        detail: "Industry missed-call drop-off that our 24/7 AI receptionists recover automatically.",
        accent: "#FEC503",
        fillPct: 67,
        spark: "M 0 22 C 20 20, 32 18, 48 10 C 64 3, 78 14, 96 7 C 108 3, 114 4, 120 5",
        area: "M 0 22 C 20 20, 32 18, 48 10 C 64 3, 78 14, 96 7 C 108 3, 114 4, 120 5 L 120 30 L 0 30 Z",
      },
    ],
  },
  {
    id: "pair-2",
    pill: "02 · Sync & Scale",
    cards: [
      {
        id: "sync",
        prefix: "",
        target: 100,
        suffix: "%",
        tag: "Accuracy",
        label: "CRM Pipeline Sync",
        detail: "Every conversation, booking, and form routed into GoHighLevel with zero manual entry.",
        accent: "#00D001",
        fillPct: 100,
        spark: "M 0 26 C 24 24, 42 20, 60 14 C 78 8, 96 4, 120 2",
        area: "M 0 26 C 24 24, 42 20, 60 14 C 78 8, 96 4, 120 2 L 120 30 L 0 30 Z",
      },
      {
        id: "systems",
        prefix: "",
        target: 50,
        suffix: "+",
        tag: "Scale",
        label: "Production Systems",
        detail: "Custom automations, portals, and AI agents deployed for growing service businesses.",
        accent: "#0098FD",
        fillPct: 88,
        spark: "M 0 24 C 16 18, 30 22, 48 14 C 66 6, 84 12, 102 5 C 110 3, 115 2, 120 2",
        area: "M 0 24 C 16 18, 30 22, 48 14 C 66 6, 84 12, 102 5 C 110 3, 115 2, 120 2 L 120 30 L 0 30 Z",
      },
    ],
  },
];

const PAIR_PATHS = [
  { pathSide: 1, curveX: 60, rotation: 5 },
  { pathSide: -1, curveX: 60, rotation: -5 },
];

function applyCurvedMotion(
  progress: number,
  config: { pathSide: number; curveX: number; rotation: number }
) {
  const p = Math.max(0, Math.min(1, progress));
  const scale = 0.78 + Math.pow(p, 0.8) * 0.22;
  const translateY = Math.pow(1 - p, 0.85) * 38;
  const invP = 1 - p;
  const sinCurve = Math.sin(invP * Math.PI * 1.15);
  const translateX = sinCurve * config.curveX * config.pathSide;
  const rotate = sinCurve * config.rotation;
  const opacity = p < 0.22 ? p / 0.22 : 1;
  return { scale, translateX, translateY, rotate, opacity };
}

export default function ImpactMetrics() {
  const [isLight, setIsLight] = useState(false);
  const [activePair, setActivePair] = useState(0);

  const trackRef = useRef<HTMLElement>(null);
  const pairRefs = useRef<(HTMLDivElement | null)[]>([]);
  const progressRef = useRef({ raw: 0, target: 0 });

  useEffect(() => {
    const sync = () => setIsLight(document.documentElement.getAttribute("data-theme") === "light");
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      pairRefs.current.forEach((el, i) => {
        if (!el) return;
        el.style.opacity = i === 0 ? "1" : "0";
        el.style.transform = "none";
      });
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const TOTAL = METRIC_PAIRS.length;
    const TOTAL_STEPS = TOTAL - 0.15;

    const st = ScrollTrigger.create({
      trigger: track,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        progressRef.current.target = self.progress;
      },
    });

    let rafId = 0;
    const renderPairs = () => {
      rafId = requestAnimationFrame(renderPairs);

      const state = progressRef.current;
      state.raw += (state.target - state.raw) * 0.1;
      if (Math.abs(state.target - state.raw) < 0.0005) {
        state.raw = state.target;
      }

      const globalStep = state.raw * TOTAL_STEPS;
      let currentFocus = 0;

      pairRefs.current.forEach((pairEl, i) => {
        if (!pairEl) return;
        const config = PAIR_PATHS[i];

        const entryProgress =
          i === 0 ? 1 : Math.max(0, Math.min(1, globalStep - (i - 0.72)));
        const exitStart = i + 0.45;
        const exitProgress =
          i === TOTAL - 1
            ? 0
            : Math.max(0, Math.min(1, (globalStep - exitStart) / 0.85));

        let motion;
        if (exitProgress > 0) {
          motion = applyCurvedMotion(1 - exitProgress, config);
          motion.translateY = -motion.translateY;
        } else if (entryProgress < 1) {
          motion = applyCurvedMotion(entryProgress, config);
        } else {
          motion = {
            scale: 1,
            translateX: 0,
            translateY: 0,
            rotate: 0,
            opacity: 1,
          };
          currentFocus = i;
        }

        pairEl.style.opacity = String(motion.opacity);
        pairEl.style.transform = `translate3d(${motion.translateX}px, ${motion.translateY}vh, 0) scale(${motion.scale}) rotate(${motion.rotate}deg)`;
        pairEl.style.pointerEvents = motion.opacity > 0.6 ? "auto" : "none";
      });

      setActivePair(currentFocus);
    };

    rafId = requestAnimationFrame(renderPairs);
    const refreshId = setTimeout(() => ScrollTrigger.refresh(), 250);

    return () => {
      clearTimeout(refreshId);
      cancelAnimationFrame(rafId);
      st.kill();
    };
  }, []);

  const jumpToPair = (idx: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const trackTop = window.scrollY + rect.top;
    const scrollable = track.offsetHeight - window.innerHeight;
    window.scrollTo({
      top: trackTop + scrollable * (idx === 0 ? 0 : 0.88),
      behavior: "smooth",
    });
  };

  return (
    <section
      ref={trackRef}
      className="relative bg-[var(--page-bg)]"
      style={{
        height: "190vh",
        fontFamily: "var(--font-outfit)",
      }}
    >
      <div className="sticky top-0 flex h-[100svh] w-full flex-col justify-between overflow-hidden px-6 sm:px-8 py-12 sm:py-16">
        {/* Top Heading (Hero-matched Outfit typography) + Pair Pills */}
        <div className="relative z-20 mx-auto flex w-full max-w-7xl flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p
              className="mb-2 text-xs font-semibold uppercase tracking-[0.18em]"
              style={{ color: "var(--accent-blue-text)" }}
            >
              Why Automation Wins
            </p>
            <h2
              className="font-bold tracking-[-0.035em] leading-[1.02] text-[var(--text-primary)]"
              style={{ fontSize: "clamp(2rem, 3.8vw, 3.25rem)" }}
            >
              Built for{" "}
              <span style={{ color: "var(--accent-blue-text)" }}>
                Speed &amp; Scale
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {METRIC_PAIRS.map((pair, idx) => {
              const isCurrent = idx === activePair;
              return (
                <button
                  key={pair.id}
                  type="button"
                  onClick={() => jumpToPair(idx)}
                  className="rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 cursor-pointer"
                  style={{
                    background: isCurrent ? "#FEC503" : "var(--surface-glass-strong)",
                    color: isCurrent ? "#000" : "var(--text-primary)",
                    border: isCurrent
                      ? "1px solid #FEC503"
                      : "1px solid var(--border-glass-strong)",
                  }}
                >
                  {pair.pill}
                </button>
              );
            })}
          </div>
        </div>

        {/* Center 2-by-2 Paired Cards Stage (aligned to max-w-7xl across the site) */}
        <div
          className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center justify-center"
          style={{ perspective: "1200px" }}
        >
          {METRIC_PAIRS.map((pair, pIdx) => (
            <div
              key={pair.id}
              ref={(el) => {
                pairRefs.current[pIdx] = el;
              }}
              className="absolute w-full grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-7 will-change-transform"
              style={{ zIndex: pIdx + 1 }}
            >
              {pair.cards.map((m, cIdx) => (
                <div
                  key={m.label}
                  className="rounded-[28px] p-7 sm:p-9"
                  style={{
                    background: isLight
                      ? "linear-gradient(175deg, #FFFDF9 0%, #FFF8E9 100%)"
                      : "linear-gradient(175deg, rgba(24,27,38,0.96) 0%, rgba(12,14,20,0.98) 100%)",
                    border: `1.5px solid ${m.accent}55`,
                    boxShadow: isLight
                      ? `0 28px 56px -20px rgba(40, 28, 10, 0.18), 0 0 0 1px rgba(255,255,255,0.8) inset`
                      : `0 28px 56px -20px rgba(0, 0, 0, 0.8), 0 0 28px -10px ${m.accent}44`,
                    backdropFilter: "blur(16px)",
                  }}
                >
                  <div className="flex items-center justify-between mb-5">
                    <span
                      className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[0.14em]"
                      style={{
                        background: `${m.accent}1A`,
                        color: isLight ? "var(--text-primary)" : m.accent,
                        border: `1px solid ${m.accent}44`,
                      }}
                    >
                      0{pIdx * 2 + cIdx + 1} · {m.tag}
                    </span>

                    <svg width="84" height="32" viewBox="0 0 120 30" fill="none">
                      <defs>
                        <linearGradient id={`pair-grad-${m.id}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={m.accent} stopOpacity="0.32" />
                          <stop offset="100%" stopColor={m.accent} stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <path d={m.area} fill={`url(#pair-grad-${m.id})`} />
                      <path
                        d={m.spark}
                        stroke={m.accent}
                        strokeWidth="2.6"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>

                  <div className="mb-2.5 text-5xl sm:text-6xl font-bold tracking-[-0.035em] tabular-nums text-[var(--text-primary)] leading-none">
                    {m.prefix}
                    {m.target}
                    <span style={{ color: m.accent }}>{m.suffix}</span>
                  </div>

                  <h3 className="text-lg sm:text-xl font-bold tracking-[-0.02em] text-[var(--text-primary)]">
                    {m.label}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
                    {m.detail}
                  </p>

                  <div
                    className="mt-6 h-2 w-full overflow-hidden rounded-full"
                    style={{
                      background: isLight
                        ? "rgba(20, 20, 22, 0.08)"
                        : "rgba(255, 255, 255, 0.08)",
                    }}
                  >
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${m.fillPct}%`,
                        background: `linear-gradient(90deg, ${m.accent}99, ${m.accent})`,
                        boxShadow: `0 0 12px ${m.accent}88`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Bottom Scroll Hint */}
        <div className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between text-xs text-[var(--text-subtle)]">
          <span>
            Pair 0{activePair + 1} / 0{METRIC_PAIRS.length} · Scroll to reveal next metrics
          </span>
          <span>Every second a lead waits costs conversion</span>
        </div>
      </div>
    </section>
  );
}
