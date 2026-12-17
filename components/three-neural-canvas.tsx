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
      50,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      100,
    );
    camera.position.z = 20;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Central 3D Wireframe AI Core (positioned subtly behind the right/center-right)
    const coreGroup = new THREE.Group();
    coreGroup.position.set(4.5, 0.2, -2);
    rootGroup.add(coreGroup);

    const outerGeo = new THREE.IcosahedronGeometry(4.2, 1);
    const outerWire = new THREE.WireframeGeometry(outerGeo);
    const outerMat = new THREE.LineBasicMaterial({
      color: 0x0098fd,
      transparent: true,
      opacity: 0.22,
    });
    const outerMesh = new THREE.LineSegments(outerWire, outerMat);
    coreGroup.add(outerMesh);

    const innerGeo = new THREE.OctahedronGeometry(2.4, 0);
    const innerWire = new THREE.WireframeGeometry(innerGeo);
    const innerMat = new THREE.LineBasicMaterial({
      color: 0xfec503,
      transparent: true,
      opacity: 0.35,
    });
    const innerMesh = new THREE.LineSegments(innerWire, innerMat);
    coreGroup.add(innerMesh);

    const ringGeo1 = new THREE.TorusGeometry(5.6, 0.035, 12, 96);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: 0x00d001,
      transparent: true,
      opacity: 0.24,
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.x = Math.PI * 0.36;
    ring1.rotation.y = Math.PI * 0.14;
    coreGroup.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(6.8, 0.025, 12, 96);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: 0x0098fd,
      transparent: true,
      opacity: 0.16,
    });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.x = -Math.PI * 0.28;
    ring2.rotation.y = Math.PI * 0.32;
    coreGroup.add(ring2);

    // 2. Floating Brand Nodes + Neural Connections
    const brandColors = [0x0098fd, 0xfec503, 0x00d001];
    const nodeCount = 44;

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
        opacity: 0.85,
      });
      const mesh = new THREE.Mesh(sphereGeo, mat);

      const x = (Math.random() - 0.45) * 28;
      const y = (Math.random() - 0.5) * 15;
      const z = (Math.random() - 0.5) * 9;
      mesh.position.set(x, y, z);

      const scale = 0.7 + Math.random() * 0.9;
      mesh.scale.setScalar(scale);

      rootGroup.add(mesh);
      nodes.push({
        mesh,
        basePos: new THREE.Vector3(x, y, z),
        phase: Math.random() * Math.PI * 2,
        speed: 0.45 + Math.random() * 0.65,
      });
    }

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
    rootGroup.add(lines);

    const syncTheme = () => {
      const isLight = document.documentElement.getAttribute("data-theme") === "light";
      lineMat.color.setHex(isLight ? 0x18181b : 0x0098fd);
      lineMat.opacity = isLight ? 0.11 : 0.2;
      outerMat.opacity = isLight ? 0.2 : 0.24;
      innerMat.color.setHex(isLight ? 0xd97706 : 0xfec503);
      innerMat.opacity = isLight ? 0.34 : 0.38;
      ringMat1.opacity = isLight ? 0.22 : 0.26;
      ringMat2.opacity = isLight ? 0.16 : 0.18;
      nodes.forEach((n) => {
        (n.mesh.material as THREE.MeshBasicMaterial).opacity = isLight ? 0.78 : 0.88;
      });
    };
    syncTheme();

    const themeObs = new MutationObserver(syncTheme);
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    let targetX = 0;
    let targetY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      targetX = nx * 0.22;
      targetY = ny * 0.14;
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
        rootGroup.rotation.y += (targetX - rootGroup.rotation.y) * 0.035;
        rootGroup.rotation.x += (targetY - rootGroup.rotation.x) * 0.035;

        outerMesh.rotation.y = t * 0.14;
        outerMesh.rotation.x = Math.sin(t * 0.2) * 0.2;
        innerMesh.rotation.y = -t * 0.28;
        innerMesh.rotation.z = t * 0.18;
        ring1.rotation.z = t * 0.15;
        ring2.rotation.z = -t * 0.1;

        const pulse = 1 + Math.sin(t * 1.4) * 0.035;
        coreGroup.scale.setScalar(pulse);

        for (const n of nodes) {
          n.mesh.position.y = n.basePos.y + Math.sin(t * n.speed + n.phase) * 0.3;
          n.mesh.position.x = n.basePos.x + Math.cos(t * n.speed * 0.7 + n.phase) * 0.2;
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
      outerGeo.dispose();
      outerWire.dispose();
      outerMat.dispose();
      innerGeo.dispose();
      innerWire.dispose();
      innerMat.dispose();
      ringGeo1.dispose();
      ringMat1.dispose();
      ringGeo2.dispose();
      ringMat2.dispose();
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
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ zIndex: 0 }}
    />
  );
}
