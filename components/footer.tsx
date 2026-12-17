"use client";

const LOGO_SRC =
  "https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/XgKDe6KOSdIG9IWlQxy3/media/694591cc8cae8f7688f413a5.png";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative bg-[var(--page-bg)] px-8 pb-10 pt-16" style={{ borderTop: "1px solid var(--border-subtle)" }}>
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2">
          {/* Brand */}
          <div>
            <img src={LOGO_SRC} alt="VA Force" className="mb-3 h-9 w-auto" />
            <p className="max-w-[30ch] text-sm leading-relaxed text-[var(--text-subtle)]">
              Automation, software, and brand design for businesses that want to grow without the noise.
            </p>
          </div>

          {/* Nav */}
          <div>
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">Navigate</p>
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
                      if (el) { e.preventDefault(); el.scrollIntoView({ behavior: "smooth" }); }
                    }}
                    className="text-sm text-[var(--text-subtle)] transition-colors hover:text-[var(--text-primary)]"
                  >
                    {label}
                  </a>
                </li>
              ))}
              <li>
                <a href="/work" className="text-sm text-[var(--text-subtle)] transition-colors hover:text-[var(--text-primary)]">
                  All Projects
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 sm:flex-row" style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: "2rem" }}>
          <p className="text-xs text-[var(--text-faint)]">
            &copy; {year} VA Force. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
