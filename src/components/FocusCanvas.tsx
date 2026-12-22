import { useEffect, useRef } from 'react';
import { SKILL_NODES, type SkillNode } from '../data/profile';

interface FocusCanvasProps {
  activeFilter: 'all' | 'ai' | 'data' | 'foundations';
  selectedNodeId: string;
  onSelectNode: (id: string) => void;
}

export function FocusCanvas({ activeFilter, selectedNodeId, onSelectNode }: FocusCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hoveredIdRef = useRef<string | null>(null);
  const positionsRef = useRef<Array<{ node: SkillNode; x: number; y: number }>>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let animId = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (time: number) => {
      if (!width || !height) return;
      const t = prefersReducedMotion ? 0 : time * 0.001;
      ctx.clearRect(0, 0, width, height);

      // Compute gently drifting node positions
      const padX = Math.max(48, width * 0.06);
      const padY = 44;
      const usableW = Math.max(200, width - padX * 2);
      const usableH = Math.max(180, height - padY * 2);

      const positions = SKILL_NODES.map((node, idx) => {
        const driftX = prefersReducedMotion ? 0 : Math.sin(t * 0.7 + idx * 1.4) * 5;
        const driftY = prefersReducedMotion ? 0 : Math.cos(t * 0.55 + idx * 1.9) * 4;
        return {
          node,
          x: padX + node.xRatio * usableW + driftX,
          y: padY + node.yRatio * usableH + driftY,
        };
      });
      positionsRef.current = positions;

      const byId = new Map(positions.map((p) => [p.node.id, p]));
      const activeId = hoveredIdRef.current || selectedNodeId;
      const activeNode = SKILL_NODES.find((n) => n.id === activeId);

      // Subtle atmospheric violet wash behind selected node
      const activePos = byId.get(activeId);
      if (activePos) {
        const aura = ctx.createRadialGradient(
          activePos.x,
          activePos.y,
          6,
          activePos.x,
          activePos.y,
          170
        );
        aura.addColorStop(0, 'rgba(127, 64, 255, 0.2)');
        aura.addColorStop(0.5, 'rgba(127, 64, 255, 0.05)');
        aura.addColorStop(1, 'rgba(5, 4, 5, 0)');
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, width, height);
      }

      // Draw edges (deduplicated)
      const drawn = new Set<string>();
      for (const pos of positions) {
        for (const targetId of pos.node.connections) {
          const edgeKey = [pos.node.id, targetId].sort().join('::');
          if (drawn.has(edgeKey)) continue;
          drawn.add(edgeKey);
          const target = byId.get(targetId);
          if (!target) continue;

          const matchesFilter =
            activeFilter === 'all' ||
            pos.node.group === activeFilter ||
            target.node.group === activeFilter;
          const isConnectedToActive =
            pos.node.id === activeId || target.node.id === activeId;

          ctx.beginPath();
          ctx.moveTo(pos.x, pos.y);
          ctx.lineTo(target.x, target.y);

          if (isConnectedToActive && matchesFilter) {
            ctx.strokeStyle = 'rgba(194, 164, 255, 0.65)';
            ctx.lineWidth = 1.4;
          } else if (matchesFilter) {
            ctx.strokeStyle = 'rgba(204, 204, 204, 0.14)';
            ctx.lineWidth = 1;
          } else {
            ctx.strokeStyle = 'rgba(204, 204, 204, 0.05)';
            ctx.lineWidth = 0.75;
          }
          ctx.stroke();
        }
      }

      // Draw nodes and crisp labels
      for (const pos of positions) {
        const isSelected = pos.node.id === selectedNodeId;
        const isHovered = pos.node.id === hoveredIdRef.current;
        const isNeighbor = Boolean(activeNode?.connections.includes(pos.node.id));
        const inFilter = activeFilter === 'all' || pos.node.group === activeFilter;

        const baseRadius = pos.node.primary ? 7.5 : 5.5;
        const r = isSelected || isHovered ? baseRadius + 2.5 : baseRadius;

        if (isSelected || isHovered) {
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, r + 9, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(194, 164, 255, 0.35)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
        if (!inFilter) {
          ctx.fillStyle = 'rgba(173, 172, 172, 0.2)';
        } else if (isSelected || isHovered) {
          ctx.fillStyle = '#C2A4FF';
        } else if (isNeighbor) {
          ctx.fillStyle = '#EAE5EC';
        } else {
          ctx.fillStyle = pos.node.primary ? '#7F40FF' : 'rgba(234, 229, 236, 0.55)';
        }
        ctx.fill();

        // Text label
        const fontSize = width < 520 ? 11 : 12.5;
        ctx.font = `${isSelected || isHovered ? '600' : '500'} ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillStyle = !inFilter
          ? 'rgba(173, 172, 172, 0.28)'
          : isSelected || isHovered
            ? '#EAE5EC'
            : isNeighbor
              ? 'rgba(234, 229, 236, 0.88)'
              : 'rgba(173, 172, 172, 0.82)';

        const labelY = pos.y + r + 10;
        ctx.fillText(pos.node.label, pos.x, labelY);
      }

      if (!prefersReducedMotion) {
        animId = requestAnimationFrame(draw);
      }
    };

    resize();
    window.addEventListener('resize', resize);
    draw(0);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [activeFilter, selectedNodeId]);

  const findHit = (clientX: number, clientY: number): SkillNode | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    let closest: SkillNode | null = null;
    let minDist = 42;
    for (const pos of positionsRef.current) {
      const d = Math.hypot(x - pos.x, y - pos.y);
      if (d < minDist) {
        minDist = d;
        closest = pos.node;
      }
    }
    return closest;
  };

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="Interactive learning constellation connecting Generative AI, Python, and engineering fundamentals"
      onPointerMove={(e) => {
        const hit = findHit(e.clientX, e.clientY);
        hoveredIdRef.current = hit ? hit.id : null;
        if (canvasRef.current) {
          canvasRef.current.style.cursor = hit ? 'pointer' : 'default';
        }
      }}
      onPointerLeave={() => {
        hoveredIdRef.current = null;
      }}
      onClick={(e) => {
        const hit = findHit(e.clientX, e.clientY);
        if (hit) {
          onSelectNode(hit.id);
        }
      }}
      className="h-[340px] w-full block sm:h-[380px]"
    />
  );
}
