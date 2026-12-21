import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { CompanyProfile } from '../../services/profile';
import { easeOut } from '../../lib/motion';
import { QUIZ } from './quiz.config';

type Props = {
  initialName?: string;
  onStep: (index: number) => void;
  onAnswer: () => void;
  onComplete: (profile: CompanyProfile) => void;
};

const empty: CompanyProfile = { contato: '', empresa: '', regime: '', segmento: '', porte: '', objetivo: '' };

export function Quiz({ initialName = '', onStep, onAnswer, onComplete }: Props) {
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [answers, setAnswers] = useState<CompanyProfile>({ ...empty, contato: initialName });
  const inputRef = useRef<HTMLInputElement>(null);
  const q = QUIZ[index];
  const value = answers[q.id];
  const canNext = value.trim().length > 0;
  const last = index === QUIZ.length - 1;

  useEffect(() => {
    onStep(index);
    if (q.type === 'text') setTimeout(() => inputRef.current?.focus(), 420);
  }, [index]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (v: string) => setAnswers((a) => ({ ...a, [q.id]: v }));

  const next = () => {
    if (!canNext) return;
    onAnswer();
    if (last) {
      onComplete({ ...answers, [q.id]: value.trim() });
      return;
    }
    setDir(1);
    setIndex((i) => i + 1);
  };

  const back = () => {
    if (index === 0) return;
    setDir(-1);
    setIndex((i) => i - 1);
  };

  const pick = (label: string) => {
    set(label);
    onAnswer();
    window.setTimeout(() => {
      if (last) {
        onComplete({ ...answers, [q.id]: label });
      } else {
        setDir(1);
        setIndex((i) => i + 1);
      }
    }, 380);
  };

  return (
    <div className="quiz">
      <div className="quiz-top">
        <span className="eyebrow">Primeiro acesso · {index + 1} de {QUIZ.length}</span>
        <div className="quiz-progress" aria-hidden>
          {QUIZ.map((_, i) => (
            <span key={i} className="quiz-progress-seg">
              <motion.span
                className="quiz-progress-fill"
                initial={false}
                animate={{ scaleX: i < index ? 1 : i === index ? 0.45 : 0 }}
                transition={{ duration: 0.6, ease: easeOut }}
              />
            </span>
          ))}
        </div>
      </div>

      <div className="quiz-stage">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div
            key={q.id}
            custom={dir}
            className="quiz-step"
            initial={{ opacity: 0, x: dir * 36, filter: 'blur(8px)' }}
            animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, x: dir * -36, filter: 'blur(8px)' }}
            transition={{ duration: 0.42, ease: easeOut }}
          >
            <h2 className="auth-title">{q.title}</h2>
            <p className="auth-sub">{q.hint}</p>

            {q.type === 'text' ? (
              <form
                className="quiz-text"
                onSubmit={(e) => {
                  e.preventDefault();
                  next();
                }}
              >
                <input
                  ref={inputRef}
                  className="field-input"
                  value={value}
                  placeholder={q.placeholder}
                  onChange={(e) => set(e.target.value)}
                  maxLength={60}
                />
              </form>
            ) : (
              <motion.div
                className={`quiz-options ${q.options!.length > 4 ? 'is-grid' : ''}`}
                initial="hidden"
                animate="show"
                variants={{ hidden: {}, show: { transition: { staggerChildren: 0.045, delayChildren: 0.08 } } }}
              >
                {q.options!.map((o) => {
                  const active = value === o.label;
                  return (
                    <motion.button
                      key={o.label}
                      type="button"
                      className={`quiz-option ${active ? 'is-active' : ''}`}
                      variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => pick(o.label)}
                    >
                      <span className="quiz-option-text">
                        <strong>{o.label}</strong>
                        {o.description && <small>{o.description}</small>}
                      </span>
                      <span className="quiz-check">
                        <AnimatePresence>
                          {active && (
                            <motion.span
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              exit={{ scale: 0 }}
                              transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                            >
                              <Check size={13} strokeWidth={3} />
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </span>
                    </motion.button>
                  );
                })}
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="quiz-actions">
        <button type="button" className="btn-ghost" onClick={back} disabled={index === 0}>
          <ArrowLeft size={16} /> Voltar
        </button>
        {q.type === 'text' || value ? (
          <motion.button
            type="button"
            className="btn-primary"
            onClick={next}
            disabled={!canNext}
            whileTap={{ scale: 0.97 }}
          >
            {last ? 'Concluir' : 'Continuar'} <span className="btn-icon"><ArrowRight size={15} /></span>
          </motion.button>
        ) : (
          <span className="quiz-tip">Escolha uma opção</span>
        )}
      </div>
    </div>
  );
}
