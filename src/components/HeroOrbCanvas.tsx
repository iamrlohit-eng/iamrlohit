import { useEffect, useRef } from 'react';

interface Point3D {
  x: number;
  y: number;
  z: number;
  baseR: number;
  hue: 'pearl' | 'lavender' | 'violet';
  phase: number;
}

interface ProjectedPoint {
  sx: number;
  sy: number;
  z: number;
  depth: number;
  size: number;
  hue: Point3D['hue'];
  phase: number;
}

export function HeroOrbCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let animId = 0;

    // Generate Fibonacci sphere lattice points for crisp organic 3D neural orb
    const count = 112;
    const points: Point3D[] = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const shellJitter = 0.88 + ((i * 37) % 19) * 0.014;
      const hue: Point3D['hue'] =
        i % 7 === 0 ? 'violet' : i % 3 === 0 ? 'lavender' : 'pearl';

      points.push({
        x: Math.cos(theta) * radiusAtY * shellJitter,
        y: y * shellJitter,
        z: Math.sin(theta) * radiusAtY * shellJitter,
        baseR: hue === 'violet' ? 2.6 : hue === 'lavender' ? 2.1 : 1.5,
        hue,
        phase: i * 0.31,
      });
    }

    // Subtle floating outer halo motes
    const motes = Array.from({ length: 28 }, (_, i) => {
      const angle = (i / 28) * Math.PI * 2;
      const dist = 1.24 + (i % 5) * 0.1;
      const elev = Math.sin(i * 1.9) * 0.72;
      return {
        x: Math.cos(angle) * dist,
        y: elev,
        z: Math.sin(angle) * dist,
        size: 0.9 + (i % 3) * 0.45,
        phase: i * 0.7,
      };
    });

    // Pointer parallax state
    let targetRotX = 0.24;
    let targetRotY = -0.35;
    let currentRotX = targetRotX;
    let currentRotY = targetRotY;
    let pointerInfluenceX = 0;
    let pointerInfluenceY = 0;

    const handleResize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
      pointerInfluenceY = Math.max(-1, Math.min(1, nx)) * 0.42;
      pointerInfluenceX = Math.max(-1, Math.min(1, ny)) * 0.28;
    };

    const handlePointerLeave = () => {
      pointerInfluenceX = 0;
      pointerInfluenceY = 0;
    };

    const renderFrame = (time: number) => {
      if (!width || !height) return;
      const t = prefersReducedMotion ? 0 : time * 0.00028;

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const radius = Math.min(width, height) * 0.34;

      // Ambient electric violet core bloom
      const coreGlow = ctx.createRadialGradient(cx, cy, radius * 0.08, cx, cy, radius * 1.48);
      coreGlow.addColorStop(0, 'rgba(127, 64, 255, 0.26)');
      coreGlow.addColorStop(0.36, 'rgba(127, 64, 255, 0.11)');
      coreGlow.addColorStop(0.68, 'rgba(194, 164, 255, 0.03)');
      coreGlow.addColorStop(1, 'rgba(5, 4, 5, 0)');
      ctx.fillStyle = coreGlow;
      ctx.fillRect(0, 0, width, height);

      // Subtle tilted orbital ring ellipses
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.34 + Math.sin(t * 0.7) * 0.03);
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.24, radius * 0.36, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(194, 164, 255, 0.16)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.rotate(0.76);
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.12, radius * 0.28, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(234, 229, 236, 0.08)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      targetRotY = t + pointerInfluenceY;
      targetRotX = 0.22 + Math.sin(t * 0.8) * 0.1 + pointerInfluenceX;
      currentRotX += (targetRotX - currentRotX) * 0.05;
      currentRotY += (targetRotY - currentRotY) * 0.05;

      const cosX = Math.cos(currentRotX);
      const sinX = Math.sin(currentRotX);
      const cosY = Math.cos(currentRotY);
      const sinY = Math.sin(currentRotY);

      const projected: ProjectedPoint[] = [];

      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        const breathe = prefersReducedMotion ? 1 : 1 + Math.sin(t * 4.5 + p.phase) * 0.035;
        const px = p.x * breathe;
        const py = p.y * breathe;
        const pz = p.z * breathe;

        // Rotate Y then X
        const rx = px * cosY - pz * sinY;
        const rz1 = px * sinY + pz * cosY;
        const ry = py * cosX - rz1 * sinX;
        const rz = py * sinX + rz1 * cosX;

        const fov = 3.2;
        const scale = fov / (fov - rz);
        const depth = (rz + 1.15) / 2.3;

        projected.push({
          sx: cx + rx * radius * scale,
          sy: cy + ry * radius * scale,
          z: rz,
          depth: Math.max(0.12, Math.min(1, depth)),
          size: p.baseR * scale,
          hue: p.hue,
          phase: p.phase,
        });
      }

      // Draw fine synaptic connections between close 3D neighbors
      const threshold = radius * 0.44;
      const thresholdSq = threshold * threshold;
      ctx.lineWidth = 0.8;

      for (let i = 0; i < projected.length; i++) {
        const a = projected[i];
        if (a.z < -0.55) continue;
        let links = 0;
        for (let j = i + 1; j < projected.length; j++) {
          const b = projected[j];
          if (b.z < -0.55) continue;
          const dx = a.sx - b.sx;
          const dy = a.sy - b.sy;
          const distSq = dx * dx + dy * dy;
          if (distSq < thresholdSq) {
            const fade = (1 - Math.sqrt(distSq) / threshold) * Math.min(a.depth, b.depth);
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.strokeStyle =
              a.hue === 'violet' || b.hue === 'violet'
                ? `rgba(127, 64, 255, ${(fade * 0.55).toFixed(3)})`
                : `rgba(194, 164, 255, ${(fade * 0.28).toFixed(3)})`;
            ctx.stroke();
            links++;
            if (links >= 3) break;
          }
        }
      }

      // Draw outer halo motes
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        const rx = m.x * Math.cos(currentRotY * 0.55) - m.z * Math.sin(currentRotY * 0.55);
        const rz = m.x * Math.sin(currentRotY * 0.55) + m.z * Math.cos(currentRotY * 0.55);
        const ry = m.y * cosX - rz * sinX * 0.5;
        const scale = 3.2 / (3.2 - rz * 0.7);
        const alpha = 0.16 + ((rz + 1.4) / 2.8) * 0.34;
        ctx.beginPath();
        ctx.arc(cx + rx * radius * scale, cy + ry * radius * scale, m.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(194, 164, 255, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      // Depth-sorted luminous lattice nodes
      projected.sort((a, b) => a.z - b.z);
      for (let i = 0; i < projected.length; i++) {
        const p = projected[i];
        const twinkle = prefersReducedMotion ? 1 : 0.85 + Math.sin(t * 6 + p.phase) * 0.15;
        const alpha = Math.min(0.96, p.depth * twinkle);

        if (p.hue !== 'pearl' && p.depth > 0.52) {
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, p.size * 2.8, 0, Math.PI * 2);
          ctx.fillStyle =
            p.hue === 'violet'
              ? `rgba(127, 64, 255, ${(alpha * 0.24).toFixed(3)})`
              : `rgba(194, 164, 255, ${(alpha * 0.16).toFixed(3)})`;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(p.sx, p.sy, p.size, 0, Math.PI * 2);
        if (p.hue === 'violet') {
          ctx.fillStyle = `rgba(162, 114, 255, ${alpha.toFixed(3)})`;
        } else if (p.hue === 'lavender') {
          ctx.fillStyle = `rgba(194, 164, 255, ${alpha.toFixed(3)})`;
        } else {
          ctx.fillStyle = `rgba(234, 229, 236, ${(alpha * 0.88).toFixed(3)})`;
        }
        ctx.fill();
      }

      // Subtle dark obsidian inner core shadow ring for dimensional contrast
      const vignette = ctx.createRadialGradient(
        cx - radius * 0.25,
        cy - radius * 0.28,
        radius * 0.1,
        cx,
        cy,
        radius * 1.05
      );
      vignette.addColorStop(0, 'rgba(194, 164, 255, 0.05)');
      vignette.addColorStop(1, 'rgba(5, 4, 5, 0)');
      ctx.fillStyle = vignette;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.05, 0, Math.PI * 2);
      ctx.fill();

      if (!prefersReducedMotion) {
        animId = requestAnimationFrame(renderFrame);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    canvas.addEventListener('pointerleave', handlePointerLeave);
    renderFrame(0);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Interactive 3D neural particle sphere"
      role="img"
      className="h-full w-full block cursor-crosshair select-none"
    />
  );
}
