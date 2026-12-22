import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from 'react';
import type { EtapaId } from './crm.types';

export type Arraste = { id: string; etapa: EtapaId; indice: number; largura: number; altura: number };

const LIMIAR = 5; // px até o clique virar arraste
const TOQUE_LONGO = 260; // ms segurando no toque para começar a arrastar

type Inicio = { id: string; etapa: EtapaId; x: number; y: number; dx: number; dy: number; largura: number; altura: number };

/** Arrastar e soltar dos cards com mouse, caneta ou toque (segurar e arrastar). */
export function useCardDrag(boardRef: RefObject<HTMLElement>, aoSoltar: (id: string, etapa: EtapaId, indice: number) => void) {
  const [arraste, setArraste] = useState<Arraste | null>(null);
  const atual = useRef<Arraste | null>(null);
  const ativo = useRef(false);
  const arrastou = useRef(false);
  const fantasma = useRef<HTMLDivElement>(null);
  const ponto = useRef({ x: 0, y: 0, dx: 0, dy: 0 });
  const encerrar = useRef<(() => void) | null>(null);
  const soltar = useRef(aoSoltar);
  soltar.current = aoSoltar;

  const posicionar = useCallback(() => {
    const p = ponto.current;
    if (fantasma.current) fantasma.current.style.transform = `translate3d(${p.x - p.dx}px, ${p.y - p.dy}px, 0)`;
  }, []);

  /** Descobre a coluna e a posição sob o cursor. */
  const localizar = useCallback(() => {
    const d = atual.current;
    if (!d || !boardRef.current) return;
    const { x, y } = ponto.current;
    let alvo: HTMLElement | null = null;
    let menor = Infinity;
    boardRef.current.querySelectorAll<HTMLElement>('[data-etapa]').forEach((c) => {
      const r = c.getBoundingClientRect();
      if (!r.width) return; // coluna de outra área
      const dist = x < r.left ? r.left - x : x > r.right ? x - r.right : 0;
      if (dist < menor) {
        menor = dist;
        alvo = c;
      }
    });
    if (!alvo) return;
    const coluna = alvo as HTMLElement;
    const cards = Array.from(coluna.querySelectorAll<HTMLElement>('[data-lead]')).filter((c) => c.dataset.lead !== d.id);
    let indice = 0;
    for (const c of cards) {
      const r = c.getBoundingClientRect();
      if (y > r.top + r.height / 2) indice++;
    }
    const etapa = coluna.dataset.etapa as EtapaId;
    if (etapa !== d.etapa || indice !== d.indice) {
      atual.current = { ...d, etapa, indice };
      setArraste(atual.current);
    }
  }, [boardRef]);

  const iniciar = (e: ReactPointerEvent<HTMLElement>, id: string, etapa: EtapaId, indice: number) => {
    if (e.button !== 0 || !e.isPrimary) return;
    encerrar.current?.();
    arrastou.current = false;
    const r = e.currentTarget.getBoundingClientRect();
    const ini: Inicio = { id, etapa, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, largura: r.width, altura: r.height };
    const toque = e.pointerType === 'touch';
    const pointerId = e.pointerId;
    let timer = 0;
    let raf = 0;

    const comecar = () => {
      ativo.current = true;
      arrastou.current = true;
      ponto.current.dx = ini.dx;
      ponto.current.dy = ini.dy;
      atual.current = { id: ini.id, etapa: ini.etapa, indice, largura: ini.largura, altura: ini.altura };
      setArraste(atual.current);
      document.body.classList.add('crm-arrastando');
      raf = requestAnimationFrame(rolarColuna);
    };

    // Rolagem vertical da coluna quando o card chega ao topo ou à base dela
    const rolarColuna = () => {
      const lista = boardRef.current?.querySelector<HTMLElement>(`[data-etapa="${atual.current?.etapa}"] .kb-lista`);
      if (lista) {
        const l = lista.getBoundingClientRect();
        const { y } = ponto.current;
        const passo = y < l.top + 44 ? -8 : y > l.bottom - 44 ? 8 : 0;
        const antes = lista.scrollTop;
        if (passo) lista.scrollTop += passo;
        if (lista.scrollTop !== antes) localizar();
      }
      raf = requestAnimationFrame(rolarColuna);
    };

    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      ponto.current.x = ev.clientX;
      ponto.current.y = ev.clientY;
      if (!ativo.current) {
        const longe = Math.hypot(ev.clientX - ini.x, ev.clientY - ini.y) > LIMIAR;
        if (!longe) return;
        if (toque) return fim(); // o dedo está rolando a tela
        comecar();
      }
      posicionar();
      localizar();
    };
    const up = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      const d = atual.current;
      fim();
      if (d) soltar.current(d.id, d.etapa, d.indice);
    };
    const cancelar = (ev: PointerEvent) => ev.pointerId === pointerId && fim();
    const tecla = (ev: KeyboardEvent) => ev.key === 'Escape' && fim();
    const travarToque = (ev: TouchEvent) => ativo.current && ev.preventDefault();

    const fim = () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancelar);
      window.removeEventListener('keydown', tecla);
      window.removeEventListener('touchmove', travarToque);
      document.body.classList.remove('crm-arrastando');
      encerrar.current = null;
      ativo.current = false;
      atual.current = null;
      setArraste(null);
    };

    ponto.current = { x: e.clientX, y: e.clientY, dx: ini.dx, dy: ini.dy };
    encerrar.current = fim;
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancelar);
    window.addEventListener('keydown', tecla);
    window.addEventListener('touchmove', travarToque, { passive: false });
    if (toque) timer = window.setTimeout(comecar, TOQUE_LONGO);
  };

  useEffect(() => () => encerrar.current?.(), []);

  return { arraste, ativo, arrastou, fantasma, iniciar, localizar, posicionar };
}
