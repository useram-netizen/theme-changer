"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

const STEPS = [
  {
    id: "capture",
    step: "01",
    title: "Lead Captured",
    subtitle: "Forms, Missed Calls & Ads",
    color: "#0098FD",
    lightText: "#0369A1",
    metric: "< 1 sec",
    metricLabel: "Webhook Trigger",
    summary:
      "Every form submission, missed call, or ad lead is captured instantly via webhook and routed into GoHighLevel with zero manual data entry.",
    tags: ["Webhooks", "Call Tracking", "Meta & Google Ads"],
  },
  {
    id: "qualify",
    step: "02",
    title: "AI Qualifies & Replies",
    subtitle: "Conversational SMS & Voice AI",
    color: "#FEC503",
    lightText: "#B45309",
    metric: "< 10 sec",
    metricLabel: "First Response",
    summary:
      "Our AI agent texts or calls the lead back within seconds, answers common questions naturally, and qualifies budget, timeline, and intent.",
    tags: ["Vapi Voice AI", "SMS Nurture", "24/7 Qualification"],
  },
  {
    id: "sync",
    step: "03",
    title: "Calendar & CRM Synced",
    subtitle: "Automated Booking & Routing",
    color: "#00D001",
    lightText: "#15803D",
    metric: "100%",
    metricLabel: "Pipeline Accuracy",
    summary:
      "Qualified prospects book directly onto your team's calendar while pipeline stages, tags, and internal Slack/email alerts update automatically.",
    tags: ["Smart Calendars", "Stage Automation", "Team Alerts"],
  },
  {
    id: "track",
    step: "04",
    title: "Revenue Tracked",
    subtitle: "Reporting & Reactivation",
    color: "#0098FD",
    lightText: "#0369A1",
    metric: "24/7",
    metricLabel: "Live Attribution",
    summary:
      "Track conversion rates, call outcomes, and ROI in custom dashboards—while dormant leads are automatically re-engaged on autopilot.",
    tags: ["Custom Dashboards", "Reactivation", "Attribution"],
  },
];

export default function AutomationWorkflow() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % STEPS.length);
    }, 3600);
    return () => clearInterval(timer);
  }, [paused]);

  const active = STEPS[activeIdx];

  return (
    <section
      className="relative bg-[var(--page-bg)] studio-canvas px-6 py-24 sm:px-8"
      style={{
        fontFamily: "var(--font-outfit)",
        borderTop: "1px solid var(--section-divider)",
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="mx-auto max-w-7xl">
        {/* Heading */}
        <div className="mb-14 text-center">
          <span
            className="mb-4 inline-flex items-center gap-2 rounded-full px-4 py-1 text-xs font-bold uppercase tracking-wider"
            style={{
              background: "rgba(0,152,253,0.12)",
              color: "var(--accent-blue-text)",
              border: "1px solid rgba(0,152,253,0.24)",
            }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#0098FD] animate-pulse" />
            Live System Blueprint
          </span>
          <h2
            className="font-semibold tracking-tight text-[var(--text-primary)]"
            style={{ fontSize: "clamp(2rem, 3.6vw, 3.1rem)" }}
          >
            Let{" "}
            <span className="font-editorial text-[1.12em]" style={{ color: "var(--accent-blue-text)" }}>Automation</span>{" "}
            Handle the Busywork
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
            Click any stage below to see how VA Force turns raw inquiries into booked, tracked revenue—running 24/7 without manual follow-up.
          </p>
        </div>

        {/* Main interactive workflow card */}
        <div
          className="relative overflow-hidden rounded-3xl p-6 sm:p-10"
          style={{
            background: "var(--surface-glass)",
            border: "var(--tactile-border)",
            boxShadow: "var(--tactile-shadow-lg)",
          }}
        >
          {/* Pipeline nodes */}
          <div className="relative grid grid-cols-1 gap-4 md:grid-cols-4 md:gap-5">
            {STEPS.map((step, i) => {
              const isActive = i === activeIdx;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setActiveIdx(i)}
                  className="group relative flex flex-col items-start rounded-2xl p-5 text-left transition-all duration-300 cursor-pointer hover:-translate-y-0.5"
                  style={{
                    background: isActive ? `${step.color}1C` : "var(--card-bg-inner)",
                    border: isActive
                      ? `1.5px solid ${step.color}`
                      : "1.5px solid var(--border-glass)",
                    boxShadow: isActive ? `0 8px 24px -8px ${step.color}45` : "none",
                  }}
                >
                  {/* Animated flow connector to next node (desktop) */}
                  {i < STEPS.length - 1 && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none hidden md:flex items-center absolute -right-5 top-1/2 -translate-y-1/2 w-5 h-4 z-10"
                    >
                      <div className="relative h-[2px] w-full overflow-hidden rounded-full bg-[var(--border-glass)]">
                        <motion.div
                          className="absolute top-0 h-full w-2.5 rounded-full"
                          style={{ background: step.color }}
                          animate={{ x: ["-100%", "220%"] }}
                          transition={{
                            duration: 1.4,
                            repeat: Infinity,
                            ease: "linear",
                            delay: i * 0.25,
                          }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="mb-3 flex w-full items-center justify-between">
                    <span
                      className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-xs font-black"
                      style={{
                        background: `${step.color}20`,
                        color: step.color === "#FEC503" ? "#B45309" : step.color,
                        border: `1px solid ${step.color}40`,
                      }}
                    >
                      {step.step}
                    </span>
                    <span
                      className="h-2 w-2 rounded-full transition-opacity"
                      style={{
                        background: step.color,
                        opacity: isActive ? 1 : 0.25,
                        boxShadow: isActive ? `0 0 10px ${step.color}` : "none",
                      }}
                    />
                  </div>

                  <p className="text-base font-bold text-[var(--text-primary)]">
                    {step.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--text-subtle)]">
                    {step.subtitle}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Active stage detail panel */}
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28 }}
              className="mt-6 flex flex-col justify-between gap-6 rounded-2xl p-6 sm:flex-row sm:items-center"
              style={{
                background: "var(--card-bg-inner)",
                border: "1.5px solid var(--border-glass)",
              }}
            >
              <div className="max-w-2xl">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider"
                    style={{
                      background: `${active.color}22`,
                      color: active.color === "#FEC503" ? "#B45309" : active.color,
                    }}
                  >
                    Stage {active.step}
                  </span>
                  {active.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-muted)]"
                      style={{
                        background: "var(--surface-glass)",
                        border: "1px solid var(--border-glass)",
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                  {active.summary}
                </p>
              </div>

              <div
                className="shrink-0 rounded-2xl px-6 py-4 text-center"
                style={{
                  background: "var(--surface-glass)",
                  border: `1px solid ${active.color}45`,
                  boxShadow: `0 12px 28px -12px ${active.color}35`,
                }}
              >
                <div className="text-2xl font-black text-[var(--text-primary)]">
                  {active.metric}
                </div>
                <div className="mt-0.5 text-[11px] font-bold uppercase tracking-wider text-[var(--text-subtle)]">
                  {active.metricLabel}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
