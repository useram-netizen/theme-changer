"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import ThemeToggle from "./theme-toggle";
import Magnetic from "./magnetic";

const LOGO_SRC =
  "https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/XgKDe6KOSdIG9IWlQxy3/media/694591cc8cae8f7688f413a5.png";

const links = [
  { id: "home", label: "Home" },
  { id: "work", label: "Work" },
  { id: "testimonials", label: "Testimonials" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    // Hysteresis band instead of one threshold — avoids the border flickering
    // on/off when normal scroll jitter hovers right around a single pixel value.
    const onScroll = () => {
      setScrolled((prev) => {
        if (window.scrollY > 40) return true;
        if (window.scrollY < 10) return false;
        return prev;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (e: React.MouseEvent, id: string) => {
    setOpen(false);
    if (pathname === "/") {
      e.preventDefault();
      if (id === "home") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50">
      {/* Mobile: single full-width bar */}
      <div
        className="sm:hidden backdrop-blur-[20px]"
        style={{
          borderBottom: "1px solid var(--border-glass)",
          background: "var(--surface-glass)",
          boxShadow: "var(--shadow-glass)",
        }}
      >
        <div className="flex items-center justify-between px-5 py-2.5">
          <Link href="/" className="shrink-0 flex items-center">
            <img src={LOGO_SRC} alt="VA Force" className="h-11 w-auto" />
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              onClick={() => setOpen((v) => !v)}
              className="flex h-8 w-8 flex-col items-center justify-center gap-1.5"
              aria-label="Toggle menu"
            >
              <span className={`block h-0.5 w-5 transition-all duration-300 ${open ? "translate-y-2 rotate-45" : ""}`} style={{ background: "var(--text-primary)" }} />
              <span className={`block h-0.5 w-5 transition-all duration-300 ${open ? "opacity-0" : ""}`} style={{ background: "var(--text-primary)" }} />
              <span className={`block h-0.5 w-5 transition-all duration-300 ${open ? "-translate-y-2 -rotate-45" : ""}`} style={{ background: "var(--text-primary)" }} />
            </button>
          </div>
        </div>

        {open && (
          <div className="flex flex-col gap-1 px-4 pb-4 pt-3" style={{ borderTop: "1px solid var(--border-glass)" }}>
            {links.map((link) => (
              <a
                key={link.id}
                href={link.id === "home" ? "/" : `/#${link.id}`}
                onClick={(e) => scrollTo(e, link.id)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-[var(--surface-glass-strong)]"
                style={{ color: "var(--text-secondary)" }}
              >
                {link.label}
              </a>
            ))}
            <a
              href="/work"
              onClick={() => setOpen(false)}
              className="mt-2 rounded-full px-5 py-2.5 text-center text-sm font-semibold"
              style={{ background: "var(--btn-primary-bg)", color: "var(--btn-primary-fg)" }}
            >
              Explore Work
            </a>
          </div>
        )}
      </div>

      {/* Desktop: logo far left, glossy pill (links only) centered, CTA far right — all independent */}
      <div
        className={`relative hidden sm:flex items-center justify-between px-8 py-3 lg:px-12 transition-all duration-300 ${
          scrolled ? "backdrop-blur-[20px]" : ""
        }`}
        style={
          scrolled
            ? {
                background: "var(--surface-glass-md)",
                borderBottom: "1px solid var(--border-glass)",
                boxShadow: "var(--shadow-glass)",
              }
            : undefined
        }
      >
        <Link href="/" className="shrink-0 flex items-center">
          <img src={LOGO_SRC} alt="VA Force" className="h-16 w-auto" />
        </Link>

        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full backdrop-blur-[20px] px-5 py-2.5 sm:px-6"
          style={{
            border: "1px solid var(--nav-pill-border)",
            background: "var(--surface-pill-nav)",
            boxShadow: "0 4px 16px rgba(0,0,0,0.25)",
          }}
        >
          <div
            className="pointer-events-none absolute inset-x-6 top-0 h-px"
            style={{ background: "linear-gradient(to right, transparent, var(--shimmer-line), transparent)" }}
          />
          <ul className="flex items-center gap-1">
            {links.map((link) => (
              <li key={link.id}>
                <a
                  href={link.id === "home" ? "/" : `/#${link.id}`}
                  onClick={(e) => scrollTo(e, link.id)}
                  className="rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-[var(--nav-pill-hover-bg)] cursor-pointer"
                  style={{ color: "var(--nav-pill-text)" }}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <ThemeToggle />
          <Magnetic strength={0.2}>
            <a
              href="/work"
              className="inline-block shrink-0 rounded-full px-5 py-2 text-sm font-semibold transition-all hover:opacity-90 active:scale-95 cursor-pointer"
              style={{
                background: "var(--btn-primary-bg)",
                color: "var(--btn-primary-fg)",
                border: "1.5px solid var(--btn-primary-border)",
                boxShadow: "var(--btn-primary-shadow)",
              }}
            >
              Explore Work
            </a>
          </Magnetic>
        </div>
      </div>
    </nav>
  );
}
