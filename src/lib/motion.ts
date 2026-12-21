import type { Transition, Variants } from 'framer-motion';

export const easeOut = [0.22, 1, 0.36, 1] as const;
export const easeInOut = [0.65, 0, 0.35, 1] as const;

export const springSoft: Transition = { type: 'spring', stiffness: 220, damping: 26, mass: 0.9 };
export const springSnappy: Transition = { type: 'spring', stiffness: 420, damping: 30 };

/** Container que escalona a entrada dos filhos (efeito "cards chegando"). */
export const stagger = (gap = 0.07, delay = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: gap, delayChildren: delay } },
});

/** Card surgindo: sobe, desfoca → foca, escala leve. */
export const cardIn: Variants = {
  hidden: { opacity: 0, y: 22, scale: 0.97, filter: 'blur(8px)' },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: { duration: 0.7, ease: easeOut },
  },
};

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: easeOut } },
};

/** Transição entre páginas do CRM. */
export const pageVariants: Variants = {
  initial: { opacity: 0, filter: 'blur(10px)', scale: 0.985 },
  enter: { opacity: 1, filter: 'blur(0px)', scale: 1, transition: { duration: 0.5, ease: easeOut } },
  exit: { opacity: 0, filter: 'blur(10px)', scale: 1.01, transition: { duration: 0.28, ease: easeInOut } },
};

/** Elevação ao passar o mouse (igual ao vídeo: whileHover y −5). */
export const hoverLift = { y: -5, transition: { type: 'spring', stiffness: 400, damping: 22 } } as const;
