"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

const Spline = dynamic(() => import("@splinetool/react-spline"), {
  ssr: false,
});

export default function SplineHeroScene({
  sceneUrl,
  className = "",
}: {
  sceneUrl: string;
  className?: string;
}) {
  const [loaded, setLoaded] = useState(false);

  if (!sceneUrl) return null;

  return (
    <div className={`relative h-full w-full ${className}`}>
      {!loaded && (
        <div
          className="absolute inset-0 animate-pulse rounded-3xl"
          style={{ background: "var(--surface-glass)" }}
        />
      )}
      <Spline
        scene={sceneUrl}
        onLoad={() => setLoaded(true)}
        className="h-full w-full"
      />
    </div>
  );
}
