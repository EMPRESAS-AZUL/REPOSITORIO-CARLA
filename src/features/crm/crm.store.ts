import { useCallback, useState } from 'react';
import type { EtapaId, Lead, LeadInput } from './crm.types';
import { ETAPAS } from './etapas';

/**
 * Armazenamento LOCAL (provisório) dos clientes do CRM, por usuário.
 * Fica no localStorage até existir um backend; a interface do hook deve ser mantida.
 */
const key = (userId: string) => `carla:crm:${userId}`;

const diasAtras = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();

function exemplos(): Lead[] {
  const base: [string, string, EtapaId, string, string, number, number][] = [
    ['Padaria Exemplo', 'Ana', 'captacao', 'Simples Nacional', 'Instagram', 450, 0],
    ['Studio Exemplo', 'Bruno', 'captacao', 'MEI', 'WhatsApp', 180, 1],
    ['Clínica Exemplo', 'Célia', 'qualificacao', 'Lucro Presumido', 'Indicação', 1200, 3],
    ['Mercado Exemplo', 'Davi', 'proposta', 'Simples Nacional', 'Google', 890, 5],
    ['Oficina Exemplo', 'Elisa', 'migracao', 'Simples Nacional', 'Indicação', 620, 2],
    ['Transportes Exemplo', 'Fábio', 'apuracao', 'Lucro Real', 'Site', 2400, 4],
  ];
  return base.map(([empresa, contato, etapa, regime, origem, honorario, dias]) => ({
    id: crypto.randomUUID(),
    empresa,
    contato,
    etapa,
    regime,
    origem,
    honorario,
    telefone: '',
    email: '',
    observacoes: '',
    etapaDesde: diasAtras(dias),
    criadoEm: diasAtras(dias),
    exemplo: true,
  }));
}

function carregar(userId: string): Lead[] {
  try {
    const raw = localStorage.getItem(key(userId));
    if (raw === null) return exemplos();
    const lista: unknown = JSON.parse(raw);
    if (!Array.isArray(lista)) return [];
    // Etapa desconhecida (coluna removida) volta para o início, para o cliente não sumir do quadro
    return (lista as Lead[]).map((l) => (ETAPAS.some((e) => e.id === l.etapa) ? l : { ...l, etapa: ETAPAS[0].id }));
  } catch {
    return [];
  }
}

/** Move o cliente para a posição `indice` da etapa (índice contado sem o próprio cliente). */
export function mover(leads: Lead[], id: string, etapa: EtapaId, indice: number): Lead[] {
  const atual = leads.find((l) => l.id === id);
  if (!atual) return leads;
  const resto = leads.filter((l) => l.id !== id);
  const movido = atual.etapa === etapa ? atual : { ...atual, etapa, etapaDesde: new Date().toISOString() };
  const seguinte = resto.filter((l) => l.etapa === etapa)[indice];
  const pos = seguinte ? resto.indexOf(seguinte) : resto.length;
  return [...resto.slice(0, pos), movido, ...resto.slice(pos)];
}

export function useCrm(userId: string) {
  const [leads, setLeads] = useState<Lead[]>(() => carregar(userId));
  const [erro, setErro] = useState(false);

  const gravar = useCallback(
    (proximo: Lead[]) => {
      setLeads(proximo);
      try {
        localStorage.setItem(key(userId), JSON.stringify(proximo));
        setErro(false);
      } catch {
        setErro(true);
      }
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
    mover: (id: string, etapa: EtapaId, indice: number) => gravar(mover(leads, id, etapa, indice)),
    excluir: (id: string) => gravar(leads.filter((l) => l.id !== id)),
    limparExemplos: () => gravar(leads.filter((l) => !l.exemplo)),
  };
}
