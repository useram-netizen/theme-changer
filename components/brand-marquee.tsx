"use client";

import { motion, useReducedMotion } from "motion/react";

const ITEMS = [
  { label: "GOHIGHLEVEL", dot: "#FEC503" },
  { label: "AI VOICE AGENTS", dot: "#0098FD" },
  { label: "WORKFLOW AUTOMATION", dot: "#00D001" },
  { label: "CRM PIPELINES", dot: "#FEC503" },
  { label: "CUSTOM INTEGRATIONS", dot: "#0098FD" },
  { label: "24/7 LEAD RESPONSE", dot: "#00D001" },
];

export default function BrandMarquee() {
  const reduce = useReducedMotion();
  const track = [...ITEMS, ...ITEMS, ...ITEMS];

  return (
    <div
      className="relative overflow-hidden py-3.5 select-none"
      style={{
        background: "#18181b",
        borderTop: "1.5px solid var(--section-divider)",
        borderBottom: "1.5px solid var(--section-divider)",
      }}
    >
      <motion.div
        className="flex w-max items-center gap-8 whitespace-nowrap"
        animate={reduce ? undefined : { x: ["0%", "-33.333%"] }}
        transition={
          reduce
            ? undefined
            : { duration: 22, repeat: Infinity, ease: "linear" }
        }
      >
        {track.map((item, i) => (
          <div key={i} className="flex items-center gap-8">
            <span className="flex items-center gap-2.5 text-xs font-extrabold tracking-[0.16em] text-white sm:text-sm">
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: item.dot, boxShadow: `0 0 10px ${item.dot}` }}
              />
              {item.label}
            </span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
