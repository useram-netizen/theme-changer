"use client";

import { motion, useScroll, useSpring } from "motion/react";

export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-[60] h-[2.5px] origin-left pointer-events-none"
      style={{
        scaleX,
        background: "linear-gradient(90deg, #0098FD 0%, #FEC503 50%, #00D001 100%)",
      }}
    />
  );
}
