import { useEffect, useRef, type RefObject } from 'react';

/**
 * Superfície líquida com molas amortecidas (120 Hz).
 *
 * Cada borda vertical do painel é uma corda de nós. Cada nó é uma mola
 * presa à posição da borda e ligada aos vizinhos (laplaciano), o que faz
 * a onda "correr" pela borda. A velocidade da borda empurra os nós do meio,
 * criando o bojo do líquido quando o painel atravessa o card.
 *
 *   force = forcing − 70·x + 210·laplacian
 *   v    += (force − 10.5·v)·dt
 *   x    += v·dt
 */

const NODES = 22;
const DT = 1 / 120;
const K_SELF = 70;
const K_LAP = 210;
const DAMP = 10.5;

type Node = { x: number; v: number };
type Edge = { pos: number; vel: number; nodes: Node[] };

function makeEdge(pos: number): Edge {
  return { pos, vel: 0, nodes: Array.from({ length: NODES }, () => ({ x: 0, v: 0 })) };
}

function relax(edge: Edge, forcingGain: number, t: number, phase: number) {
  const n = edge.nodes;
  for (let i = 1; i < NODES - 1; i++) {
    const node = n[i];
    const s = i / (NODES - 1);
    const profile = Math.sin(Math.PI * s);
    // onda ambiente bem sutil (respiração do líquido)
    const idle = Math.sin(t * 1.6 + s * 5 + phase) * 280 * profile;
    const forcing = edge.vel * forcingGain * profile * (0.75 + 0.5 * Math.sin(s * Math.PI * 1.5)) + idle;
    const laplacian = n[i - 1].x + n[i + 1].x - 2 * node.x;
    const force = forcing - K_SELF * node.x + K_LAP * laplacian;
    node.v += (force - DAMP * node.v) * DT;
  }
  for (let i = 1; i < NODES - 1; i++) n[i].x += n[i].v * DT;
}

function stepSpring(edge: Edge, target: number, k: number, c: number) {
  const a = k * (target - edge.pos) - c * edge.vel;
  edge.vel += a * DT;
  edge.pos += edge.vel * DT;
}

/** Monta o contorno com curvas suaves passando pelos pontos médios. */
function edgePoints(edge: Edge, h: number, w: number) {
  const pts: [number, number][] = [];
  const distA = edge.pos;
  const distB = w - edge.pos;
  // perto da borda do card a onda some, para não abrir frestas
  const fade = Math.max(0, Math.min(1, Math.min(distA, distB) / 36));
  for (let i = 0; i < NODES; i++) {
    const y = (i / (NODES - 1)) * h;
    pts.push([edge.pos + edge.nodes[i].x * fade, y]);
  }
  return pts;
}

function smooth(pts: [number, number][], reverse = false) {
  const p = reverse ? [...pts].reverse() : pts;
  let d = `L ${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)} `;
  for (let i = 1; i < p.length - 1; i++) {
    const mx = (p[i][0] + p[i + 1][0]) / 2;
    const my = (p[i][1] + p[i + 1][1]) / 2;
    d += `Q ${p[i][0].toFixed(1)} ${p[i][1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)} `;
  }
  const last = p[p.length - 1];
  d += `L ${last[0].toFixed(1)} ${last[1].toFixed(1)} `;
  return d;
}

export type LiquidSide = 'left' | 'right';

type Options = {
  container: RefObject<HTMLElement>;
  clip: RefObject<HTMLElement>;
  rider?: RefObject<HTMLElement>;
  side: LiquidSide;
  onMovingChange?: (moving: boolean) => void;
};

export function useLiquid({ container, clip, rider, side, onMovingChange }: Options) {
  const sideRef = useRef(side);
  sideRef.current = side;
  const cbRef = useRef(onMovingChange);
  cbRef.current = onMovingChange;

  useEffect(() => {
    const el = container.current;
    if (!el) return;
    let w = el.clientWidth;
    let h = el.clientHeight;
    const startA = sideRef.current === 'left' ? 0 : w / 2;
    const A = makeEdge(startA);
    const B = makeEdge(startA + w / 2);
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let t = 0;
    let moving = false;
    let lastSide = sideRef.current;

    const ro = new ResizeObserver(() => {
      const nw = el.clientWidth;
      const ratio = nw / (w || 1);
      A.pos *= ratio;
      B.pos *= ratio;
      w = nw;
      h = el.clientHeight;
    });
    ro.observe(el);

    const frame = (now: number) => {
      acc += Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = sideRef.current;
      const goingRight = s === 'right';
      if (s !== lastSide) lastSide = s;
      const targetA = goingRight ? w / 2 : 0;
      const targetB = goingRight ? w : w / 2;

      while (acc >= DT) {
        acc -= DT;
        t += DT;
        // a borda da frente corre mais; a de trás vem arrastada → o painel estica
        if (goingRight) {
          stepSpring(B, targetB, 120, 19);
          stepSpring(A, targetA, 52, 13.5);
        } else {
          stepSpring(A, targetA, 120, 19);
          stepSpring(B, targetB, 52, 13.5);
        }
        relax(A, 1.9, t, 0);
        relax(B, 1.9, t, 1.7);
      }

      const left = edgePoints(A, h, w);
      const right = edgePoints(B, h, w);
      const path =
        `M ${left[0][0].toFixed(1)} 0 ` +
        `L ${right[0][0].toFixed(1)} 0 ` +
        smooth(right) +
        smooth(left, true) +
        'Z';
      const c = clip.current;
      if (c) c.style.clipPath = `path('${path}')`;

      if (rider?.current) {
        const center = (A.pos + B.pos) / 2;
        rider.current.style.transform = `translate3d(${(center - w / 4).toFixed(2)}px,0,0)`;
      }

      const isMoving = Math.abs(A.vel) + Math.abs(B.vel) > 60;
      if (isMoving !== moving) {
        moving = isMoving;
        cbRef.current?.(moving);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [container, clip, rider]);
}
