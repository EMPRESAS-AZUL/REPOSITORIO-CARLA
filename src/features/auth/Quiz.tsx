import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, BrainCircuit, Check, Pencil } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { brain } from '../../brain/brainClient';
import { setAnswer, setNarrativeText, setProgress } from '../../brain/contextStore';
import { STEPS, TRACK_BY_LABEL, formatAnswer, isAnswered, visibleSteps, type Step } from '../../brain/questions';
import type { AnswerValue, ClientContext } from '../../brain/types';
import { useClientContext } from '../../brain/useClientContext';
import { Select } from '../../components/Select';
import { easeOut } from '../../lib/motion';
import { AudioRecorder } from './AudioRecorder';

type Props = {
  clientId: string;
  email: string;
  initialName?: string;
  onStep: (robotLine: string) => void;
  onAnswer: () => void;
  onComplete: (ctx: ClientContext) => void;
};

const maskCnpj = (v: string) =>
  v
    .replace(/\D/g, '')
    .slice(0, 14)
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2');

const IDEAS = [
  { label: 'O que vocês fazem', text: 'O que fazemos: ' },
  { label: 'Quem são os clientes', text: 'Nossos clientes: ' },
  { label: 'O que mais trava', text: 'O que mais trava hoje: ' },
  { label: 'O que espero das agentes', text: 'Espero que as agentes: ' },
];

export function Quiz({ clientId, email, initialName = '', onStep, onAnswer, onComplete }: Props) {
  const ctx = useClientContext(clientId, email);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [text, setText] = useState('');
  const [stepId, setStepId] = useState<string>(STEPS[0].id);
  const [dir, setDir] = useState(1);
  const [releasing, setReleasing] = useState(false);
  const [releaseError, setReleaseError] = useState<string | null>(null);
  const hydrated = useRef(false);
  const firstInput = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

  // Retoma do cache (se a pessoa recarregou no meio do quiz)
  useEffect(() => {
    if (!ctx || hydrated.current) return;
    hydrated.current = true;
    const a = { ...ctx.answers };
    if (!a.contato && initialName) a.contato = { nome: initialName, funcao: '' };
    setAnswers(a);
    setText(ctx.narrative.text);
    if (ctx.progress.stepId && STEPS.some((s) => s.id === ctx.progress.stepId)) setStepId(ctx.progress.stepId);
  }, [ctx, initialName]);

  const track = TRACK_BY_LABEL[String(answers.tipo || '')];
  const steps = useMemo(() => visibleSteps(track), [track]);
  const index = Math.max(0, steps.findIndex((s) => s.id === stepId));
  const step = steps[index];
  const value = answers[step.id];
  const canNext = step.kind === 'narrative' ? true : isAnswered(step, value);
  const total = track ? steps.length : STEPS.filter((s) => !s.track).length + 12;

  useEffect(() => {
    onStep(step.robot);
    if (hydrated.current) setProgress(clientId, step.id);
    if (step.kind === 'text' || step.kind === 'fields' || step.kind === 'narrative') {
      window.setTimeout(() => firstInput.current?.focus(), 450);
    }
  }, [step.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // salva o relato com debounce
  useEffect(() => {
    if (!hydrated.current) return;
    const t = window.setTimeout(() => setNarrativeText(clientId, text), 450);
    return () => clearTimeout(t);
  }, [text, clientId]);

  /** Atualiza a resposta a partir do estado mais recente (cliques rápidos não se perdem). */
  const commit = (id: string, update: AnswerValue | ((prev: AnswerValue | undefined) => AnswerValue)) => {
    setAnswers((a) => {
      const v = typeof update === 'function' ? update(a[id]) : update;
      const t = id === 'tipo' ? TRACK_BY_LABEL[String(v)] : undefined;
      queueMicrotask(() => setAnswer(clientId, id, v, t));
      return { ...a, [id]: v };
    });
  };

  const go = (toIndex: number, d: number) => {
    const target = steps[Math.min(Math.max(0, toIndex), steps.length - 1)];
    setDir(d);
    setStepId(target.id);
  };

  const next = () => {
    if (!canNext) return;
    onAnswer();
    if (step.kind === 'narrative') setNarrativeText(clientId, text);
    // a trilha pode ter mudado: recalcula a lista antes de avançar
    const list = step.id === 'tipo' ? visibleSteps(TRACK_BY_LABEL[String(answers.tipo || '')]) : steps;
    const i = list.findIndex((s) => s.id === step.id);
    setDir(1);
    setStepId(list[Math.min(i + 1, list.length - 1)].id);
  };

  const back = () => index > 0 && go(index - 1, -1);

  const pickSingle = (label: string) => {
    commit(step.id, label);
    onAnswer();
    window.setTimeout(() => {
      const list = step.id === 'tipo' ? visibleSteps(TRACK_BY_LABEL[label]) : steps;
      const i = list.findIndex((s) => s.id === step.id);
      setDir(1);
      setStepId(list[i + 1].id);
    }, 360);
  };

  const toggleMulti = (label: string) => {
    const max = step.max;
    commit(step.id, (prev) => {
      const cur = Array.isArray(prev) ? prev : [];
      if (cur.includes(label)) return cur.filter((x) => x !== label);
      const exclusiva = (l: string) => !!step.options?.find((o) => o.label === l)?.exclusiva;
      if (exclusiva(label)) return [label];
      if (cur.some(exclusiva)) return [label];
      if (max && cur.length >= max) return [...cur.slice(1), label];
      return [...cur, label];
    });
  };

  const setField = (fid: string, v: string) => {
    commit(step.id, (prev) => ({ ...((prev as Record<string, string>) || {}), [fid]: v }));
  };

  const release = async () => {
    setReleasing(true);
    setReleaseError(null);
    try {
      await setNarrativeText(clientId, text);
      const { context } = await brain.release(clientId);
      onAnswer();
      onComplete(context);
    } catch (e) {
      setReleaseError('Não consegui liberar agora. Tente de novo.');
      console.error(e);
      setReleasing(false);
    }
  };

  if (!ctx) return <div className="quiz" />;

  return (
    <div className="quiz">
      <div className="quiz-top">
        <span className="eyebrow">
          Primeiro acesso · {index + 1} de {total}
        </span>
        <div className="quiz-progress" aria-hidden>
          <motion.span
            className="quiz-progress-fill"
            initial={false}
            animate={{ scaleX: (index + 1) / total }}
            transition={{ duration: 0.6, ease: easeOut }}
          />
        </div>
      </div>

      <div className={`quiz-stage is-${step.kind}`}>
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div
            key={step.id}
            className="quiz-step"
            initial={{ opacity: 0, x: dir * 36, filter: 'blur(8px)' }}
            animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, x: dir * -36, filter: 'blur(8px)' }}
            transition={{ duration: 0.42, ease: easeOut }}
          >
            <h2 className="auth-title">{step.title}</h2>
            {step.hint && <p className="auth-sub">{step.hint}</p>}

            {step.kind === 'fields' && (
              <form
                className="quiz-fields"
                onSubmit={(e) => {
                  e.preventDefault();
                  next();
                }}
              >
                {step.fields!.map((f, i) => {
                  const v = ((value as Record<string, string>) || {})[f.id] || '';
                  const Campo = f.options ? 'div' : 'label';
                  return (
                    <Campo key={f.id} className={`field w-${f.width || 'full'}`}>
                      <span className="field-label">
                        {f.label}
                        {f.optional && <em> · opcional</em>}
                      </span>
                      {f.options ? (
                        <Select
                          className="is-campo"
                          label={f.label}
                          placeholder="Selecione"
                          options={f.options}
                          value={v}
                          onChange={(o) => setField(f.id, o)}
                        />
                      ) : (
                        <input
                          ref={i === 0 ? (el) => (firstInput.current = el) : undefined}
                          className="field-input"
                          value={v}
                          placeholder={f.placeholder}
                          inputMode={f.mask === 'cnpj' ? 'numeric' : undefined}
                          onChange={(e) => setField(f.id, f.mask === 'cnpj' ? maskCnpj(e.target.value) : e.target.value)}
                          maxLength={80}
                        />
                      )}
                    </Campo>
                  );
                })}
                <button type="submit" hidden />
              </form>
            )}

            {(step.kind === 'single' || step.kind === 'multi') && (
              <Options step={step} value={value} onPick={step.kind === 'single' ? pickSingle : toggleMulti} />
            )}

            {step.kind === 'narrative' && (
              <div className="narr">
                <div className="narr-ideas">
                  {IDEAS.map((idea) => (
                    <button
                      key={idea.label}
                      type="button"
                      className="chip"
                      onClick={() => {
                        setText((t) => (t.trim() ? `${t.trim()}\n${idea.text}` : idea.text));
                        window.setTimeout(() => {
                          const el = firstInput.current as HTMLTextAreaElement | null;
                          el?.focus();
                          if (el) el.selectionStart = el.selectionEnd = el.value.length;
                        }, 0);
                      }}
                    >
                      + {idea.label}
                    </button>
                  ))}
                </div>
                <div className="narr-box">
                  <textarea
                    ref={(el) => (firstInput.current = el)}
                    className="field-input narr-text"
                    value={text}
                    maxLength={3000}
                    placeholder="Ex.: Somos um escritório com 80 clientes, quase todos do Simples. O maior problema é cobrar os extratos todo mês…"
                    onChange={(e) => setText(e.target.value)}
                  />
                  <span className="narr-count">{text.length}/3000</span>
                </div>
                <AudioRecorder clientId={clientId} audios={ctx.narrative.audios} />
              </div>
            )}

            {step.kind === 'review' && (
              <Review
                steps={steps.filter((s) => s.kind !== 'review')}
                answers={answers}
                ctx={ctx}
                text={text}
                onEdit={(id) => {
                  setDir(-1);
                  setStepId(id);
                }}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="quiz-actions">
        <button type="button" className="btn-ghost" onClick={back} disabled={index === 0 || releasing}>
          <ArrowLeft size={16} /> Voltar
        </button>
        {step.kind === 'review' ? (
          <motion.button type="button" className="btn-primary is-brain" onClick={release} disabled={releasing} whileTap={{ scale: 0.97 }}>
            {releasing ? 'Liberando…' : 'Liberar para o cérebro'}
            <span className="btn-icon">
              <BrainCircuit size={15} />
            </span>
          </motion.button>
        ) : step.kind === 'single' && !value ? (
          <span className="quiz-tip">Escolha uma opção</span>
        ) : (
          <motion.button type="button" className="btn-primary" onClick={next} disabled={!canNext} whileTap={{ scale: 0.97 }}>
            {step.kind === 'narrative' && !text.trim() && ctx.narrative.audios.length === 0 ? 'Pular' : 'Continuar'}
            <span className="btn-icon">
              <ArrowRight size={15} />
            </span>
          </motion.button>
        )}
      </div>
      {releaseError && <p className="field-error">{releaseError}</p>}
    </div>
  );
}

function Options({ step, value, onPick }: { step: Step; value: AnswerValue | undefined; onPick: (l: string) => void }) {
  const multi = step.kind === 'multi';
  const selected = multi ? (Array.isArray(value) ? value : []) : [String(value || '')];
  const withDesc = step.options!.some((o) => o.description);
  const layout = withDesc ? (step.options!.length > 3 ? 'is-grid' : '') : 'is-chips';

  return (
    <>
      {multi && (
        <p className="quiz-multi-hint">
          {step.max ? `${selected.length} de ${step.max}` : `${selected.length} marcada${selected.length === 1 ? '' : 's'}`}
        </p>
      )}
      <motion.div
        className={`quiz-options ${layout}`}
        initial="hidden"
        animate="show"
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.035, delayChildren: 0.06 } } }}
      >
        {step.options!.map((o) => {
          const active = selected.includes(o.label);
          return (
            <motion.button
              key={o.label}
              type="button"
              className={`quiz-option ${active ? 'is-active' : ''}`}
              variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => onPick(o.label)}
              aria-pressed={active}
            >
              <span className="quiz-option-text">
                <strong>{o.label}</strong>
                {o.description && <small>{o.description}</small>}
              </span>
              <span className={`quiz-check ${multi ? 'is-square' : ''}`}>
                <AnimatePresence>
                  {active && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                    >
                      <Check size={12} strokeWidth={3} />
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>
            </motion.button>
          );
        })}
      </motion.div>
    </>
  );
}

function Review({
  steps,
  answers,
  ctx,
  text,
  onEdit,
}: {
  steps: Step[];
  answers: Record<string, AnswerValue>;
  ctx: ClientContext;
  text: string;
  onEdit: (id: string) => void;
}) {
  const audios = ctx.narrative.audios.length;
  return (
    <div className="review">
      <div className="review-id">
        <BrainCircuit size={15} />
        <span>
          ID do cliente <code>{ctx.clientId.slice(0, 8)}</code>
        </span>
        <span className="review-pill">{Object.keys(answers).length} respostas</span>
      </div>
      <ul className="review-list">
        {steps.map((s, i) => (
          <motion.li
            key={s.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.04 * i }}
          >
            <div>
              <small>{s.short}</small>
              <strong>
                {s.kind === 'narrative'
                  ? [text.trim() ? `${text.trim().length} caracteres` : '', audios ? `${audios} áudio${audios > 1 ? 's' : ''}` : '']
                      .filter(Boolean)
                      .join(' · ') || 'Sem relato'
                  : formatAnswer(s, answers[s.id])}
              </strong>
            </div>
            <button type="button" className="review-edit" onClick={() => onEdit(s.id)} aria-label={`Editar ${s.short}`}>
              <Pencil size={12} />
            </button>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}
