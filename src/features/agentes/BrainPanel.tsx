import { AnimatePresence, motion } from 'framer-motion';
import { BrainCircuit, ChevronDown, Copy, FileJson, MessageSquareText, Mic } from 'lucide-react';
import { useMemo, useState } from 'react';
import { buildAgentBrief } from '../../brain/brief';
import { useClientContext } from '../../brain/useClientContext';
import { easeOut } from '../../lib/motion';
import { useSession } from '../../services/session';
import { AudioItem } from '../auth/AudioRecorder';

/**
 * Cérebro central — mostra o contexto do cliente (por ID) que as agentes recebem.
 */
export function BrainPanel({ delay = 0 }: { delay?: number }) {
  const { user } = useSession();
  const ctx = useClientContext(user?.id, user?.email);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<'resumo' | 'json'>('resumo');
  const [copied, setCopied] = useState(false);
  const brief = useMemo(() => (ctx ? buildAgentBrief(ctx) : null), [ctx]);

  if (!ctx || !brief) return null;
  const released = ctx.status === 'liberado';
  const nAnswers = Object.keys(ctx.answers).length;

  const copy = async () => {
    await navigator.clipboard.writeText(view === 'json' ? JSON.stringify(brief, null, 2) : brief.resumo);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <motion.section
      className="brain"
      initial={{ opacity: 0, y: 14, filter: 'blur(8px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ delay: delay + 0.15, duration: 0.7, ease: easeOut }}
    >
      <div className="brain-head">
        <span className="brain-orb" aria-hidden>
          <BrainCircuit size={20} />
          <span className="brain-ring" />
          <span className="brain-ring r2" />
        </span>
        <div className="brain-title">
          <div className="brain-title-row">
            <h3>Cérebro central</h3>
            <span className={`brain-status ${released ? 'is-on' : ''}`}>
              <span className="dot" />
              {released ? `Liberado · v${ctx.version}` : 'Rascunho'}
            </span>
          </div>
          <p>
            Contexto do cliente <code>{ctx.clientId.slice(0, 8)}</code>
            {brief.perfil.empresa && <> · {brief.perfil.empresa}</>} · {brief.perfil.tipo}
          </p>
        </div>

        <div className="brain-stats">
          <span>
            <strong>{nAnswers}</strong> respostas
          </span>
          <span>
            <MessageSquareText size={13} /> <strong>{ctx.narrative.text.trim().length}</strong> caracteres
          </span>
          <span>
            <Mic size={13} /> <strong>{ctx.narrative.audios.length}</strong>/3 áudios
          </span>
        </div>

        <button type="button" className="brain-toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          {open ? 'Fechar' : 'Ver briefing'}
          <motion.span animate={{ rotate: open ? 180 : 0 }} style={{ display: 'inline-flex' }}>
            <ChevronDown size={15} />
          </motion.span>
        </button>
      </div>

      {brief.prioridadesAgentes.length > 0 && (
        <div className="brain-tags">
          <small>Agentes começam por</small>
          {brief.prioridadesAgentes.map((p) => (
            <span key={p} className="brain-tag">
              {p}
            </span>
          ))}
          {brief.dores.slice(0, 3).map((d) => (
            <span key={d} className="brain-tag is-pain">
              {d}
            </span>
          ))}
        </div>
      )}

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            className="brain-body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: easeOut }}
          >
            <div className="brain-body-inner">
              <div className="brain-brief">
                <div className="brain-brief-bar">
                  <div className="seg is-small">
                    {(['resumo', 'json'] as const).map((v) => (
                      <button key={v} className={view === v ? 'is-active' : ''} onClick={() => setView(v)}>
                        {view === v && <motion.span layoutId="brain-view" className="seg-bg" />}
                        <span>{v === 'resumo' ? 'Resumo para as agentes' : 'JSON'}</span>
                      </button>
                    ))}
                  </div>
                  <button type="button" className="brain-copy" onClick={copy}>
                    {view === 'json' ? <FileJson size={13} /> : <Copy size={13} />} {copied ? 'Copiado!' : 'Copiar'}
                  </button>
                </div>
                <pre className={`brain-pre ${view === 'json' ? 'is-json' : ''}`}>
                  {view === 'json' ? JSON.stringify(brief, null, 2) : brief.resumo}
                </pre>
              </div>
              {ctx.narrative.audios.length > 0 && (
                <div className="brain-audios">
                  <small>Áudios do cliente</small>
                  {ctx.narrative.audios.map((a, i) => (
                    <AudioItem key={a.id} note={a} index={i} clientId={ctx.clientId} readOnly />
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
