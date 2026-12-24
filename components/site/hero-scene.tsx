"use client";

import { useEffect, useRef, useState } from "react";

type GraphNode = { x: number; y: number; layer: number; label: string };
type GraphEdge = [number, number];

function seeded(seed: number) {
  let state = seed >>> 0 || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}

function buildScene(seed: number) {
  const random = seeded(seed);
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];
  const layers = 5;
  for (let layer = 0; layer < layers; layer += 1) {
    const count = layer === 0 || layer === layers - 1 ? 4 : 6;
    for (let index = 0; index < count; index += 1) {
      nodes.push({
        x: 0.12 + (layer / (layers - 1)) * 0.78 + (random() - 0.5) * 0.045,
        y: 0.2 + ((index + 0.5) / count) * 0.62 + (random() - 0.5) * 0.05,
        layer,
        label: `${layer}.${index}`,
      });
    }
  }
  for (let index = 1; index < nodes.length; index += 1) {
    const to = nodes[index];
    const previous = nodes.filter((node) => node.layer === to.layer - 1);
    const nearest = previous
      .sort((left, right) => Math.abs(left.y - to.y) - Math.abs(right.y - to.y))
      .slice(0, 2);
    for (const from of nearest) edges.push([nodes.indexOf(from), index]);
    if (random() < 0.35 && nearest[0]) {
      const extra = previous[Math.floor(random() * previous.length)];
      edges.push([nodes.indexOf(extra), index]);
    }
  }
  return { nodes, edges };
}

const statusLabels = ["sim", "layered graph", "local canvas"] as const;

export function HeroScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [seed, setSeed] = useState(11);
  const [paused, setPaused] = useState(false);
  const [stats, setStats] = useState({ nodes: 0, hops: 0, layer: 0 });
  const pausedRef = useRef(false);
  const lastStatsRef = useRef({ nodes: 0, hops: 0, layer: -1 });
  const pointerRef = useRef({ x: 0.5, y: 0.5, active: false });
  const resetRef = useRef<() => void>(() => {});

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scene = buildScene(seed);
    const nodeHits = new Float32Array(scene.nodes.length).fill(-1);
    let width = 1;
    let height = 1;
    let dpr = 1;
    let frame = 0;
    let visible = true;
    const start = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    };

    const draw = (now: number) => {
      const elapsed = (now - start) / 1000;
      const px = pointerRef.current.active ? pointerRef.current.x : 0.5;
      const py = pointerRef.current.active ? pointerRef.current.y : 0.5;

      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, width, height);

      let nearestIndex = 0;
      let nearestDistance = Number.POSITIVE_INFINITY;
      for (let index = 0; index < scene.nodes.length; index += 1) {
        const node = scene.nodes[index];
        const distance = Math.hypot(node.x - px, node.y - py);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestIndex = index;
        }
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * 0.9 + node.layer + index * 0.3);
        nodeHits[index] = pulse;
      }
      const focusLayer = scene.nodes[nearestIndex].layer;
      const last = lastStatsRef.current;
      if (last.nodes !== scene.nodes.length || last.layer !== focusLayer) {
        lastStatsRef.current = { nodes: scene.nodes.length, hops: focusLayer + 1, layer: focusLayer };
        setStats({ nodes: scene.nodes.length, hops: focusLayer + 1, layer: focusLayer });
      }

      for (const [fromIndex, toIndex] of scene.edges) {
        const from = scene.nodes[fromIndex];
        const to = scene.nodes[toIndex];
        const x1 = from.x * width;
        const y1 = from.y * height;
        const x2 = to.x * width;
        const y2 = to.y * height;
        const focused = from.layer <= focusLayer && to.layer <= focusLayer + 1;
        context.beginPath();
        context.moveTo(x1, y1);
        context.lineTo(x2, y2);
        context.strokeStyle = focused ? "rgba(255,92,31,0.2)" : "rgba(237,237,237,0.075)";
        context.lineWidth = focused ? 1 : 0.8;
        context.stroke();

        const travel = ((elapsed * 0.11 + (fromIndex % 7) * 0.13) % 1 + 1) % 1;
        const mx = x1 + (x2 - x1) * travel;
        const my = y1 + (y2 - y1) * travel;
        context.beginPath();
        context.arc(mx, my, focused ? 1.5 : 0.9, 0, Math.PI * 2);
        context.fillStyle = focused ? "rgba(255,92,31,0.9)" : "rgba(237,237,237,0.3)";
        context.fill();
      }

      for (let index = 0; index < scene.nodes.length; index += 1) {
        const node = scene.nodes[index];
        const x = node.x * width;
        const y = node.y * height;
        const focused = node.layer <= focusLayer + 1;
        const pulse = nodeHits[index];
        context.beginPath();
        context.arc(x, y, focused ? 2.4 + pulse * 0.5 : 1.5, 0, Math.PI * 2);
        context.fillStyle = focused ? "rgba(255,92,31,0.92)" : "rgba(237,237,237,0.42)";
        context.fill();
        if (index === nearestIndex) {
          context.beginPath();
          context.arc(x, y, 8 + pulse * 3, 0, Math.PI * 2);
          context.strokeStyle = "rgba(255,92,31,0.45)";
          context.lineWidth = 1;
          context.stroke();
        }
      }
    };

    const loop = (now: number) => {
      if (!visible || document.hidden) {
        frame = 0;
        return;
      }
      draw(now);
      frame = requestAnimationFrame(loop);
    };

    const kick = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      if (reducedMotion) {
        draw(performance.now());
        return;
      }
      if (!pausedRef.current && visible && !document.hidden) frame = requestAnimationFrame(loop);
    };

    const onPointer = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerRef.current = {
        x: (event.clientX - rect.left) / Math.max(rect.width, 1),
        y: (event.clientY - rect.top) / Math.max(rect.height, 1),
        active: event.clientY >= rect.top && event.clientY <= rect.bottom,
      };
      if (reducedMotion || pausedRef.current) draw(performance.now());
    };
    const onLeave = () => {
      pointerRef.current.active = false;
    };
    const onVisibility = () => {
      if (!document.hidden) kick();
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (reducedMotion || pausedRef.current) draw(performance.now());
      else kick();
    });
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) kick();
    });

    resize();
    resizeObserver.observe(canvas);
    intersection.observe(canvas);
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);
    resetRef.current = () => {
      setSeed((value) => (value * 1664525 + 1013904223) >>> 0);
    };
    kick();

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersection.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [seed]);

  return (
    <div className="hero-scene" aria-label="Interactive layered graph scene">
      <div className="scene-meta" aria-hidden="true">
        {statusLabels.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
      <canvas ref={canvasRef} className="scene-canvas" aria-hidden="true" />
      <div className="scene-controls">
        <dl aria-hidden="true">
          <div><dt>nodes</dt><dd>{String(stats.nodes).padStart(2, "0")}</dd></div>
          <div><dt>layer</dt><dd>{String(stats.layer).padStart(2, "0")}</dd></div>
          <div><dt>hops</dt><dd>{String(stats.hops).padStart(2, "0")}</dd></div>
        </dl>
        <div className="scene-buttons">
          <button type="button" onClick={() => resetRef.current()}>reseed</button>
          <button type="button" onClick={() => setPaused((value) => !value)} aria-pressed={paused}>
            {paused ? "play" : "pause"}
          </button>
        </div>
      </div>
      <p className="sr-only">
        A lightweight, local layered graph illustration. Move the pointer to steer the
        highlighted query path. It uses Canvas 2D with no external requests or dependencies.
      </p>
    </div>
  );
}
