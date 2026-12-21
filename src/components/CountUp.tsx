import { animate, useInView } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

type Props = {
  to: number;
  decimals?: number;
  duration?: number;
  delay?: number;
  prefix?: string;
  suffix?: string;
  pad?: number;
};

const fmt = (n: number, decimals: number, pad: number) => {
  const s = n.toLocaleString('pt-BR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return pad ? s.padStart(pad, '0') : s;
};

/** Número que "rola" de 0 até o valor (00,0h → 10,4h no vídeo). */
export function CountUp({ to, decimals = 0, duration = 1.6, delay = 0.2, prefix = '', suffix = '', pad = 0 }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, { duration, delay, ease: [0.16, 1, 0.3, 1], onUpdate: setValue });
    return () => c.stop();
  }, [inView, to, duration, delay]);
  return (
    <span ref={ref} className="tabular">
      {prefix}
      {fmt(value, decimals, pad)}
      {suffix}
    </span>
  );
}
