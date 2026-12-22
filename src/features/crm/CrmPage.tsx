import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Plus, Search, Workflow } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { getContext } from '../../brain/contextStore';
import { TRACK_BY_LABEL } from '../../brain/questions';
import { TextReveal } from '../../components/TextReveal';
import { easeOut } from '../../lib/motion';
import { useSession } from '../../services/session';
import { useIntroDelay } from '../shell/AppShell';
import { aprovarFluxo, gravarFluxo, lerFluxo, useCrm } from './crm.store';
import type { Fluxo, Lead } from './crm.types';
import { FluxoEditor } from './FluxoEditor';
import { gerarFluxo } from './gerarFluxo';
import { LeadCard, moeda } from './LeadCard';
import { LeadModal } from './LeadModal';
import { TEXTOS } from './opcoes';
import { useCardDrag } from './useCardDrag';
import { useEdgeScroll } from './useEdgeScroll';
import './crm.css';

const semAcento = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const corresponde = (l: Lead, termo: string) => semAcento(`${l.empresa} ${l.contato} ${l.telefone} ${l.email} ${l.servico ?? ''}`).includes(termo);

const ABRIR_AREA = 350; // ms com o card sobre o nome da área até ela abrir

type Modal = { lead: Lead | null; etapa: string };

export function CrmPage() {
  const { user } = useSession();
  // A rota já exige login; a chave recarrega o quadro se o usuário mudar
  return user ? <Crm key={user.id} userId={user.id} /> : null;
}

/** Sem fluxo aprovado, mostra a revisão da sugestão; depois, o quadro. */
function Crm({ userId }: { userId: string }) {
  const [salvo, setSalvo] = useState(() => lerFluxo(userId));
  const [editando, setEditando] = useState(false);
  const [quiz, setQuiz] = useState<{ sugestao: Fluxo; respondido: boolean } | null>(null);

  useEffect(() => {
    let vivo = true;
    getContext(userId)
      .then((ctx) => {
        const trilha = ctx.track ?? TRACK_BY_LABEL[String(ctx.answers.tipo ?? '')];
        return { sugestao: gerarFluxo(ctx.answers, trilha), respondido: !!trilha };
      })
      .catch(() => ({ sugestao: gerarFluxo({}), respondido: false })) // navegador sem IndexedDB
      .then((q) => vivo && setQuiz(q));
    return () => {
      vivo = false;
    };
  }, [userId]);

  if (salvo.aprovado && !editando) return <Quadro userId={userId} fluxo={salvo.aprovado} onPersonalizar={() => setEditando(true)} />;
  if (!quiz) return null;

  const { aprovado } = salvo;
  return (
    <FluxoEditor
      userId={userId}
      inicial={aprovado ?? salvo.rascunho ?? quiz.sugestao}
      sugestao={quiz.sugestao}
      comQuiz={quiz.respondido}
      // O rascunho só é guardado na primeira revisão; depois, "Cancelar" descarta
      onRascunho={(f) => !aprovado && gravarFluxo(userId, { aprovado: null, rascunho: f })}
      onAprovar={(f) => {
        if (!aprovarFluxo(userId, f)) return false;
        setSalvo({ aprovado: f, rascunho: null });
        setEditando(false);
        return true;
      }}
      onVoltar={aprovado ? () => setEditando(false) : undefined}
    />
  );
}

function Quadro({ userId, fluxo, onPersonalizar }: { userId: string; fluxo: Fluxo; onPersonalizar: () => void }) {
  const t = TEXTOS[fluxo.trilha];
  const etapas = fluxo.areas.flatMap((a) => a.etapas.map((e) => ({ ...e, fase: a.id })));
  const faseDe = (id: string) => etapas.find((e) => e.id === id)?.fase ?? fluxo.areas[0].id;
  const delay = useIntroDelay();
  const { leads, erro, criar, editar, mover, excluir, limparExemplos } = useCrm(userId, fluxo);
  const [busca, setBusca] = useState('');
  const [modal, setModal] = useState<Modal | null>(null);
  const [fase, setFase] = useState(fluxo.areas[0].id);
  const [bordas, setBordas] = useState({ esq: false, dir: true });
  const board = useRef<HTMLDivElement>(null);

  const termo = semAcento(busca.trim());
  const visivel = (l: Lead) => !termo || corresponde(l, termo);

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
  }, []);

  useEffect(() => {
    medir();
    window.addEventListener('resize', medir);
    return () => window.removeEventListener('resize', medir);
  }, [medir]);

  // Troca de área: volta ao início, refaz as medidas e, se houver card no ar, acha a nova posição
  useLayoutEffect(() => {
    if (board.current) board.current.scrollLeft = 0;
    medir();
    localizar();
  }, [fase, medir, localizar]);

  // Card arrastado e parado sobre o nome de uma área abre essa área
  const arrastando = arraste !== null;
  useEffect(() => {
    if (!arrastando) return;
    let timer = 0;
    let sobre: string | null = null;
    const move = (e: PointerEvent) => {
      const aba = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-fase]')?.dataset.fase ?? null;
      if (aba === sobre) return;
      sobre = aba;
      clearTimeout(timer);
      if (aba) timer = window.setTimeout(() => setFase(aba), ABRIR_AREA);
    };
    window.addEventListener('pointermove', move);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pointermove', move);
    };
  }, [arrastando]);

  const buscar = (texto: string) => {
    setBusca(texto);
    const t = semAcento(texto.trim());
    if (!t) return;
    // Sem resultado na área aberta: vai para a primeira área que tiver
    const areas = leads.filter((l) => corresponde(l, t)).map((l) => faseDe(l.etapa));
    if (areas.length && !areas.includes(fase)) setFase(fluxo.areas.find((f) => areas.includes(f.id))!.id);
  };

  // Lead novo entra no início do funil; tarefa nova, no início da área aberta
  const inicial = fluxo.trilha === 'empresa' ? etapas.find((e) => e.fase === fase)!.id : etapas[0].id;
  const total = leads.reduce((s, l) => s + l.honorario, 0);
  const arrastado = arraste && leads.find((l) => l.id === arraste.id);
  const temExemplos = leads.some((l) => l.exemplo);

  return (
    <div className="crm">
      <header className="page-header">
        <div>
          <TextReveal as="h1" className="page-title" delay={delay + 0.05} speed={0.03} parts={['CRM']} />
          <motion.p className="page-sub" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: delay + 0.3 }}>
            {leads.length} {leads.length === 1 ? t.um : t.varios} no quadro · {moeda(total)} {t.soma}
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
            <input type="search" placeholder={t.buscar} aria-label={t.buscar} value={busca} onChange={(e) => buscar(e.target.value)} />
          </label>
          <button className="crm-btn-leve" onClick={onPersonalizar}>
            <Workflow size={15} /> Personalizar fluxo
          </button>
          <button className="crm-novo" onClick={() => setModal({ lead: null, etapa: inicial })}>
            <Plus size={16} /> {t.novo}
          </button>
        </motion.div>
      </header>

      <div className="seg crm-fases" role="group" aria-label="Área">
        {fluxo.areas.map((f) => (
          <button key={f.id} data-fase={f.id} className={fase === f.id ? 'is-active' : ''} aria-pressed={fase === f.id} onClick={() => setFase(f.id)}>
            {fase === f.id && <motion.span layoutId="crm-fase" className="seg-bg" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
            <span>{f.nome}</span>
          </button>
        ))}
      </div>

      {erro && <p className="crm-erro" role="alert">Não foi possível salvar neste navegador. As últimas alterações podem se perder ao fechar.</p>}

      <div className="kb-wrap">
        <div ref={board} className="kb" onScroll={medir}>
          {etapas.map((etapa) => {
            const daEtapa = leads.filter((l) => l.etapa === etapa.id);
            const cards = daEtapa.filter(visivel);
            const alvo = arraste?.etapa === etapa.id;
            const soma = daEtapa.reduce((s, l) => s + l.honorario, 0);
            const vaga = arraste && <div key="vaga" className="kb-vaga" style={{ height: arraste.altura }} />;
            let pos = 0;
            return (
              // As colunas das outras áreas ficam ocultas, e não removidas, para um arraste em curso não se perder
              <section
                key={etapa.id}
                data-etapa={etapa.id}
                hidden={etapa.fase !== fase}
                className={`kb-col ${alvo ? 'is-alvo' : ''}`}
                aria-label={etapa.nome}
              >
                <header className="kb-col-head">
                  <div className="kb-col-nome">
                    <h2>{etapa.nome}</h2>
                    <small className="tabular">{soma > 0 ? `${moeda(soma)}${t.porMes}` : t.semValor}</small>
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
                        <LeadCard lead={lead} trilha={fluxo.trilha} concluida={!!etapa.final} />
                      </button>,
                    ];
                  })}
                  {alvo && arraste.indice >= pos && vaga}
                  {!arraste && cards.length === 0 && <p className="kb-vazio">{termo ? 'Nada encontrado' : 'Arraste um card para cá'}</p>}
                </div>
              </section>
            );
          })}
        </div>
        <span className={`kb-borda is-esq ${bordas.esq ? 'is-on' : ''}`} aria-hidden><ChevronLeft size={18} /></span>
        <span className={`kb-borda is-dir ${bordas.dir ? 'is-on' : ''}`} aria-hidden><ChevronRight size={18} /></span>
      </div>

      {arraste && arrastado && createPortal(
        <div ref={fantasma} className="kb-fantasma" style={{ width: arraste.largura }} aria-hidden>
          <div className="kb-card"><LeadCard lead={arrastado} trilha={fluxo.trilha} concluida={!!etapas.find((e) => e.id === arrastado.etapa)?.final} /></div>
        </div>,
        document.body,
      )}

      <AnimatePresence>
        {modal && (
          <LeadModal
            key={modal.lead?.id ?? 'novo'}
            fluxo={fluxo}
            lead={modal.lead}
            etapaInicial={modal.etapa}
            onFechar={() => setModal(null)}
            onSalvar={(dados) => {
              if (modal.lead) editar(modal.lead.id, dados);
              else criar(dados);
              setFase(faseDe(dados.etapa));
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
