import { useCallback, useState } from 'react';
import type { Fluxo, Lead, LeadInput } from './crm.types';
import { gerarFluxo } from './gerarFluxo';

/**
 * Armazenamento LOCAL (provisório) do CRM, por usuário:
 *  - carla:crm:<id>   → cards
 *  - carla:fluxo:<id> → fluxo aprovado e rascunho da revisão
 * Fica no localStorage até existir um backend; a interface deve ser mantida.
 */
const chaveCards = (userId: string) => `carla:crm:${userId}`;
const chaveFluxo = (userId: string) => `carla:fluxo:${userId}`;

type FluxoSalvo = { aprovado: Fluxo | null; rascunho: Fluxo | null };

const etapasDe = (f: Fluxo) => f.areas.flatMap((a) => a.etapas);
const valido = (f: unknown): f is Fluxo => {
  const areas = (f as Fluxo | null)?.areas;
  return Array.isArray(areas) && areas.length > 0 && areas.every((a) => Array.isArray(a.etapas));
};

export function lerFluxo(userId: string): FluxoSalvo {
  try {
    const s = JSON.parse(localStorage.getItem(chaveFluxo(userId)) || '{}') as Partial<FluxoSalvo>;
    return { aprovado: valido(s.aprovado) ? s.aprovado : null, rascunho: valido(s.rascunho) ? s.rascunho : null };
  } catch {
    return { aprovado: null, rascunho: null };
  }
}

/** Devolve false se o navegador não deixou salvar. */
export function gravarFluxo(userId: string, dados: FluxoSalvo): boolean {
  try {
    localStorage.setItem(chaveFluxo(userId), JSON.stringify(dados));
    return true;
  } catch {
    return false;
  }
}

/** Cards salvos, ou null se o quadro nunca foi usado. */
export function lerCards(userId: string): Lead[] | null {
  try {
    const raw = localStorage.getItem(chaveCards(userId));
    if (raw === null) return null;
    const lista: unknown = JSON.parse(raw);
    return Array.isArray(lista) ? (lista as Lead[]) : [];
  } catch {
    return [];
  }
}

function gravarCards(userId: string, leads: Lead[]): boolean {
  try {
    localStorage.setItem(chaveCards(userId), JSON.stringify(leads));
    return true;
  } catch {
    return false;
  }
}

/* ---------------------------------------------------------- troca de fluxo */

/**
 * Leva os cards de etapas que deixaram de existir para a mais próxima:
 * primeiro a anterior na mesma área, depois a seguinte, por fim o início do quadro.
 */
export function realocar(leads: Lead[], novo: Fluxo, anterior: Fluxo): Lead[] {
  const existe = new Set(etapasDe(novo).map((x) => x.id));
  const inicio = etapasDe(novo)[0].id;
  const destino = (id: string) => {
    const etapas = anterior.areas.find((a) => a.etapas.some((x) => x.id === id))?.etapas ?? [];
    const i = etapas.findIndex((x) => x.id === id);
    const perto = [...etapas.slice(0, Math.max(0, i)).reverse(), ...etapas.slice(i + 1)];
    return perto.find((x) => existe.has(x.id))?.id ?? inicio;
  };
  return leads.map((l) => (existe.has(l.etapa) ? l : { ...l, etapa: destino(l.etapa), etapaDesde: new Date().toISOString() }));
}

/** Antes dos fluxos personalizados, todo quadro usava as etapas padrão do escritório. */
export const fluxoAnterior = (userId: string) => lerFluxo(userId).aprovado ?? gerarFluxo({}, 'escritorio');

/** Aprova o fluxo, ajusta os cards e cria os exemplos no primeiro uso. */
export function aprovarFluxo(userId: string, novo: Fluxo): boolean {
  const primeira = !lerFluxo(userId).aprovado;
  let cards = lerCards(userId);
  if (cards === null) cards = exemplos(novo);
  else if (primeira && cards.some((l) => l.exemplo)) {
    // Exemplos do quadro antigo podem não combinar com a trilha
    const reais = cards.filter((l) => !l.exemplo);
    cards = reais.length ? reais : exemplos(novo);
  }
  const ajustados = realocar(cards, novo, fluxoAnterior(userId));
  return gravarCards(userId, ajustados) && gravarFluxo(userId, { aprovado: novo, rascunho: null });
}

const dia = (n: number) => new Date(Date.now() + n * 86_400_000);
const dataLocal = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function exemplos(fluxo: Fluxo): Lead[] {
  type Base = Partial<Lead> & { empresa: string; ref: string; dias: number };
  const escritorio: Base[] = [
    { ref: 'comercial', empresa: 'Padaria Exemplo', contato: 'Ana', regime: 'Simples Nacional', origem: 'Instagram', honorario: 450, dias: 0 },
    { ref: 'comercial', etapa: 'qualificacao', empresa: 'Clínica Exemplo', contato: 'Célia', regime: 'Lucro Presumido', origem: 'Indicação', honorario: 1200, dias: 3 },
    { ref: 'comercial', etapa: 'proposta', empresa: 'Mercado Exemplo', contato: 'Davi', regime: 'Simples Nacional', origem: 'Google', honorario: 890, dias: 5 },
    { ref: 'implantacao', empresa: 'Oficina Exemplo', contato: 'Elisa', regime: 'Simples Nacional', origem: 'Indicação', honorario: 620, dias: 2 },
    { ref: 'rotina', empresa: 'Transportes Exemplo', contato: 'Fábio', regime: 'Lucro Presumido', origem: 'Site', honorario: 2400, dias: 4 },
    { ref: 'dp', empresa: 'Folha da Clínica Exemplo', contato: 'Célia', servico: 'Departamento pessoal', dias: 1 },
    { ref: 'societario', empresa: 'Abertura da Loja Exemplo', contato: 'Gil', servico: 'Societário', dias: 2 },
    { ref: 'bpo', empresa: 'Financeiro do Mercado Exemplo', contato: 'Davi', servico: 'BPO financeiro', dias: 1 },
    { ref: 'irpf', empresa: 'IRPF de cliente exemplo', contato: 'Helena', servico: 'IRPF', dias: 0 },
  ];
  const empresa: Base[] = [
    { ref: 'impostos', empresa: 'Guia mensal de imposto', honorario: 1380, vencimento: dataLocal(dia(12)), dias: 1 },
    { ref: 'pagar', empresa: 'Aluguel', honorario: 3200, vencimento: dataLocal(dia(6)), dias: 0 },
    { ref: 'pagar', empresa: 'Internet e telefone', honorario: 289.9, vencimento: dataLocal(dia(9)), dias: 2 },
    { ref: 'receber', empresa: 'Fatura do cliente exemplo', honorario: 4500, vencimento: dataLocal(dia(10)), dias: 0 },
    { ref: 'notas', empresa: 'Nota do pedido exemplo', honorario: 760, dias: 0 },
    { ref: 'folha', empresa: 'Folha do mês', vencimento: dataLocal(dia(15)), dias: 1 },
    { ref: 'certidoes', empresa: 'Alvará de funcionamento', vencimento: dataLocal(dia(40)), dias: 0 },
  ];
  return (fluxo.trilha === 'empresa' ? empresa : escritorio).flatMap(({ ref, dias, ...b }) => {
    const area = fluxo.areas.find((a) => a.id === ref);
    if (!area) return [];
    const desde = dia(-dias).toISOString();
    return [{
      contato: '', telefone: '', email: '', regime: '', origem: '', honorario: 0, observacoes: '',
      ...b,
      id: crypto.randomUUID(),
      etapa: area.etapas.find((x) => x.id === b.etapa)?.id ?? area.etapas[0].id,
      etapaDesde: desde,
      criadoEm: desde,
      exemplo: true,
    }];
  });
}

/* ------------------------------------------------------------------ cards */

/** Move o card para a posição `indice` da etapa (índice contado sem o próprio card). */
export function mover(leads: Lead[], id: string, etapa: string, indice: number): Lead[] {
  const atual = leads.find((l) => l.id === id);
  if (!atual) return leads;
  const resto = leads.filter((l) => l.id !== id);
  const movido = atual.etapa === etapa ? atual : { ...atual, etapa, etapaDesde: new Date().toISOString() };
  const seguinte = resto.filter((l) => l.etapa === etapa)[indice];
  const pos = seguinte ? resto.indexOf(seguinte) : resto.length;
  return [...resto.slice(0, pos), movido, ...resto.slice(pos)];
}

export function useCrm(userId: string, fluxo: Fluxo) {
  // Etapa desconhecida volta para o início, para o card não sumir do quadro
  const [leads, setLeads] = useState<Lead[]>(() => realocar(lerCards(userId) ?? [], fluxo, fluxo));
  const [erro, setErro] = useState(false);

  const gravar = useCallback(
    (proximo: Lead[]) => {
      setLeads(proximo);
      setErro(!gravarCards(userId, proximo));
    },
    [userId],
  );

  return {
    leads,
    erro,
    criar: (dados: LeadInput) => {
      const agora = new Date().toISOString();
      gravar([{ ...dados, id: crypto.randomUUID(), criadoEm: agora, etapaDesde: agora }, ...leads]);
    },
    editar: (id: string, dados: LeadInput) => {
      const atual = leads.find((l) => l.id === id);
      if (!atual) return;
      const editados = leads.map((l) => (l.id === id ? { ...l, ...dados, etapa: l.etapa } : l));
      gravar(atual.etapa === dados.etapa ? editados : mover(editados, id, dados.etapa, 0));
    },
    mover: (id: string, etapa: string, indice: number) => gravar(mover(leads, id, etapa, indice)),
    excluir: (id: string) => gravar(leads.filter((l) => l.id !== id)),
    limparExemplos: () => gravar(leads.filter((l) => !l.exemplo)),
  };
}
