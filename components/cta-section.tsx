"use client";

import Script from "next/script";
import { motion, useReducedMotion } from "motion/react";

export default function CtaSection() {
  const reduce = useReducedMotion();

  return (
    <section id="contact" className="relative bg-[var(--page-bg)] studio-canvas px-8 py-14" style={{ fontFamily: "var(--font-outfit)", borderTop: "1px solid var(--section-divider)" }}>
      <div className="mx-auto max-w-7xl">
        <div
          className="relative overflow-hidden rounded-3xl px-6 py-10 sm:px-10 sm:py-12 lg:px-14"
          style={{
            background: "var(--cta-card-bg)",
            border: "1.5px solid var(--cta-card-border)",
            boxShadow: "var(--cta-card-shadow)",
          }}
        >
          {/* soft multi-brand ambient glow behind the heading */}
          <div
            className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[80%] -translate-x-1/2"
            style={{ background: "var(--cta-ambient-glow)" }}
          />

          <div className="relative flex flex-col items-center gap-10 text-center">
            <div className="max-w-2xl">
              <motion.p
                {...(reduce ? {} : { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } })}
                className="mb-4 inline-block rounded-full px-4 py-1 text-base font-bold"
                style={{ fontFamily: "var(--font-caveat)", background: "#FEC503", color: "#18181b", border: "1.5px solid #18181b" }}
              >
                Ready when you are
              </motion.p>

              <motion.h2
                {...(reduce ? {} : { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.7, delay: 0.08, ease: [0.16, 1, 0.3, 1] } })}
                className="mb-4 text-[var(--text-primary)] font-semibold leading-tight tracking-tight"
                style={{ fontSize: "clamp(2rem, 3.5vw, 3rem)" }}
              >
                Let&apos;s build something{" "}
                <span
                  className="inline-block break-words px-1.5 rounded"
                  style={{
                    color: "var(--accent-blue-text)",
                    background: "linear-gradient(transparent 66%, var(--marker-underline) 66%)",
                  }}
                >
                  remarkable.
                </span>
              </motion.h2>

              <motion.p
                {...(reduce ? {} : { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.6, delay: 0.16, ease: [0.16, 1, 0.3, 1] } })}
                className="mx-auto max-w-[46ch] text-base leading-relaxed text-[var(--text-muted)]"
              >
                From brand identity to full-stack automation - we turn your vision into a product that works and a brand people remember.
              </motion.p>
            </div>

            {/* Embedded form — full width below, no internal scroll: rendered at its natural height */}
            <motion.div
              {...(reduce ? {} : { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] } })}
              className="w-full rounded-2xl"
            >
              <iframe
                src="https://link.vaforce.us/widget/form/VDcZu7SZnztkvJBtP8TP"
                style={{ width: "100%", height: "717px", border: "none", borderRadius: "8px" }}
                id="inline-VDcZu7SZnztkvJBtP8TP"
                data-layout="{'id':'INLINE'}"
                data-trigger-type="alwaysShow"
                data-trigger-value=""
                data-activation-type="alwaysActivated"
                data-activation-value=""
                data-deactivation-type="neverDeactivate"
                data-deactivation-value=""
                data-form-name="Form 7"
                data-height="717"
                data-layout-iframe-id="inline-VDcZu7SZnztkvJBtP8TP"
                data-form-id="VDcZu7SZnztkvJBtP8TP"
                title="Form 7"
              />
            </motion.div>
          </div>
        </div>
      </div>
      <Script src="https://link.vaforce.us/js/form_embed.js" strategy="afterInteractive" />
    </section>
  );
}
