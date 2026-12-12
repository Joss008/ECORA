import { useEffect, useRef } from 'react';
import { useTheme } from '../theme/ThemeContext';

interface Particle {
  x: number;
  y: number;
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

export function ParticleEmblemCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = 420;
    const height = 340;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    // Sample a clean botanical leaf + orbital ring shape onto an offscreen canvas
    const offscreen = document.createElement('canvas');
    offscreen.width = width;
    offscreen.height = height;
    const octx = offscreen.getContext('2d');
    if (!octx) return;

    octx.clearRect(0, 0, width, height);
    octx.strokeStyle = '#000';
    octx.fillStyle = '#000';

    // Outer orbital ring
    octx.lineWidth = 10;
    octx.beginPath();
    octx.arc(width / 2, height / 2, 118, 0.35, Math.PI * 1.85);
    octx.stroke();

    // Inner orbital arc
    octx.lineWidth = 7;
    octx.beginPath();
    octx.arc(width / 2, height / 2, 92, Math.PI * 0.9, Math.PI * 2.25);
    octx.stroke();

    // Central leaf silhouette
    octx.beginPath();
    octx.moveTo(width / 2 - 42, height / 2 + 46);
    octx.quadraticCurveTo(
      width / 2 - 48,
      height / 2 - 34,
      width / 2 + 46,
      height / 2 - 48,
    );
    octx.quadraticCurveTo(
      width / 2 + 38,
      height / 2 + 36,
      width / 2 - 42,
      height / 2 + 46,
    );
    octx.fill();

    // Leaf central vein cutout
    octx.globalCompositeOperation = 'destination-out';
    octx.lineWidth = 6;
    octx.beginPath();
    octx.moveTo(width / 2 - 36, height / 2 + 40);
    octx.lineTo(width / 2 + 24, height / 2 - 24);
    octx.stroke();
    octx.globalCompositeOperation = 'source-over';

    const imgData = octx.getImageData(0, 0, width, height).data;
    const particles: Particle[] = [];
    const step = 7;

    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        const idx = (y * width + x) * 4 + 3;
        if (imgData[idx] > 100) {
          particles.push({
            x: x + (Math.random() - 0.5) * 30,
            y: y + (Math.random() - 0.5) * 30,
            ox: x,
            oy: y,
            vx: 0,
            vy: 0,
            size: 1.7 + Math.random() * 1.1,
            alpha: 0.65 + Math.random() * 0.35,
          });
        }
      }
    }

    const pointer = { x: -9999, y: -9999, active: false };
    let rafId = 0;

    const getCoords = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / rect.width) * width,
        y: ((clientY - rect.top) / rect.height) * height,
      };
    };

    const handleMove = (e: PointerEvent) => {
      const pt = getCoords(e.clientX, e.clientY);
      pointer.x = pt.x;
      pointer.y = pt.y;
      pointer.active = true;
    };

    const handleLeave = () => {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
    };

    const handleClick = (e: MouseEvent) => {
      const pt = getCoords(e.clientX, e.clientY);
      for (const p of particles) {
        const dx = p.x - pt.x;
        const dy = p.y - pt.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < 140) {
          const force = ((140 - dist) / 140) * 18;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
        }
      }
    };

    canvas.addEventListener('pointermove', handleMove);
    canvas.addEventListener('pointerleave', handleLeave);
    canvas.addEventListener('click', handleClick);

    const particleRgb = theme === 'dark' ? '52, 211, 153' : '11, 36, 25';
    const accentRgb = theme === 'dark' ? '237, 243, 240' : '14, 138, 94';

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 78 && dist > 0.1) {
            const push = ((78 - dist) / 78) * 3.2;
            p.vx += (dx / dist) * push;
            p.vy += (dy / dist) * push;
          }
        }

        // Spring back to origin
        p.vx += (p.ox - p.x) * 0.065;
        p.vy += (p.oy - p.y) * 0.065;
        p.vx *= 0.84;
        p.vy *= 0.84;
        p.x += p.vx;
        p.y += p.vy;

        const rgb = i % 5 === 0 ? accentRgb : particleRgb;
        ctx.fillStyle = `rgba(${rgb}, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointermove', handleMove);
      canvas.removeEventListener('pointerleave', handleLeave);
      canvas.removeEventListener('click', handleClick);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Emblema interactivo Ecora formado por partículas"
      className="h-[260px] w-full cursor-crosshair sm:h-[310px]"
    />
  );
}

interface MeshNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

export function NodeMeshCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = 420;
    const height = 220;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const nodes: MeshNode[] = Array.from({ length: 22 }, () => ({
      x: 24 + Math.random() * (width - 48),
      y: 24 + Math.random() * (height - 48),
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r: 2.2 + Math.random() * 1.6,
    }));

    const lineRgb = theme === 'dark' ? '52, 211, 153' : '14, 138, 94';
    const nodeColor =
      theme === 'dark' ? 'rgba(237, 243, 240, 0.9)' : 'rgba(11, 36, 25, 0.85)';

    let rafId = 0;

    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 16 || n.x > width - 16) n.vx *= -1;
        if (n.y < 16 || n.y > height - 16) n.vy *= -1;
      }

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dist = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
          if (dist < 105) {
            const alpha = ((105 - dist) / 105) * 0.35;
            ctx.strokeStyle = `rgba(${lineRgb}, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
      }

      for (const n of nodes) {
        ctx.fillStyle = nodeColor;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Red de nodos conectados de Ecora"
      className="h-[190px] w-full"
    />
  );
}
