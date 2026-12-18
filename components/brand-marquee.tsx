"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const ITEMS = [
  { label: "GoHighLevel", dot: "#FEC503" },
  { label: "AI Voice Agents", dot: "#0098FD" },
  { label: "Workflow Automation", dot: "#00D001" },
  { label: "CRM Pipelines", dot: "#FEC503" },
  { label: "Custom Integrations", dot: "#0098FD" },
  { label: "24/7 Lead Response", dot: "#00D001" },
];

export default function BrandMarquee() {
  const [isLight, setIsLight] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sync = () => setIsLight(document.documentElement.getAttribute("data-theme") === "light");
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    const container = containerRef.current;
    if (!track || !container) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let progress = 0;
    let boost = 0;
    let pace = 1;
    let direction = 1;

    const st = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        const v = self.getVelocity();
        if (Math.abs(v) > 25) direction = v < 0 ? -1 : 1;
        boost = gsap.utils.clamp(-3, 3, v / 450);
      },
    });

    const tick = (_: number, deltaMs: number) => {
      const ratio = gsap.ticker.deltaRatio();
      boost *= Math.pow(0.92, ratio);
      const speed = (1.6 + Math.abs(boost) * 2.2) * pace * direction;
      progress = (progress - speed * (deltaMs / 1000)) % 33.3333;
      if (progress > 0) progress -= 33.3333;
      track.style.transform = `translate3d(${progress}%, 0, 0)`;
    };

    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) gsap.ticker.add(tick);
      else gsap.ticker.remove(tick);
    });
    io.observe(container);

    const onEnter = () => {
      pace = 0.25;
    };
    const onLeave = () => {
      pace = 1;
    };
    container.addEventListener("pointerenter", onEnter);
    container.addEventListener("pointerleave", onLeave);

    return () => {
      io.disconnect();
      st.kill();
      gsap.ticker.remove(tick);
      container.removeEventListener("pointerenter", onEnter);
      container.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const repeated = [...ITEMS, ...ITEMS, ...ITEMS];

  return (
    <div
      ref={containerRef}
      aria-label="Capabilities Ticker"
      className="relative w-full overflow-hidden py-3 select-none"
      style={{
        fontFamily: "var(--font-outfit)",
        background: isLight
          ? "rgba(255, 253, 249, 0.55)"
          : "rgba(255, 255, 255, 0.03)",
        backdropFilter: "blur(12px)",
        borderTop: "1px solid var(--section-divider)",
        borderBottom: "1px solid var(--section-divider)",
        WebkitMaskImage:
          "linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent)",
        maskImage:
          "linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent)",
      }}
    >
      <div
        ref={trackRef}
        className="flex w-max items-center gap-8 whitespace-nowrap will-change-transform"
      >
        {repeated.map((item, i) => (
          <div key={i} className="flex items-center gap-8">
            <span
              className="inline-flex items-center gap-2.5 text-[11px] sm:text-xs font-medium uppercase tracking-[0.18em]"
              style={{ color: "var(--text-muted)" }}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{
                  backgroundColor: item.dot,
                  boxShadow: `0 0 8px ${item.dot}`,
                }}
              />
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
