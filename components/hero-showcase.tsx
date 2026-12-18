"use client";

import { motion, AnimatePresence } from "motion/react";

interface ActiveService {
  label: string;
  icon: string;
  glow: string;
  lightText: string;
  desc: string;
}

function LivePreview({ label, glow, isLight }: { label: string; glow: string; isLight: boolean }) {
  const accentText = isLight && glow === "#FEC503" ? "#B45309" : glow;

  if (label === "Conversational AI") {
    return (
      <div className="space-y-2.5">
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35 }}
          className="ml-auto max-w-[82%] rounded-2xl rounded-tr-sm px-3.5 py-2 text-xs text-[var(--text-primary)]"
          style={{ background: "var(--surface-glass-hover)", border: "1px solid var(--border-glass)" }}
        >
          Hi, do you have any openings tomorrow afternoon?
        </motion.div>
        <motion.div
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35, delay: 0.18 }}
          className="mr-auto max-w-[86%] rounded-2xl rounded-tl-sm px-3.5 py-2 text-xs font-medium"
          style={{
            background: `${glow}18`,
            border: `1px solid ${glow}45`,
            color: "var(--text-primary)",
          }}
        >
          <span className="font-bold" style={{ color: accentText }}>VA Force AI:</span>{" "}
          Yes! 2:30 PM is open—I&apos;ve reserved it and sent your calendar invite.
        </motion.div>
      </div>
    );
  }

  if (label === "GoHighLevel") {
    const stages = [
      { name: "New Lead", count: "14", pct: "100%" },
      { name: "AI Qualified", count: "11", pct: "78%" },
      { name: "Booked Call", count: "8", pct: "57%" },
    ];
    return (
      <div className="space-y-2.5">
        {stages.map((s, i) => (
          <div key={s.name} className="space-y-1">
            <div className="flex justify-between text-[11px] font-medium">
              <span className="text-[var(--text-secondary)]">{s.name}</span>
              <span className="font-bold tabular-nums" style={{ color: accentText }}>{s.count}</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: s.pct }}
                transition={{ duration: 0.65, delay: i * 0.1, ease: "easeOut" }}
                className="h-full rounded-full"
                style={{ background: glow }}
              />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (label === "Automations") {
    const nodes = ["Form Submitted", "AI Lead Scoring", "CRM + SMS Triggered"];
    return (
      <div className="flex flex-col gap-2">
        {nodes.map((n, i) => (
          <motion.div
            key={n}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.1 }}
            className="flex items-center justify-between rounded-xl px-3 py-2 text-xs"
            style={{ background: "var(--card-bg-inner)", border: "1px solid var(--border-glass)" }}
          >
            <span className="flex items-center gap-2 font-medium text-[var(--text-primary)]">
              <span className="h-2 w-2 rounded-full" style={{ background: glow }} />
              {n}
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: accentText }}>
              Done
            </span>
          </motion.div>
        ))}
      </div>
    );
  }

  if (label === "Integrations") {
    const apps = [
      { name: "GoHighLevel", status: "Synced" },
      { name: "Stripe Payments", status: "Live" },
      { name: "Google Calendar", status: "Connected" },
    ];
    return (
      <div className="grid grid-cols-1 gap-2">
        {apps.map((app, i) => (
          <motion.div
            key={app.name}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: i * 0.08 }}
            className="flex items-center justify-between rounded-xl px-3 py-2 text-xs"
            style={{ background: "var(--card-bg-inner)", border: "1px solid var(--border-glass)" }}
          >
            <span className="font-medium text-[var(--text-primary)]">{app.name}</span>
            <span
              className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
              style={{ background: `${glow}1E`, color: accentText }}
            >
              {app.status}
            </span>
          </motion.div>
        ))}
      </div>
    );
  }

  if (label === "AI Agents") {
    const tasks = [
      "Analyzed inbound inquiry · 0.4s",
      "Qualified budget & timeline",
      "Dispatched personalized reply",
    ];
    return (
      <div className="space-y-2">
        {tasks.map((task, i) => (
          <motion.div
            key={task}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.1 }}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-[var(--text-secondary)]"
            style={{ background: "var(--card-bg-inner)", border: "1px solid var(--border-glass)" }}
          >
            <span className="h-1.5 w-1.5 shrink-0 rounded-full animate-pulse" style={{ background: glow }} />
            <span className="truncate">{task}</span>
          </motion.div>
        ))}
      </div>
    );
  }

  // CMS
  return (
    <div className="grid grid-cols-2 gap-2.5">
      <div className="rounded-xl p-3" style={{ background: "var(--card-bg-inner)", border: "1px solid var(--border-glass)" }}>
        <p className="text-[10px] uppercase tracking-wider text-[var(--text-subtle)]">Performance</p>
        <p className="mt-1 text-2xl font-bold" style={{ color: accentText }}>99</p>
      </div>
      <div className="rounded-xl p-3" style={{ background: "var(--card-bg-inner)", border: "1px solid var(--border-glass)" }}>
        <p className="text-[10px] uppercase tracking-wider text-[var(--text-subtle)]">Deploy Status</p>
        <p className="mt-1 text-sm font-bold text-[var(--text-primary)]">Live CDN</p>
      </div>
    </div>
  );
}

export default function HeroShowcase({
  active,
  isLight,
}: {
  active: ActiveService;
  isLight: boolean;
}) {
  const accentText = isLight && active.glow === "#FEC503" ? "#B45309" : active.glow;

  return (
    <div className="relative flex h-full w-full items-center justify-center">
      {/* Warm ambient glow blended seamlessly into #FFF8E9 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-72 w-72 rounded-full blur-3xl transition-colors duration-700"
        style={{
          background: active.glow,
          opacity: isLight ? 0.18 : 0.22,
        }}
      />

      <motion.div
        whileHover={{ y: -4 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="relative w-full max-w-[440px] overflow-hidden rounded-3xl p-6 backdrop-blur-2xl"
        style={{
          background: isLight
            ? "linear-gradient(145deg, rgba(255,253,249,0.88) 0%, rgba(255,248,233,0.68) 100%)"
            : "linear-gradient(145deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.03) 100%)",
          border: isLight
            ? "1px solid rgba(255,255,255,0.95)"
            : "1px solid rgba(255,255,255,0.16)",
          boxShadow: isLight
            ? "0 24px 56px -20px rgba(28,25,23,0.14), inset 0 1.5px 0 rgba(255,255,255,0.95)"
            : "0 24px 56px -20px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.18)",
        }}
      >
        {/* Top subtle gloss sweep */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-px"
          style={{
            background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.9), transparent)",
          }}
        />

        <AnimatePresence mode="wait">
          <motion.div
            key={active.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28 }}
          >
            {/* Card header */}
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-xl"
                  style={{
                    background: isLight ? "#FFF8E9" : "rgba(255,255,255,0.07)",
                    border: "1px solid var(--border-glass)",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={active.icon}
                    alt={active.label}
                    className="h-7 w-7 object-contain"
                  />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[var(--text-primary)] leading-tight">
                    {active.label}
                  </h3>
                  <p className="text-xs text-[var(--text-subtle)]">{active.desc}</p>
                </div>
              </div>

              <span
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider"
                style={{
                  background: `${active.glow}1E`,
                  color: accentText,
                }}
              >
                <span className="h-1.5 w-1.5 rounded-full animate-pulse" style={{ background: active.glow }} />
                Live
              </span>
            </div>

            {/* Live animated service workflow preview */}
            <LivePreview label={active.label} glow={active.glow} isLight={isLight} />
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
