import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Plus, Search } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { TextReveal } from '../../components/TextReveal';
import { cardIn, easeOut, stagger } from '../../lib/motion';
import { useSession } from '../../services/session';
import { useIntroDelay } from '../shell/AppShell';
import { useCrm } from './crm.store';
import type { EtapaId, FaseId, Lead } from './crm.types';
import { ETAPAS, FASES } from './etapas';
import { LeadCard, moeda } from './LeadCard';
import { LeadModal } from './LeadModal';
import { useCardDrag } from './useCardDrag';
import { useEdgeScroll } from './useEdgeScroll';
import './crm.css';

const semAcento = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

type Modal = { lead: Lead | null; etapa: EtapaId };

export function CrmPage() {
  const { user } = useSession();
  // A rota já exige login; a chave recarrega o quadro se o usuário mudar
  return user ? <Quadro key={user.id} userId={user.id} /> : null;
}

function Quadro({ userId }: { userId: string }) {
  const delay = useIntroDelay();
  const { leads, erro, criar, editar, mover, excluir, limparExemplos } = useCrm(userId);
  const [busca, setBusca] = useState('');
  const [modal, setModal] = useState<Modal | null>(null);
  const [fase, setFase] = useState<FaseId>('comercial');
  const [bordas, setBordas] = useState({ esq: false, dir: true });
  const board = useRef<HTMLDivElement>(null);

  const termo = semAcento(busca.trim());
  const visivel = (l: Lead) => !termo || semAcento(`${l.empresa} ${l.contato} ${l.telefone} ${l.email}`).includes(termo);

  const drag = useCardDrag(board, (id, etapa, indice) => {
    // Com a busca ativa, o índice visível é convertido para a posição real na coluna
    const coluna = leads.filter((l) => l.etapa === etapa && l.id !== id);
    const seguinte = coluna.filter(visivel)[indice];
    mover(id, etapa, seguinte ? coluna.indexOf(seguinte) : coluna.length);
  });
  const { arraste, fantasma, localizar, posicionar } = drag;

  useEdgeScroll(board, { pausado: modal !== null, arrastando: drag.ativo, aoRolar: localizar });

  // Posiciona a cópia flutuante antes do primeiro quadro na tela
  useLayoutEffect(() => {
    if (arraste) posicionar();
  }, [arraste, posicionar]);

  const medir = useCallback(() => {
    const el = board.current;
    if (!el) return;
    const esq = el.scrollLeft > 4;
    const dir = el.scrollLeft < el.scrollWidth - el.clientWidth - 4;
    setBordas((b) => (b.esq === esq && b.dir === dir ? b : { esq, dir }));
    // Fase da primeira coluna visível; no fim do quadro, a última
    const inicio = el.getBoundingClientRect().left;
    const colunas = Array.from(el.querySelectorAll<HTMLElement>('[data-etapa]'));
    const i = dir ? colunas.findIndex((c) => c.getBoundingClientRect().right > inicio + 60) : ETAPAS.length - 1;
    if (i >= 0) setFase(ETAPAS[i].fase);
  }, []);

  useEffect(() => {
    medir();
    window.addEventListener('resize', medir);
    return () => window.removeEventListener('resize', medir);
  }, [medir]);

  const irPara = (id: FaseId) => {
    const el = board.current;
    const etapa = ETAPAS.find((e) => e.fase === id);
    const col = el?.querySelector<HTMLElement>(`[data-etapa="${etapa?.id}"]`);
    if (!el || !col) return;
    const suave = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({
      left: el.scrollLeft + col.getBoundingClientRect().left - el.getBoundingClientRect().left - 4,
      behavior: suave ? 'smooth' : 'auto',
    });
  };

  const total = leads.reduce((s, l) => s + l.honorario, 0);
  const arrastado = arraste && leads.find((l) => l.id === arraste.id);
  const temExemplos = leads.some((l) => l.exemplo);

  return (
    <div className="crm">
      <header className="page-header">
        <div>
          <TextReveal as="h1" className="page-title" delay={delay + 0.05} speed={0.03} parts={['CRM']} />
          <motion.p className="page-sub" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: delay + 0.3 }}>
            {leads.length} {leads.length === 1 ? 'cliente' : 'clientes'} no quadro · {moeda(total)} em honorários por mês
            {temExemplos && <button className="crm-limpar" onClick={limparExemplos}>Remover exemplos</button>}
          </motion.p>
        </div>
        <motion.div
          className="crm-tools"
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: delay + 0.25, duration: 0.5, ease: easeOut }}
        >
          <label className="crm-busca">
            <Search size={15} />
            <input type="search" placeholder="Buscar cliente" aria-label="Buscar cliente" value={busca} onChange={(e) => setBusca(e.target.value)} />
          </label>
          <button className="crm-novo" onClick={() => setModal({ lead: null, etapa: 'captacao' })}>
            <Plus size={16} /> Novo lead
          </button>
        </motion.div>
      </header>

      <div className="seg crm-fases" role="group" aria-label="Ir para a fase">
        {FASES.map((f) => (
          <button key={f.id} className={fase === f.id ? 'is-active' : ''} aria-pressed={fase === f.id} onClick={() => irPara(f.id)}>
            {fase === f.id && <motion.span layoutId="crm-fase" className="seg-bg" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
            <span>{f.nome}</span>
          </button>
        ))}
      </div>

      {erro && <p className="crm-erro" role="alert">Não foi possível salvar neste navegador. As últimas alterações podem se perder ao fechar.</p>}

      <div className="kb-wrap">
        <motion.div ref={board} className="kb" onScroll={medir} initial="hidden" animate="show" variants={stagger(0.05, delay + 0.2)}>
          {ETAPAS.map((etapa, n) => {
            const daEtapa = leads.filter((l) => l.etapa === etapa.id);
            const cards = daEtapa.filter(visivel);
            const alvo = arraste?.etapa === etapa.id;
            const soma = daEtapa.reduce((s, l) => s + l.honorario, 0);
            const vaga = arraste && <div key="vaga" className="kb-vaga" style={{ height: arraste.altura }} />;
            let pos = 0;
            return (
              <motion.section
                key={etapa.id}
                data-etapa={etapa.id}
                className={`kb-col fase-${etapa.fase} ${alvo ? 'is-alvo' : ''}`}
                variants={cardIn}
                aria-label={etapa.nome}
              >
                <header className="kb-col-head">
                  <span className="kb-num tabular">{n + 1}</span>
                  <div className="kb-col-nome">
                    <h2>{etapa.nome}</h2>
                    <small className="tabular">{soma > 0 ? `${moeda(soma)}/mês` : 'Sem honorários'}</small>
                  </div>
                  <span className="kb-qtd tabular">{cards.length}</span>
                  <button className="icon-btn" aria-label={`Adicionar em ${etapa.nome}`} onClick={() => setModal({ lead: null, etapa: etapa.id })}>
                    <Plus size={15} />
                  </button>
                </header>
                <div className="kb-lista">
                  {cards.map((lead, i) => {
                    const oculto = arraste?.id === lead.id;
                    const antes = alvo && !oculto && pos === arraste.indice;
                    if (!oculto) pos++;
                    return [
                      antes && vaga,
                      <button
                        key={lead.id}
                        type="button"
                        data-lead={lead.id}
                        className="kb-card"
                        style={oculto ? { display: 'none' } : undefined}
                        onPointerDown={(e) => drag.iniciar(e, lead.id, etapa.id, i)}
                        onClick={() => !drag.arrastou.current && setModal({ lead, etapa: etapa.id })}
                        onContextMenu={(e) => drag.ativo.current && e.preventDefault()}
                      >
                        <LeadCard lead={lead} />
                      </button>,
                    ];
                  })}
                  {alvo && arraste.indice >= pos && vaga}
                  {!arraste && cards.length === 0 && <p className="kb-vazio">{termo ? 'Nada encontrado' : 'Arraste um card para cá'}</p>}
                </div>
              </motion.section>
            );
          })}
        </motion.div>
        <span className={`kb-borda is-esq ${bordas.esq ? 'is-on' : ''}`} aria-hidden><ChevronLeft size={18} /></span>
        <span className={`kb-borda is-dir ${bordas.dir ? 'is-on' : ''}`} aria-hidden><ChevronRight size={18} /></span>
      </div>

      {arraste && arrastado && createPortal(
        <div ref={fantasma} className="kb-fantasma" style={{ width: arraste.largura }} aria-hidden>
          <div className="kb-card"><LeadCard lead={arrastado} /></div>
        </div>,
        document.body,
      )}

      <AnimatePresence>
        {modal && (
          <LeadModal
            key={modal.lead?.id ?? 'novo'}
            lead={modal.lead}
            etapaInicial={modal.etapa}
            onFechar={() => setModal(null)}
            onSalvar={(dados) => {
              if (modal.lead) editar(modal.lead.id, dados);
              else criar(dados);
              setModal(null);
            }}
            onExcluir={() => {
              if (modal.lead) excluir(modal.lead.id);
              setModal(null);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
