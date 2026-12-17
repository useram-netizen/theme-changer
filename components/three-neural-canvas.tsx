"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function ThreeNeuralCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      100,
    );
    camera.position.z = 18;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    // Subtle, clean floating brand-colored dots (no lines, no wireframe)
    const brandColors = [0x0098fd, 0xfec503, 0x00d001];
    const count = 24;

    interface Particle {
      mesh: THREE.Mesh;
      baseX: number;
      baseY: number;
      phase: number;
      speed: number;
    }

    const particles: Particle[] = [];
    const geo = new THREE.SphereGeometry(0.11, 16, 16);

    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: brandColors[i % brandColors.length],
        transparent: true,
        opacity: 0.45,
      });
      const mesh = new THREE.Mesh(geo, mat);
      const x = (Math.random() - 0.5) * 26;
      const y = (Math.random() - 0.5) * 14;
      const z = (Math.random() - 0.5) * 6;
      mesh.position.set(x, y, z);
      mesh.scale.setScalar(0.6 + Math.random() * 0.8);

      group.add(mesh);
      particles.push({
        mesh,
        baseX: x,
        baseY: y,
        phase: Math.random() * Math.PI * 2,
        speed: 0.3 + Math.random() * 0.4,
      });
    }

    const syncTheme = () => {
      const isLight = document.documentElement.getAttribute("data-theme") === "light";
      particles.forEach((p) => {
        (p.mesh.material as THREE.MeshBasicMaterial).opacity = isLight ? 0.38 : 0.5;
      });
    };
    syncTheme();

    const themeObs = new MutationObserver(syncTheme);
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    let targetX = 0;
    let targetY = 0;
    const onPointerMove = (e: PointerEvent) => {
      targetX = ((e.clientX / window.innerWidth) * 2 - 1) * 0.08;
      targetY = (-(e.clientY / window.innerHeight) * 2 + 1) * 0.06;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const resizeObs = new ResizeObserver(() => {
      if (!container) return;
      camera.aspect = container.clientWidth / Math.max(container.clientHeight, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    });
    resizeObs.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const t = clock.getElapsedTime();
      if (!prefersReducedMotion) {
        group.rotation.y += (targetX - group.rotation.y) * 0.03;
        group.rotation.x += (targetY - group.rotation.x) * 0.03;

        for (const p of particles) {
          p.mesh.position.y = p.baseY + Math.sin(t * p.speed + p.phase) * 0.35;
          p.mesh.position.x = p.baseX + Math.cos(t * p.speed * 0.6 + p.phase) * 0.22;
        }
      }
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      themeObs.disconnect();
      resizeObs.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      geo.dispose();
      particles.forEach((p) => (p.mesh.material as THREE.Material).dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ zIndex: 0 }}
    />
  );
}
