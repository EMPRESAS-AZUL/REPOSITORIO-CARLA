import { AnimatePresence, motion } from 'framer-motion';
import { Check, ShieldCheck } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Logo, LogoMark } from '../../brand/Logo';
import { Robot, type RobotPose } from '../../brand/Robot';
import { TextReveal } from '../../components/TextReveal';
import { useLiquid, type LiquidSide } from '../../lib/liquid';
import { easeOut } from '../../lib/motion';
import { updateUser, type User } from '../../services/auth';
import { saveProfile } from '../../services/profile';
import { profileFromContext } from '../../brain/brief';
import type { ClientContext } from '../../brain/types';
import { useSession } from '../../services/session';
import { WelcomeTransition } from '../welcome/WelcomeTransition';
import { AuthForm } from './AuthForm';
import { Quiz } from './Quiz';
import './auth.css';

type Mode = 'signin' | 'signup' | 'quiz' | 'done';

const panelCopy: Record<Mode, { title: string; sub: string }> = {
  signin: { title: 'Que bom\nte ver.', sub: 'Seus números em boas mãos.' },
  signup: { title: 'Olá,\nprazer!', sub: 'Sua contabilidade começa aqui.' },
  quiz: { title: 'Vamos nos\nconhecer.', sub: 'Quanto mais eu souber, melhor as agentes trabalham para vocês.' },
  done: { title: 'Tudo\npronto!', sub: 'Preparando o seu espaço…' },
};

export function AuthPage() {
  const { user, setUser } = useSession();
  const navigate = useNavigate();

  // Sessão aberta mas sem quiz → retoma no quiz
  const resumeQuiz = !!user && !user.onboarded;
  const [mode, setMode] = useState<Mode>(resumeQuiz ? 'quiz' : 'signin');
  const [panelSide, setPanelSide] = useState<LiquidSide>('left');
  const [pose, setPose] = useState<RobotPose>('wave');
  const [moving, setMoving] = useState(false);
  const [covering, setCovering] = useState(false);
  const [bubble, setBubble] = useState<string | null>(null);
  const [welcome, setWelcome] = useState<{ name: string; returning: boolean } | null>(null);
  const [returning, setReturning] = useState(false);

  const cardRef = useRef<HTMLDivElement>(null);
  const clipRef = useRef<HTMLDivElement>(null);
  const riderRef = useRef<HTMLDivElement>(null);
  const celebrateTimer = useRef<number>();

  useLiquid({ container: cardRef, clip: clipRef, rider: riderRef, side: panelSide, onMovingChange: setMoving });

  // Já logado e com quiz feito → vai direto para o CRM
  useEffect(() => {
    if (user?.onboarded && !welcome) navigate('/app/diagnostico', { replace: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Aceno de boas-vindas e acenos periódicos
  useEffect(() => {
    if (mode !== 'signin' && mode !== 'signup') return;
    setPose('wave');
    const t1 = window.setTimeout(() => setPose('idle'), 2600);
    const iv = window.setInterval(() => {
      setPose('wave');
      window.setTimeout(() => setPose((p) => (p === 'wave' ? 'idle' : p)), 2400);
    }, 9000);
    return () => {
      clearTimeout(t1);
      clearInterval(iv);
    };
  }, [mode]);

  const formSide: LiquidSide = panelSide === 'left' ? 'right' : 'left';

  const switchMode = () => {
    const next = mode === 'signin' ? 'signup' : 'signin';
    setMode(next);
    setPanelSide(next === 'signup' ? 'right' : 'left');
  };

  const onAuthSuccess = (u: User) => {
    setUser(u);
    setCovering(false);
    if (u.onboarded) {
      // Cliente que já fez o quiz: robô acena e seguimos para o CRM
      setReturning(true);
      setBubble('Que bom te ver de novo!');
      setPose('celebrate');
      setMode('done');
      window.setTimeout(() => setWelcome({ name: firstName(u.name), returning: true }), 1400);
      return;
    }
    // Primeiro acesso: o robô atravessa para o outro lado e começa o quiz
    setMode('quiz');
    setPanelSide((s) => (s === 'left' ? 'right' : 'left'));
  };

  const onQuizStep = useCallback((line: string) => setBubble(line), []);

  const onQuizAnswer = useCallback(() => {
    setPose('celebrate');
    window.clearTimeout(celebrateTimer.current);
    celebrateTimer.current = window.setTimeout(() => setPose('think'), 650);
  }, []);

  const onQuizComplete = (ctx: ClientContext) => {
    if (!user) return;
    const profile = profileFromContext(ctx);
    saveProfile(user.id, profile);
    const updated = updateUser(user.id, { onboarded: true, name: profile.contato || user.name });
    if (updated) setUser(updated);
    setMode('done');
    setBubble('Tudo no cérebro! As agentes já conhecem vocês.');
    window.clearTimeout(celebrateTimer.current);
    setPose('celebrate');
    window.setTimeout(() => setWelcome({ name: firstName(profile.contato || user.name), returning: false }), 1300);
  };

  // Pose efetiva: andar quando o painel se move tem prioridade; tapar os olhos no campo de senha
  const effectivePose: RobotPose = moving ? 'walk' : covering ? 'cover' : mode === 'quiz' && pose !== 'celebrate' ? 'think' : pose;
  const facing = formSide === 'right' ? 'right' : 'left';
  const copy = panelCopy[mode];

  const formContent = (side: LiquidSide) => {
    if (side !== formSide) return null;
    if (mode === 'signin' || mode === 'signup') {
      return (
        <motion.div key={mode} className="half-inner" {...halfMotion}>
          <AuthForm mode={mode} onSwitch={switchMode} onSuccess={onAuthSuccess} onPasswordFocus={setCovering} />
        </motion.div>
      );
    }
    if (mode === 'done' && returning) {
      return (
        <motion.div key="ok" className="half-inner auth-ok" {...halfMotion}>
          <motion.span
            className="auth-ok-icon"
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 16, delay: 0.2 }}
          >
            <Check size={26} strokeWidth={3} />
          </motion.span>
          <h2 className="auth-title">Login confirmado</h2>
          <p className="auth-sub">Abrindo o seu painel…</p>
        </motion.div>
      );
    }
    return (
      <motion.div key="quiz" className="half-inner" {...halfMotion} transition={{ ...halfMotion.transition, delay: 0.55 }}>
        <Quiz
          clientId={user!.id}
          email={user!.email}
          initialName={user && user.name !== user.email.split('@')[0] ? user.name : ''}
          onStep={onQuizStep}
          onAnswer={onQuizAnswer}
          onComplete={onQuizComplete}
        />
      </motion.div>
    );
  };

  return (
    <div className="auth-page">
      <div className="auth-bg" aria-hidden>
        <span className="blob b1" />
        <span className="blob b2" />
        <span className="blob b3" />
      </div>

      <header className="auth-header">
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: easeOut }}>
          <Logo size={30} />
        </motion.div>
        <motion.span
          className="pill"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: easeOut }}
        >
          <ShieldCheck size={14} /> Ambiente seguro
        </motion.span>
      </header>

      <div className="auth-hero">
        <TextReveal
          as="h1"
          className="auth-headline"
          delay={0.15}
          parts={['Contabilidade ', { text: 'viva', className: 'serif-accent' }, { text: '.', className: 'dot-peach' }]}
        />
        <motion.p
          className="auth-tagline"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.6 }}
        >
          Um pouco de movimento muda tudo — inclusive os seus números.
        </motion.p>
      </div>

      <motion.div
        className={`liquid-card ${mode === 'quiz' ? 'is-quiz' : ''}`}
        ref={cardRef}
        initial={{ opacity: 0, y: 30, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.9, delay: 0.25, ease: easeOut }}
      >
        <div className="half half-left">
          <AnimatePresence mode="wait">{formContent('left')}</AnimatePresence>
        </div>
        <div className="half half-right">
          <AnimatePresence mode="wait">{formContent('right')}</AnimatePresence>
        </div>

        {/* Painel líquido */}
        <div className="liquid" ref={clipRef}>
          <div className="liquid-bg" />
          <div className="liquid-rider" ref={riderRef}>
            <span className="sphere s1" />
            <span className="sphere s2" />
            <span className="sphere s3" />

            <div className="panel-brand">
              <LogoMark size={26} color="#1c0b36" eye="#c4b5fd" />
              <span>carla<span className="dot">.</span></span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={mode}
                className="panel-copy"
                initial={{ opacity: 0, y: 14, filter: 'blur(8px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -10, filter: 'blur(8px)' }}
                transition={{ duration: 0.45, ease: easeOut, delay: 0.15 }}
              >
                <h2>
                  {copy.title.split('\n').map((l, i) => (
                    <span key={i}>{l}</span>
                  ))}
                </h2>
                <p>{copy.sub}</p>
              </motion.div>
            </AnimatePresence>

            <div className={`robot-spot ${facing === 'left' ? 'is-flipped' : ''}`}>
              <AnimatePresence>
                {(mode === 'quiz' || mode === 'done') && bubble && !moving && (
                  <motion.div
                    key={bubble}
                    className="bubble"
                    initial={{ opacity: 0, scale: 0.7, y: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.85, y: -4 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 22 }}
                  >
                    {bubble}
                  </motion.div>
                )}
              </AnimatePresence>
              <Robot pose={effectivePose} size={210} facing={facing} />
            </div>
          </div>
        </div>
      </motion.div>

      <p className="auth-legal">Ao continuar você concorda com os Termos de uso e a Política de privacidade.</p>

      <AnimatePresence>
        {welcome && (
          <WelcomeTransition
            name={welcome.name}
            returning={welcome.returning}
            onDone={() => navigate('/app/diagnostico', { state: { intro: true } })}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

const halfMotion = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0, transition: { duration: 0.2 } },
  transition: { duration: 0.4, delay: 0.35 },
};

function firstName(n: string) {
  const s = n.trim().split(/\s+/)[0] || n;
  return s.charAt(0).toUpperCase() + s.slice(1);
}
