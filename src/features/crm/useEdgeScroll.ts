import { useEffect, type RefObject } from 'react';

const ZONA = 84; // largura da faixa sensível, em px
const VEL_MAX = 1100; // px por segundo, com o mouse colado no canto
const ESPERA = 160; // ms parado na faixa antes de rolar (evita rolar ao só passar por ela)

/**
 * Rolagem automática do quadro quando o mouse encosta no canto esquerdo ou direito.
 * Quanto mais perto do canto, mais rápido. Também vale enquanto um card é arrastado.
 */
export function useEdgeScroll(
  ref: RefObject<HTMLElement>,
  opts: { pausado: boolean; arrastando: RefObject<boolean>; aoRolar: () => void },
) {
  const { pausado, arrastando, aoRolar } = opts;

  useEffect(() => {
    const el = ref.current;
    if (!el || pausado) return;
    let raf = 0;
    let vel = 0;
    let ultimo = 0;
    let entrou = 0;
    let resto = 0;

    const parar = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      vel = 0;
    };

    const passo = (t: number) => {
      const dt = Math.min(t - ultimo, 40) / 1000;
      ultimo = t;
      if (arrastando.current || t - entrou > ESPERA) {
        resto += vel * dt;
        const inteiro = Math.trunc(resto);
        resto -= inteiro;
        const antes = el.scrollLeft;
        el.scrollLeft += inteiro;
        if (el.scrollLeft !== antes) aoRolar();
      }
      raf = requestAnimationFrame(passo);
    };

    const velocidade = (x: number, y: number) => {
      const r = el.getBoundingClientRect();
      if (!arrastando.current && (y < r.top || x < r.left)) return 0;
      const dir = (x - (r.right - ZONA)) / ZONA;
      const esq = (r.left + ZONA - x) / ZONA;
      const forca = Math.min(1, Math.max(dir, esq));
      if (forca <= 0) return 0;
      return (dir > esq ? 1 : -1) * (90 + (VEL_MAX - 90) * forca * forca);
    };

    const move = (e: PointerEvent) => {
      const pressionado = e.buttons !== 0 && !arrastando.current;
      if (pressionado || (e.pointerType !== 'mouse' && !arrastando.current)) return parar();
      vel = velocidade(e.clientX, e.clientY);
      if (!vel) return parar();
      if (!raf) {
        entrou = ultimo = performance.now();
        resto = 0;
        raf = requestAnimationFrame(passo);
      }
    };
    // Segura a rolagem durante o clique, para o card não fugir do cursor
    const soltarOuSair = () => parar();
    const sair = () => {
      if (!arrastando.current) parar();
    };

    window.addEventListener('pointermove', move);
    window.addEventListener('pointerdown', soltarOuSair);
    window.addEventListener('pointerup', soltarOuSair);
    window.addEventListener('pointercancel', soltarOuSair);
    window.addEventListener('blur', soltarOuSair);
    document.documentElement.addEventListener('mouseleave', sair);
    return () => {
      parar();
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', soltarOuSair);
      window.removeEventListener('pointerup', soltarOuSair);
      window.removeEventListener('pointercancel', soltarOuSair);
      window.removeEventListener('blur', soltarOuSair);
      document.documentElement.removeEventListener('mouseleave', sair);
    };
  }, [ref, pausado, arrastando, aoRolar]);
}
