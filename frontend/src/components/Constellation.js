import React, { useEffect, useRef } from 'react';

// Skill names on a rotating sphere; drag to turn. Decorative: the same names are listed as text below.
export default function Constellation({ names }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;
    const golden = Math.PI * (3 - Math.sqrt(5));
    const nodes = names.map((name, i) => {
      const y = 1 - (i / (names.length - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      return { name, x: Math.cos(golden * i) * r, y, z: Math.sin(golden * i) * r };
    });
    const edges = [];
    nodes.forEach((a, i) => nodes.slice(i + 1).forEach((b) => {
      if (Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) < 0.6) edges.push([a, b]);
    }));
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let angle = 0.6;
    let dragX = null;
    let frame = 0;
    let visible = false;

    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== Math.round(w * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      nodes.forEach((n) => {
        const x = n.x * cos - n.z * sin;
        n.depth = n.x * sin + n.z * cos;
        const s = 1 + n.depth * 0.18;
        n.sx = w / 2 + x * Math.min(w * 0.4, 420) * s;
        n.sy = h / 2 + n.y * h * 0.38 * s;
      });
      ctx.strokeStyle = 'rgba(170,136,255,0.22)';
      ctx.beginPath();
      edges.forEach(([a, b]) => { ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); });
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.font = '600 14px "Source Sans 3", sans-serif';
      nodes.forEach((n) => {
        ctx.globalAlpha = 0.3 + 0.7 * ((n.depth + 1) / 2);
        ctx.fillStyle = '#aa88ff';
        ctx.fillRect(n.sx - 2, n.sy - 2, 4, 4);
        ctx.fillStyle = '#fff';
        ctx.fillText(n.name, n.sx, n.sy - 9);
      });
      ctx.globalAlpha = 1;
    };
    const loop = () => {
      if (dragX === null) angle += 0.002;
      draw();
      frame = visible ? requestAnimationFrame(loop) : 0;
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (still) draw();
      else if (visible && !frame) frame = requestAnimationFrame(loop);
    });
    io.observe(canvas);

    const down = (e) => { dragX = e.clientX; canvas.setPointerCapture(e.pointerId); };
    const move = (e) => {
      if (dragX === null) return;
      angle -= (e.clientX - dragX) * 0.008;
      dragX = e.clientX;
      if (still) draw();
    };
    const up = () => { dragX = null; };
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', up);
    };
  }, [names]);

  return <canvas ref={ref} className="constellation" aria-hidden="true" />;
}
