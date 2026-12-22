import { Clock3 } from 'lucide-react';
import type { Lead } from './crm.types';

export const moeda = (v: number) =>
  v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: v % 1 ? 2 : 0 });

function tempoNaEtapa(iso: string) {
  const dias = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000));
  return dias === 0 ? 'hoje' : dias === 1 ? 'há 1 dia' : `há ${dias} dias`;
}

export function LeadCard({ lead }: { lead: Lead }) {
  return (
    <>
      <span className="kb-card-top">
        {lead.regime && <span className="badge">{lead.regime}</span>}
        {lead.exemplo && <span className="kb-exemplo">Exemplo</span>}
      </span>
      <strong className="kb-empresa">{lead.empresa}</strong>
      <span className="kb-contato">{[lead.contato, lead.origem].filter(Boolean).join(' · ') || 'Sem contato'}</span>
      <span className="kb-card-foot">
        <span className="kb-valor tabular">
          {lead.honorario > 0 ? <>{moeda(lead.honorario)}<small>/mês</small></> : <small>Sem honorário</small>}
        </span>
        <span className="kb-tempo" title="Tempo nesta etapa"><Clock3 size={11} /> {tempoNaEtapa(lead.etapaDesde)}</span>
      </span>
    </>
  );
}
