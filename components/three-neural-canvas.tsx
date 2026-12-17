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
      55,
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

    // Brand palette nodes: Sky Blue, Yellow, Green
    const brandColors = [0x0098fd, 0xfec503, 0x00d001];
    const nodeCount = 38;

    interface NodeData {
      mesh: THREE.Mesh;
      basePos: THREE.Vector3;
      phase: number;
      speed: number;
    }

    const nodes: NodeData[] = [];
    const sphereGeo = new THREE.SphereGeometry(0.16, 16, 16);

    for (let i = 0; i < nodeCount; i++) {
      const color = brandColors[i % brandColors.length];
      const mat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.78,
      });
      const mesh = new THREE.Mesh(sphereGeo, mat);

      // Spread mostly across the canvas, slightly biased right/open areas
      const x = (Math.random() - 0.45) * 26;
      const y = (Math.random() - 0.5) * 14;
      const z = (Math.random() - 0.5) * 8;
      mesh.position.set(x, y, z);

      const scale = 0.7 + Math.random() * 0.9;
      mesh.scale.setScalar(scale);

      group.add(mesh);
      nodes.push({
        mesh,
        basePos: new THREE.Vector3(x, y, z),
        phase: Math.random() * Math.PI * 2,
        speed: 0.4 + Math.random() * 0.6,
      });
    }

    // Connect nearby nodes with subtle lines
    const maxDist = 6.2;
    const linePositions: number[] = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        if (nodes[i].basePos.distanceTo(nodes[j].basePos) < maxDist) {
          linePositions.push(
            nodes[i].basePos.x, nodes[i].basePos.y, nodes[i].basePos.z,
            nodes[j].basePos.x, nodes[j].basePos.y, nodes[j].basePos.z,
          );
        }
      }
    }

    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(linePositions, 3));
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x0098fd,
      transparent: true,
      opacity: 0.18,
    });
    const lines = new THREE.LineSegments(lineGeo, lineMat);
    group.add(lines);

    // Sync line color subtly with current theme
    const syncTheme = () => {
      const isLight = document.documentElement.getAttribute("data-theme") === "light";
      lineMat.color.setHex(isLight ? 0x18181b : 0x0098fd);
      lineMat.opacity = isLight ? 0.12 : 0.22;
      nodes.forEach((n) => {
        (n.mesh.material as THREE.MeshBasicMaterial).opacity = isLight ? 0.72 : 0.85;
      });
    };
    syncTheme();

    const themeObs = new MutationObserver(syncTheme);
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    // Subtle mouse parallax
    let targetX = 0;
    let targetY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      targetX = nx * 0.18;
      targetY = ny * 0.12;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const resizeObs = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObs.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const t = clock.getElapsedTime();
      if (!prefersReducedMotion) {
        group.rotation.y += (targetX - group.rotation.y) * 0.03 + 0.0008;
        group.rotation.x += (targetY - group.rotation.x) * 0.03;

        for (const n of nodes) {
          n.mesh.position.y = n.basePos.y + Math.sin(t * n.speed + n.phase) * 0.28;
          n.mesh.position.x = n.basePos.x + Math.cos(t * n.speed * 0.7 + n.phase) * 0.18;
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
      sphereGeo.dispose();
      lineGeo.dispose();
      lineMat.dispose();
      nodes.forEach((n) => (n.mesh.material as THREE.Material).dispose());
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
      className="pointer-events-none absolute inset-0 overflow-hidden opacity-85"
      style={{ zIndex: 0 }}
    />
  );
}
