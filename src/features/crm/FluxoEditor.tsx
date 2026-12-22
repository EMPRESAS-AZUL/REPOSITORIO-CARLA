import { motion, Reorder, useDragControls } from 'framer-motion';
import { ArrowLeft, ArrowRight, GripVertical, Plus, RotateCcw, Sparkles, Trash2, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { TextReveal } from '../../components/TextReveal';
import { easeOut } from '../../lib/motion';
import { useIntroDelay } from '../shell/AppShell';
import { fluxoAnterior, lerCards, realocar } from './crm.store';
import type { Area, Etapa, Fluxo } from './crm.types';

type Props = {
  userId: string;
  inicial: Fluxo;
  sugestao: Fluxo;
  /** false quando a pessoa ainda não respondeu o quiz */
  comQuiz: boolean;
  onRascunho: (f: Fluxo) => void;
  /** Devolve false se não conseguiu salvar. */
  onAprovar: (f: Fluxo) => boolean;
  /** Só existe quando já há um fluxo aprovado. */
  onVoltar?: () => void;
};

/** Revisão do fluxo: a empresa ajusta áreas e etapas antes de o quadro ser criado. */
export function FluxoEditor({ userId, inicial, sugestao, comQuiz, onRascunho, onAprovar, onVoltar }: Props) {
  const delay = useIntroDelay();
  const [fluxo, setFluxo] = useState(inicial);
  const [erro, setErro] = useState('');
  const [novo, setNovo] = useState<string | null>(null);
  const raiz = useRef<HTMLDivElement>(null);
  const cards = useMemo(() => lerCards(userId) ?? [], [userId]);
  const anterior = useMemo(() => fluxoAnterior(userId), [userId]);

  const mudar = (areas: Area[]) => {
    const f = { ...fluxo, areas };
    setFluxo(f);
    setErro('');
    onRascunho(f);
  };
  const mudarArea = (id: string, patch: Partial<Area>) => mudar(fluxo.areas.map((a) => (a.id === id ? { ...a, ...patch } : a)));

  // Leva o cursor para o nome do item recém-criado
  useEffect(() => {
    if (novo) raiz.current?.querySelector<HTMLInputElement>(`[data-nome="${novo}"]`)?.focus();
  }, [novo]);

  const novaEtapa = (): Etapa => ({ id: crypto.randomUUID(), nome: '' });
  const addEtapa = (a: Area) => {
    const etapa = novaEtapa();
    mudarArea(a.id, { etapas: [...a.etapas, etapa] });
    setNovo(etapa.id);
  };
  const addArea = () => {
    const area: Area = { id: crypto.randomUUID(), nome: '', etapas: [novaEtapa()] };
    mudar([...fluxo.areas, area]);
    setNovo(area.id);
  };
  const moverArea = (i: number, d: number) => {
    const areas = [...fluxo.areas];
    [areas[i], areas[i + d]] = [areas[i + d], areas[i]];
    mudar(areas);
  };

  const aprovar = () => {
    const limpo: Fluxo = {
      ...fluxo,
      areas: fluxo.areas.map((a) => ({ ...a, nome: a.nome.trim(), etapas: a.etapas.map((x) => ({ ...x, nome: x.nome.trim() })) })),
    };
    const vazio = limpo.areas.flatMap((a) => [a, ...a.etapas]).find((x) => !x.nome);
    if (vazio) {
      setErro('Dê um nome para todas as áreas e etapas.');
      raiz.current?.querySelector<HTMLInputElement>(`[data-nome="${vazio.id}"]`)?.focus();
      return;
    }
    if (!onAprovar(limpo)) setErro('Não foi possível salvar neste navegador. Libere espaço e tente de novo.');
  };

  const total = fluxo.areas.reduce((s, a) => s + a.etapas.length, 0);
  const movidos = realocar(cards.filter((c) => !c.exemplo || onVoltar), fluxo, anterior).filter((l) => cards.find((c) => c.id === l.id)?.etapa !== l.etapa).length;

  return (
    <div className="fluxo" ref={raiz}>
      <header className="page-header">
        <div>
          <TextReveal as="h1" className="page-title" delay={delay + 0.05} speed={0.03} parts={[onVoltar ? 'Personalizar fluxo' : 'Seu fluxo de trabalho']} />
          <motion.p className="page-sub" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: delay + 0.3 }}>
            {onVoltar
              ? 'Renomeie, reordene, adicione ou remova. O quadro só muda quando você salvar.'
              : comQuiz
                ? 'Montei esta sugestão com as suas respostas do quiz. Ajuste o que precisar e aprove para criar o quadro.'
                : 'Não encontrei respostas do quiz neste navegador, então este é o fluxo padrão. Ajuste o que precisar e aprove.'}
          </motion.p>
        </div>
        <div className="crm-tools">
          {onVoltar && <button className="crm-btn-leve" onClick={onVoltar}>Cancelar</button>}
          <button className="crm-btn-leve" onClick={() => mudar(sugestao.areas)}><RotateCcw size={14} /> Refazer sugestão</button>
          <button className="crm-novo" onClick={aprovar}>{onVoltar ? 'Salvar fluxo' : 'Aprovar e criar quadro'}</button>
        </div>
      </header>

      {erro && <p className="crm-erro" role="alert">{erro}</p>}
      {movidos > 0 && (
        <p className="fluxo-aviso" role="status">
          {movidos === 1 ? '1 card está em uma etapa removida e irá' : `${movidos} cards estão em etapas removidas e irão`} para a etapa mais próxima.
        </p>
      )}

      <div className="fluxo-areas">
        {fluxo.areas.map((a, i) => (
          <motion.section
            key={a.id}
            layout="position"
            className="card fluxo-area"
            aria-label={a.nome || 'Nova área'}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: novo === a.id ? 0 : Math.min(i, 6) * 0.05, ease: easeOut, layout: { duration: 0.3, delay: 0 } }}
          >
            <header>
              <input
                data-nome={a.id}
                className="fluxo-nome is-area"
                value={a.nome}
                maxLength={40}
                placeholder="Nome da área"
                aria-label="Nome da área"
                onChange={(ev) => mudarArea(a.id, { nome: ev.target.value })}
              />
              <button className="icon-btn" aria-label={`Mover ${a.nome} para antes`} disabled={i === 0} onClick={() => moverArea(i, -1)}><ArrowLeft size={14} /></button>
              <button className="icon-btn" aria-label={`Mover ${a.nome} para depois`} disabled={i === fluxo.areas.length - 1} onClick={() => moverArea(i, 1)}><ArrowRight size={14} /></button>
              <button className="icon-btn" aria-label={`Remover área ${a.nome}`} disabled={fluxo.areas.length === 1} onClick={() => mudar(fluxo.areas.filter((x) => x.id !== a.id))}><Trash2 size={14} /></button>
            </header>
            <Reorder.Group axis="y" as="ol" className="fluxo-etapas" values={a.etapas} onReorder={(etapas) => mudarArea(a.id, { etapas })}>
              {a.etapas.map((x, n) => (
                <Linha
                  key={x.id}
                  etapa={x}
                  unica={a.etapas.length === 1}
                  onNome={(nome) => mudarArea(a.id, { etapas: a.etapas.map((y) => (y.id === x.id ? { ...y, nome } : y)) })}
                  onRemover={() => mudarArea(a.id, { etapas: a.etapas.filter((y) => y.id !== x.id) })}
                  onMover={(d) => {
                    if (n + d < 0 || n + d >= a.etapas.length) return;
                    const etapas = [...a.etapas];
                    [etapas[n], etapas[n + d]] = [etapas[n + d], etapas[n]];
                    mudarArea(a.id, { etapas });
                  }}
                />
              ))}
            </Reorder.Group>
            <button className="fluxo-add" onClick={() => addEtapa(a)}><Plus size={14} /> Adicionar etapa</button>
          </motion.section>
        ))}
        <button className="fluxo-add is-area" onClick={addArea}><Plus size={16} /> Adicionar área</button>
      </div>
      <p className="fluxo-total tabular">{fluxo.areas.length} {fluxo.areas.length === 1 ? 'área' : 'áreas'} · {total} {total === 1 ? 'etapa' : 'etapas'}</p>
    </div>
  );
}

function Linha({ etapa, unica, onNome, onRemover, onMover }: {
  etapa: Etapa;
  unica: boolean;
  onNome: (n: string) => void;
  onRemover: () => void;
  onMover: (d: number) => void;
}) {
  const controles = useDragControls();
  return (
    <Reorder.Item value={etapa} as="li" className="fluxo-etapa" dragListener={false} dragControls={controles} whileDrag={{ scale: 1.03, boxShadow: '0 18px 34px -16px rgba(76,29,149,.5)', zIndex: 2 }}>
      <button
        type="button"
        className="fluxo-alca"
        aria-label={`Reordenar ${etapa.nome || 'etapa'}: arraste ou use as setas`}
        onPointerDown={(ev) => controles.start(ev)}
        onKeyDown={(ev) => {
          const d = ev.key === 'ArrowUp' ? -1 : ev.key === 'ArrowDown' ? 1 : 0;
          if (!d) return;
          ev.preventDefault();
          onMover(d);
        }}
      >
        <GripVertical size={14} />
      </button>
      <div className="fluxo-etapa-corpo">
        <input data-nome={etapa.id} className="fluxo-nome" value={etapa.nome} maxLength={60} placeholder="Nome da etapa" title={etapa.nome} aria-label="Nome da etapa" onChange={(ev) => onNome(ev.target.value)} />
        {etapa.motivo && <small><Sparkles size={10} /> {etapa.motivo}</small>}
      </div>
      <button type="button" className="icon-btn" aria-label={`Remover ${etapa.nome || 'etapa'}`} disabled={unica} onClick={onRemover}><X size={14} /></button>
    </Reorder.Item>
  );
}
