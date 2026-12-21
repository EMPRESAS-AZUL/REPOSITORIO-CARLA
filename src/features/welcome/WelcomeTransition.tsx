import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { LogoMark } from '../../brand/Logo';
import { TextReveal } from '../../components/TextReveal';
import { easeInOut, easeOut } from '../../lib/motion';
import './welcome.css';

/** Fundo escuro com o símbolo no centro. Usado no fim da transição e por trás da revelação do CRM. */
export function IntroBackdrop({ showMark = true }: { showMark?: boolean }) {
  return (
    <div className="intro-backdrop">
      <div className="intro-glow" />
      {showMark && (
        <div className="welcome-center">
          <div className="welcome-mark" style={{ transform: 'scale(0.62)' }}>
            <LogoMark size={72} color="#c4b5fd" eye="#1c0b36" />
          </div>
          <span className="welcome-ws">Carla Workspace</span>
        </div>
      )}
    </div>
  );
}

type Props = {
  name: string;
  returning?: boolean;
  onDone: () => void;
};

const STEPS = [
  'Lendo o perfil da sua empresa',
  'Montando o seu diagnóstico',
  'Reservando o espaço das agentes',
  'Ajustando os últimos detalhes',
];

export function WelcomeTransition({ name, returning = false, onDone }: Props) {
  const steps = returning ? STEPS.slice(1, 3) : STEPS;
  const stepMs = returning ? 520 : 720;
  const [done, setDone] = useState(-1);
  const [phase, setPhase] = useState<'intro' | 'steps' | 'out'>('intro');

  useEffect(() => {
    const timers: number[] = [];
    const t0 = returning ? 1100 : 1700;
    timers.push(window.setTimeout(() => setPhase('steps'), t0 - 300));
    steps.forEach((_, i) => timers.push(window.setTimeout(() => setDone(i), t0 + stepMs * (i + 1))));
    const end = t0 + stepMs * (steps.length + 1);
    timers.push(window.setTimeout(() => setPhase('out'), end));
    timers.push(window.setTimeout(onDone, end + 650));
    return () => timers.forEach(clearTimeout);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const progress = (done + 1) / steps.length;

  return (
    <motion.div
      className="welcome"
      initial={{ clipPath: 'circle(0% at 50% 50%)' }}
      animate={{ clipPath: 'circle(150% at 50% 50%)' }}
      transition={{ duration: 0.9, ease: easeInOut }}
    >
      <IntroBackdrop showMark={false} />

      <div className="welcome-center">
        <motion.div
          layout
          className="welcome-mark"
          animate={phase === 'out' ? { scale: 0.62, y: 0 } : { scale: 1, y: 0 }}
          transition={{ duration: 0.6, ease: easeOut }}
        >
          <LogoMark size={72} color="#c4b5fd" eye="#1c0b36" animated />
        </motion.div>

        <AnimatePresence>
          {phase !== 'out' && (
            <motion.div
              className="welcome-copy"
              exit={{ opacity: 0, y: -8, filter: 'blur(8px)' }}
              transition={{ duration: 0.45 }}
            >
              <TextReveal
                as="h1"
                className="welcome-title"
                delay={0.9}
                parts={[returning ? 'Bem-vindo de volta, ' : 'Bem-vindo, ', { text: name, className: 'serif-accent' }]}
              />
              <motion.p
                className="welcome-sub"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.35, duration: 0.6 }}
              >
                Estamos preparando seu sistema
                <span className="dots"><i>.</i><i>.</i><i>.</i></span>
              </motion.p>

              <motion.ul
                className="welcome-steps"
                initial={{ opacity: 0, y: 10 }}
                animate={phase === 'steps' ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, ease: easeOut }}
              >
                {steps.map((s, i) => {
                  const state = i <= done ? 'done' : i === done + 1 ? 'active' : 'idle';
                  return (
                    <li key={s} className={`welcome-step is-${state}`}>
                      <span className="welcome-step-dot">
                        {state === 'done' && (
                          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 18 }}>
                            <Check size={11} strokeWidth={3.2} />
                          </motion.span>
                        )}
                      </span>
                      {s}
                    </li>
                  );
                })}
              </motion.ul>

              <div className="welcome-bar">
                <motion.span animate={{ scaleX: phase === 'steps' ? Math.max(0.06, progress) : 0 }} transition={{ duration: 0.6, ease: easeOut }} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {phase === 'out' && (
            <motion.span
              className="welcome-ws"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              Carla Workspace
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
