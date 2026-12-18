"use client";

const LOGO_SRC =
  "https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/XgKDe6KOSdIG9IWlQxy3/media/694591cc8cae8f7688f413a5.png";

const CAPABILITIES = [
  "GoHighLevel CRM",
  "AI Voice & Chat Agents",
  "Workflow Automations",
  "Custom Integrations",
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      className="relative bg-[var(--page-bg)] px-8 pb-10 pt-16"
      style={{
        borderTop: "1px solid var(--section-divider)",
        fontFamily: "var(--font-outfit)",
      }}
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
          {/* Brand */}
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={LOGO_SRC} alt="VA Force" className="mb-4 h-9 w-auto" />
            <p className="max-w-[34ch] text-sm leading-relaxed text-[var(--text-subtle)]">
              Automation, AI agents, and CRM systems for businesses that want to scale without the noise.
            </p>
          </div>

          {/* Navigate */}
          <div>
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
              Navigate
            </p>
            <ul className="space-y-2.5">
              {[
                { label: "Home", id: "home" },
                { label: "Work", id: "work" },
                { label: "Testimonials", id: "testimonials" },
              ].map(({ label, id }) => (
                <li key={id}>
                  <a
                    href={id === "home" ? "/" : `/#${id}`}
                    onClick={(e) => {
                      if (id === "home") {
                        e.preventDefault();
                        window.scrollTo({ top: 0, behavior: "smooth" });
                        return;
                      }
                      const el = document.getElementById(id);
                      if (el) {
                        e.preventDefault();
                        el.scrollIntoView({ behavior: "smooth" });
                      }
                    }}
                    className="text-sm text-[var(--text-subtle)] transition-colors hover:text-[var(--text-primary)]"
                  >
                    {label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="/work"
                  className="text-sm text-[var(--text-subtle)] transition-colors hover:text-[var(--text-primary)]"
                >
                  All Projects
                </a>
              </li>
            </ul>
          </div>

          {/* Capabilities */}
          <div>
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
              Capabilities
            </p>
            <ul className="space-y-2.5">
              {CAPABILITIES.map((cap) => (
                <li key={cap}>
                  <a
                    href="/work"
                    className="text-sm text-[var(--text-subtle)] transition-colors hover:text-[var(--text-primary)]"
                  >
                    {cap}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          className="mt-12 flex flex-col items-center justify-between gap-4 sm:flex-row pt-8"
          style={{ borderTop: "1px solid var(--section-divider)" }}
        >
          <p className="text-xs text-[var(--text-faint)]">
            &copy; {year} VA Force. All rights reserved.
          </p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
            style={{
              background: "var(--surface-glass-strong)",
              border: "1px solid var(--border-glass-strong)",
            }}
          >
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
