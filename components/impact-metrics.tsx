"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const METRICS = [
  {
    prefix: "< ",
    target: 10,
    suffix: "s",
    label: "AI Lead Response",
    detail: "Instant SMS & voice follow-up before competitors even see the notification.",
    accent: "#0098FD",
  },
  {
    prefix: "",
    target: 67,
    suffix: "%",
    label: "Calls Never Returned",
    detail: "Industry missed-call drop-off that our 24/7 AI receptionists recover automatically.",
    accent: "#FEC503",
  },
  {
    prefix: "",
    target: 100,
    suffix: "%",
    label: "CRM Pipeline Sync",
    detail: "Every conversation, booking, and form routed into GoHighLevel with zero manual entry.",
    accent: "#00D001",
  },
  {
    prefix: "",
    target: 50,
    suffix: "+",
    label: "Production Systems",
    detail: "Custom automations, portals, and AI agents deployed for growing service businesses.",
    accent: "#0098FD",
  },
];

export default function ImpactMetrics() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const cards = root.querySelectorAll<HTMLElement>("[data-metric-card]");
      gsap.fromTo(
        cards,
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: {
            trigger: root,
            start: "top 92%",
            once: true,
          },
        },
      );

      const counters = root.querySelectorAll<HTMLElement>("[data-counter]");
      counters.forEach((el) => {
        const end = Number(el.dataset.target || "0");
        const obj = { val: 0 };
        gsap.to(obj, {
          val: end,
          duration: 1.4,
          ease: "power2.out",
          scrollTrigger: {
            trigger: root,
            start: "top 92%",
            once: true,
          },
          onUpdate: () => {
            el.textContent = String(Math.round(obj.val));
          },
        });
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative bg-[var(--page-bg)] studio-canvas px-6 py-20 sm:px-8"
      style={{ fontFamily: "var(--font-outfit)" }}
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p
              className="mb-2 text-xs font-bold uppercase tracking-[0.16em]"
              style={{ color: "var(--accent-blue-text)" }}
            >
              Why Automation Wins
            </p>
            <h2
              className="font-semibold tracking-tight text-[var(--text-primary)]"
              style={{ fontSize: "clamp(1.9rem, 3.4vw, 3rem)" }}
            >
              Built for{" "}
              <span className="font-editorial text-[1.12em]" style={{ color: "var(--accent-blue-text)" }}>
                Speed &amp; Scale
              </span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[var(--text-muted)]">
            Every second a lead waits costs conversion. We replace manual bottlenecks with deterministic systems.
          </p>
        </div>

        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-b"
          style={{ borderColor: "var(--section-divider)" }}
        >
          {METRICS.map((m, i) => (
            <div
              key={m.label}
              data-metric-card
              className={`relative flex flex-col justify-between py-8 px-6 transition-colors duration-300 hover:bg-[var(--surface-glass)] ${
                i > 0 ? "border-t sm:border-t-0 lg:border-l" : ""
              } ${i === 2 ? "sm:border-t lg:border-t-0" : ""} ${
                i === 1 || i === 3 ? "sm:border-l" : ""
              }`}
              style={{ borderColor: "var(--section-divider)" }}
            >
              <div
                className="mb-6 h-1 w-8 rounded-full"
                style={{ background: m.accent }}
              />
              <div className="mb-2 text-5xl font-semibold tracking-tight tabular-nums text-[var(--text-primary)]">
                {m.prefix}
                <span data-counter data-target={m.target}>
                  {m.target}
                </span>
                {m.suffix}
              </div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                {m.label}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                {m.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
