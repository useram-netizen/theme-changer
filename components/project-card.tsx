"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export interface ProjectStat {
  icon: "users" | "eye" | "trending";
  value: string;
  label: string;
}

export interface ProjectCardProps {
  tags: string[];
  image: string;
  eyebrow: string;
  title: string;
  description: string;
  duration: string;
  stats: [ProjectStat, ProjectStat, ProjectStat];
  quote: string;
  /** When true, renders image on the left and content on the right (md+ screens).
   * Use this for a card that ends up alone in its row and spans full width. */
  horizontal?: boolean;
}

const icons = {
  users: (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 stroke-[#0098FD] mb-2">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  eye: (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 stroke-[#0098FD] mb-2">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  trending: (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 stroke-[#0098FD] mb-2">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  ),
};

export default function ProjectCard({
  tags,
  image,
  eyebrow,
  title,
  description,
  duration,
  stats,
  quote,
  horizontal = false,
}: ProjectCardProps) {
  const [mediaHovered, setMediaHovered] = useState(false);
  const [cardHovered, setCardHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const media = mediaRef.current;
    if (!media) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        media,
        {
          clipPath: "inset(14% 0% 0% 0% round 14px)",
          scale: 1.1,
        },
        {
          clipPath: "inset(0% 0% 0% 0% round 14px)",
          scale: 1,
          duration: 0.95,
          ease: "power3.out",
          scrollTrigger: {
            trigger: media,
            start: "top 88%",
            once: true,
          },
        },
      );
    }, media);

    return () => ctx.revert();
  }, []);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    gsap.to(el, {
      rotateY: x * 6,
      rotateX: -y * 6,
      transformPerspective: 1000,
      duration: 0.35,
      ease: "power2.out",
      overwrite: "auto",
    });
  }

  function handleMouseLeave() {
    setCardHovered(false);
    const el = cardRef.current;
    if (!el) return;
    gsap.to(el, {
      rotateY: 0,
      rotateX: 0,
      duration: 0.45,
      ease: "power3.out",
      overwrite: "auto",
    });
  }

  return (
    <div
      ref={cardRef}
      className="w-full rounded-[20px] overflow-hidden cursor-pointer transition-shadow duration-300"
      style={{
        background: "var(--card-bg)",
        border: cardHovered ? "1.5px solid #FEC503" : "1.5px solid var(--card-border)",
        boxShadow: cardHovered
          ? "0 0 0 1px rgba(254,197,3,0.45), 0 20px 40px -20px rgba(254,197,3,0.45)"
          : "var(--tactile-shadow-lg)",
        transformStyle: "preserve-3d",
      }}
      onMouseEnter={() => setCardHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Tags */}
      <div className="flex gap-2.5 px-[22px] pt-[18px] flex-wrap">
        {tags.map((t, idx) => {
          const accents = ["rgba(0,152,253,0.14)", "rgba(254,197,3,0.22)", "rgba(0,208,1,0.14)"];
          return (
          <span
            key={t}
            className="text-[11px] font-bold tracking-[0.04em] text-[var(--alt-text-primary)] px-[14px] py-[7px] rounded-full"
            style={{ background: accents[idx % accents.length], border: "1px solid var(--card-tag-border)" }}
          >
            {t}
          </span>
          );
        })}
      </div>

      {/* Media + Body wrapper — becomes a row on md+ when horizontal */}
      <div className={horizontal ? "md:flex md:items-stretch md:gap-6" : ""}>
        {/* Media */}
        <div
          ref={mediaRef}
          className={
            horizontal
              ? "relative mx-[22px] mt-4 rounded-[14px] overflow-hidden md:mt-[18px] md:mb-[18px] md:w-[42%] md:flex-shrink-0"
              : "relative mx-[22px] mt-4 rounded-[14px] overflow-hidden"
          }
          style={{ aspectRatio: "16/9", background: "var(--card-media-bg)" }}
          onMouseEnter={() => setMediaHovered(true)}
          onMouseLeave={() => setMediaHovered(false)}
        >
          {/* photo zooms subtly on media hover while filling the box */}
          <div
            className="absolute inset-0 transition-transform duration-300 ease-out will-change-transform"
            style={{ transform: mediaHovered ? "scale(1.04)" : "scale(1)" }}
          >
            <img src={image} alt={title} className="w-full h-full object-cover object-center block" />
          </div>
        </div>

        {/* Body */}
        <div
          className={
            horizontal
              ? "px-[26px] pt-[22px] pb-[26px] md:flex-1 md:min-w-0"
              : "px-[26px] pt-[22px] pb-[26px]"
          }
        >
          <div className="flex justify-between items-start">
            <p
              className="text-[12px] font-extrabold tracking-[0.06em] mb-1.5"
              style={{ color: "#0098FD" }}
            >
              {eyebrow}
            </p>
            <span className="text-[13px] text-[var(--card-desc)] whitespace-nowrap">{duration}</span>
          </div>

          <h3 className="text-[26px] font-extrabold tracking-[0.01em] text-[var(--alt-text-primary)] mb-3">{title}</h3>
          <p
            className={
              horizontal
                ? "text-[14.5px] leading-[1.55] text-[var(--card-desc)] mb-[22px] max-w-[520px] md:max-w-none"
                : "text-[14.5px] leading-[1.55] text-[var(--card-desc)] mb-[22px] max-w-[520px]"
            }
          >
            {description}
          </p>

          {/* Stats */}
          <div
            className="grid grid-cols-3 gap-2 rounded-[14px] px-2.5 py-[22px] mb-[22px]"
            style={{ background: "var(--card-bg-inner)", border: "1px solid var(--card-border)" }}
          >
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col items-center text-center px-1.5">
                {icons[s.icon]}
                <div className="text-[19px] font-extrabold text-[var(--alt-text-primary)] mb-1">{s.value}</div>
                <div className="text-[10.5px] font-bold tracking-[0.04em] text-[var(--card-desc)]">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Quote */}
          <p
            className="text-[14px] italic leading-[1.6] text-[var(--card-quote)] pl-4"
            style={{ borderLeft: "3px solid #FEC503" }}
          >
            {quote}
          </p>
        </div>
      </div>
    </div>
  );
}
