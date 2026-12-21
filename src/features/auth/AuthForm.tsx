import { AnimatePresence, motion, useAnimationControls } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { AuthError, signIn, signUp, type User } from '../../services/auth';
import { easeOut } from '../../lib/motion';

type Props = {
  mode: 'signin' | 'signup';
  onSwitch: () => void;
  onSuccess: (user: User, isNew: boolean) => void;
  onPasswordFocus: (focused: boolean) => void;
};

const copy = {
  signin: {
    title: 'Bem-vindo de volta.',
    sub: 'Entre no seu espaço de trabalho.',
    cta: 'Entrar',
    foot: 'Ainda não tem conta?',
    link: 'Criar uma conta',
  },
  signup: {
    title: 'Criar conta',
    sub: 'Vamos começar do jeito certo.',
    cta: 'Criar conta',
    foot: 'Já tem uma conta?',
    link: 'Entrar',
  },
};

const item = {
  hidden: { opacity: 0, y: 14, filter: 'blur(6px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.5, ease: easeOut } },
};

export function AuthForm({ mode, onSwitch, onSuccess, onPasswordFocus }: Props) {
  const c = copy[mode];
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const shake = useAnimationControls();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);
    try {
      const user = mode === 'signin' ? await signIn(email, password) : await signUp(email, password);
      onPasswordFocus(false);
      onSuccess(user, mode === 'signup');
    } catch (err) {
      setError(err instanceof AuthError ? err.message : 'Algo deu errado. Tente de novo.');
      shake.start({ x: [0, -10, 9, -6, 4, 0], transition: { duration: 0.45 } });
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div animate={shake} className="auth-form-wrap">
    <motion.form
      className="auth-form"
      onSubmit={submit}
      initial="hidden"
      animate="show"
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: 0.28 } } }}
      noValidate
    >
      <motion.h2 className="auth-title" variants={item}>{c.title}</motion.h2>
      <motion.p className="auth-sub" variants={item}>{c.sub}</motion.p>

      <motion.label className="field" variants={item}>
        <span className="field-label">E-mail</span>
        <input
          className="field-input"
          type="email"
          autoComplete="email"
          placeholder="voce@empresa.com.br"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </motion.label>

      <motion.label className="field" variants={item}>
        <span className="field-label">Senha</span>
        <span className="field-wrap">
          <input
            className="field-input"
            type={show ? 'text' : 'password'}
            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onFocus={() => onPasswordFocus(!show)}
            onBlur={() => onPasswordFocus(false)}
          />
          <button
            type="button"
            className="field-eye"
            aria-label={show ? 'Ocultar senha' : 'Mostrar senha'}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setShow((s) => {
                onPasswordFocus(s); // se estava visível e vai ocultar, tapa os olhos de novo
                return !s;
              });
            }}
          >
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </span>
        {mode === 'signup' && <span className="field-note">Mínimo de 8 caracteres</span>}
      </motion.label>

      <AnimatePresence>
        {error && (
          <motion.p
            className="auth-error"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>

      <motion.button
        variants={item}
        type="submit"
        className="btn-primary btn-block"
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.98 }}
        disabled={loading}
      >
        <span>{loading ? 'Só um instante…' : c.cta}</span>
        <span className="btn-icon">
          {loading ? <Loader2 size={15} className="spin" /> : <ArrowRight size={15} />}
        </span>
      </motion.button>

      <motion.p className="auth-foot" variants={item}>
        {c.foot}{' '}
        <button type="button" className="link" onClick={onSwitch}>
          {c.link}
        </button>
      </motion.p>
    </motion.form>
    </motion.div>
  );
}
