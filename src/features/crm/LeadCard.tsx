import { CalendarClock, Clock3 } from 'lucide-react';
import type { Track } from '../../brain/types';
import type { Lead } from './crm.types';
import { TEXTOS } from './opcoes';

export const moeda = (v: number) =>
  v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: v % 1 ? 2 : 0 });

function tempoNaEtapa(iso: string) {
  const dias = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000));
  return dias === 0 ? 'hoje' : dias === 1 ? 'há 1 dia' : `há ${dias} dias`;
}

function prazo(data: string, concluida: boolean) {
  const [a, m, d] = data.split('-').map(Number);
  const hoje = new Date();
  const falta = Math.round((new Date(a, m - 1, d).getTime() - new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()).getTime()) / 86_400_000);
  const curta = `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`;
  if (concluida) return { texto: curta, tom: '' };
  if (falta < 0) return { texto: `Venceu ${curta}`, tom: 'is-atraso' };
  if (falta === 0) return { texto: 'Vence hoje', tom: 'is-atraso' };
  return { texto: `Vence ${curta}`, tom: falta <= 3 ? 'is-perto' : '' };
}

export function LeadCard({ lead, trilha, concluida }: { lead: Lead; trilha: Track; concluida: boolean }) {
  const t = TEXTOS[trilha];
  const etiqueta = lead.servico || lead.regime;
  const venc = lead.vencimento ? prazo(lead.vencimento, concluida) : null;
  const pessoa = [lead.contato, lead.origem].filter(Boolean).join(' · ');
  return (
    <>
      {(etiqueta || venc || lead.exemplo) && (
        <span className="kb-card-top">
          <span className="kb-tags">
            {etiqueta && <span className="badge">{etiqueta}</span>}
            {venc && <span className={`badge kb-prazo ${venc.tom}`}><CalendarClock size={11} /> {venc.texto}</span>}
          </span>
          {lead.exemplo && <span className="kb-exemplo">Exemplo</span>}
        </span>
      )}
      <strong className="kb-empresa">{lead.empresa}</strong>
      <span className="kb-contato">{pessoa || `${t.pessoa} não informado`}</span>
      <span className="kb-card-foot">
        <span className="kb-valor tabular">
          {lead.honorario > 0 ? <>{moeda(lead.honorario)}{t.porMes && <small>{t.porMes}</small>}</> : <small>Sem valor</small>}
        </span>
        <span className="kb-tempo" title="Tempo nesta etapa"><Clock3 size={11} /> {tempoNaEtapa(lead.etapaDesde)}</span>
      </span>
    </>
  );
}
