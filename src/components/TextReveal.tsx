import { motion } from 'framer-motion';
import { Fragment, type ReactNode } from 'react';
import { easeOut } from '../lib/motion';

type Piece = string | { text: string; className?: string };

type Props = {
  parts: Piece[];
  delay?: number;
  speed?: number;
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
};

/** Texto que entra letra por letra, saindo do desfoque (como no vídeo). */
export function TextReveal({ parts, delay = 0, speed = 0.028, className, as = 'h2' }: Props) {
  const Tag = motion[as];
  let i = 0;
  const nodes: ReactNode[] = [];
  parts.forEach((piece, pi) => {
    const text = typeof piece === 'string' ? piece : piece.text;
    const cls = typeof piece === 'string' ? undefined : piece.className;
    const words = text.split(/(\s+)/);
    nodes.push(
      <span key={pi} className={cls} style={cls ? { whiteSpace: 'nowrap', display: 'inline-block' } : undefined}>
        {words.map((word, wi) =>
          /^\s+$/.test(word) ? (
            <Fragment key={wi}> </Fragment>
          ) : (
            <span key={wi} style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>
              {Array.from(word).map((ch, ci) => {
                const d = delay + i++ * speed;
                return (
                  <motion.span
                    key={ci}
                    style={{ display: 'inline-block' }}
                    initial={{ opacity: 0, y: '0.35em', filter: 'blur(6px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    transition={{ duration: 0.5, delay: d, ease: easeOut }}
                  >
                    {ch}
                  </motion.span>
                );
              })}
            </span>
          ),
        )}
      </span>,
    );
  });
  return (
    <Tag className={className} aria-label={parts.map((p) => (typeof p === 'string' ? p : p.text)).join('')}>
      {nodes}
    </Tag>
  );
}
