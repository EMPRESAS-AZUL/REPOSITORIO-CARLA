import { AnimatePresence, motion } from 'framer-motion';
import { createContext, useContext, useEffect, useState } from 'react';
import { useLocation, useNavigate, useOutlet } from 'react-router-dom';
import { easeInOut, pageVariants } from '../../lib/motion';
import { IntroBackdrop } from '../welcome/WelcomeTransition';
import { Sidebar } from './Sidebar';
import './shell.css';

/** Atraso extra para as animações de entrada quando o CRM acabou de ser revelado. */
const IntroContext = createContext(0);
export const useIntroDelay = () => useContext(IntroContext);

export function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const outlet = useOutlet();
  const [intro] = useState<boolean>(() => !!(location.state as { intro?: boolean } | null)?.intro);
  const [revealed, setRevealed] = useState(!intro);

  // Limpa o estado para a revelação não repetir ao recarregar
  useEffect(() => {
    if (intro) navigate(location.pathname, { replace: true, state: null });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <IntroContext.Provider value={intro ? 0.75 : 0}>
      {intro && !revealed && <IntroBackdrop />}
      <motion.div
        className="shell"
        initial={intro ? { clipPath: 'circle(0% at 4% 6%)' } : false}
        animate={{ clipPath: 'circle(160% at 4% 6%)' }}
        transition={{ duration: 1.25, ease: easeInOut, delay: 0.15 }}
        onAnimationComplete={() => setRevealed(true)}
      >
        <div className="frame">
          <div className="frame-bg" aria-hidden />
          <Sidebar introDelay={intro ? 0.55 : 0} />
          <main className="main">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={location.pathname}
                className="page"
                variants={pageVariants}
                initial="initial"
                animate="enter"
                exit="exit"
              >
                {outlet}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </motion.div>
    </IntroContext.Provider>
  );
}
