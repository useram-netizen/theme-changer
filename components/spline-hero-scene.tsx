"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

const Spline = dynamic(() => import("@splinetool/react-spline"), {
  ssr: false,
});

export default function SplineHeroScene({
  sceneUrl,
  className = "",
  blendMultiply = false,
}: {
  sceneUrl: string;
  className?: string;
  blendMultiply?: boolean;
}) {
  const [loaded, setLoaded] = useState(false);

  if (!sceneUrl) return null;

  const isSplineCode = sceneUrl.endsWith(".splinecode");

  return (
    <div className={`relative h-full w-full overflow-hidden ${className}`}>
      {!loaded && (
        <div
          className="absolute inset-0 animate-pulse rounded-3xl"
          style={{ background: "var(--surface-glass)" }}
        />
      )}
      {isSplineCode ? (
        <Spline
          scene={sceneUrl}
          onLoad={() => setLoaded(true)}
          className="h-full w-full"
        />
      ) : (
        <iframe
          src={sceneUrl}
          title="VA Force Interactive 3D Showcase"
          onLoad={() => setLoaded(true)}
          className="h-full w-full border-0"
          style={{
            mixBlendMode: blendMultiply ? "multiply" : "normal",
          }}
          allow="autoplay; fullscreen"
        />
      )}
    </div>
  );
}
