import { motion } from 'framer-motion';
import { ArrowUpRight, Bookmark, FolderClosed, Layers, PlusCircle, UploadCloud } from 'lucide-react';
import { useState } from 'react';
import { Robot } from '../../brand/Robot';
import { TextReveal } from '../../components/TextReveal';
import { cardIn, easeOut, hoverLift, stagger } from '../../lib/motion';
import { useIntroDelay } from '../shell/AppShell';
import { BrainPanel } from './BrainPanel';
import { AGENTS, RESERVED_SLOTS, STRUCTURE_BLOCKS } from './agents.registry';
import './agentes.css';

const FILTERS = ['Todas', 'Fiscal', 'Contábil', 'Atendimento', 'Financeiro'];
const TONES = ['violet', 'peach', 'lilac', 'lilac', 'violet', 'peach'] as const;

export function AgentesPage() {
  const delay = useIntroDelay();
  const [filter, setFilter] = useState('Todas');
  const slots = Math.max(0, RESERVED_SLOTS - AGENTS.length);

  return (
    <div className="agentes">
      <header className="page-header">
        <div>
          <TextReveal as="h1" className="page-title" delay={delay + 0.05} speed={0.03} parts={['Agentes']} />
          <motion.p className="page-sub" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: delay + 0.3 }}>
            As agentes trabalham a partir do contexto do cliente guardado no cérebro central.
          </motion.p>
        </div>
        <motion.div
          className="agentes-tools"
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: delay + 0.25, duration: 0.5, ease: easeOut }}
        >
          <div className="seg">
            {FILTERS.map((f) => (
              <button key={f} className={filter === f ? 'is-active' : ''} onClick={() => setFilter(f)}>
                {filter === f && <motion.span layoutId="ag-filter" className="seg-bg" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                <span>{f}</span>
              </button>
            ))}
          </div>
          <button className="btn-muted" disabled title="Disponível na etapa de migração">
            <UploadCloud size={15} /> Migrar agentes
          </button>
        </motion.div>
      </header>

      <BrainPanel delay={delay} />

      <div className="agentes-body">
        <motion.div className="slots" initial="hidden" animate="show" variants={stagger(0.06, delay + 0.2)}>
          {Array.from({ length: slots }).map((_, i) => (
            <motion.article key={i} className="card slot" variants={cardIn} whileHover={hoverLift}>
              <div className={`slot-thumb tone-${TONES[i % TONES.length]}`}>
                <span className="badge is-dark slot-tag">Slot {String(i + 1).padStart(2, '0')}</span>
                <div className="slot-robot">
                  <Robot size={92} tone="brand" pose="idle" followCursor={false} />
                </div>
              </div>
              <h3>Agente reservada</h3>
              <div className="slot-foot">
                <span className="slot-meta">
                  <strong>{filter === 'Todas' ? 'A definir' : filter}</strong>
                  <small>Aguardando migração</small>
                </span>
                <span className="slot-actions">
                  <button className="icon-chip" aria-label="Abrir" disabled><ArrowUpRight size={13} /></button>
                  <button className="icon-chip is-violet" aria-label="Fixar" disabled><Bookmark size={13} /></button>
                </span>
              </div>
            </motion.article>
          ))}
        </motion.div>

        <motion.aside
          className="card estrutura"
          initial={{ opacity: 0, x: 24, filter: 'blur(8px)' }}
          animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
          transition={{ delay: delay + 0.45, duration: 0.7, ease: easeOut }}
        >
          <div className="card-head">
            <h3 className="card-title lg">Estrutura</h3>
            <button className="icon-btn" aria-label="Adicionar bloco" disabled><PlusCircle size={16} /></button>
          </div>
          <ul className="estrutura-list">
            {STRUCTURE_BLOCKS.map((b, i) => (
              <motion.li
                key={b.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: delay + 0.6 + i * 0.08 }}
              >
                <span className={`folder tone-${b.tom}`}><FolderClosed size={15} /></span>
                <div className="estrutura-item">
                  <div className="estrutura-row">
                    <strong>{b.nome}</strong>
                    <small>a definir</small>
                  </div>
                  <span className="estrutura-bar">
                    <motion.span
                      className={`estrutura-fill tone-${b.tom}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 0.06 }}
                      transition={{ delay: delay + 0.9 + i * 0.1, duration: 0.8 }}
                    />
                  </span>
                </div>
              </motion.li>
            ))}
          </ul>
          <div className="estrutura-foot">
            <span className="estrutura-count">{AGENTS.length}</span>
            <span>agentes ativas agora</span>
          </div>
        </motion.aside>
      </div>

      <motion.section
        className="reserva"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: delay + 0.75, duration: 0.6, ease: easeOut }}
      >
        <span className="reserva-icon"><Layers size={20} /></span>
        <div>
          <h3>Espaço reservado para estruturar as agentes</h3>
          <p>Serviços, integrações e fluxos de cada agente entram aqui quando a migração do sistema atual for feita.</p>
        </div>
      </motion.section>
    </div>
  );
}
