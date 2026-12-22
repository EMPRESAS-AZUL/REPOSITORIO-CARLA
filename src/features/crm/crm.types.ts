import type { Track } from '../../brain/types';

export type Etapa = {
  id: string;
  nome: string;
  /** Resposta do quiz que trouxe esta etapa, mostrada na revisão. */
  motivo?: string;
  /** Etapa de conclusão: o prazo do card deixa de contar. */
  final?: boolean;
};

export type Area = { id: string; nome: string; etapas: Etapa[] };

/** Desenho do kanban de uma empresa: áreas (abas) e etapas (colunas). */
export type Fluxo = { trilha: Track; areas: Area[] };

/**
 * Card do quadro. No escritório é um cliente ou um serviço dele;
 * na trilha empresa é uma tarefa ou obrigação (DAS, aluguel, folha…).
 */
export type Lead = {
  id: string;
  /** Escritório: nome do cliente. Empresa: título da tarefa. */
  empresa: string;
  /** Escritório: pessoa de contato. Empresa: responsável. */
  contato: string;
  telefone: string;
  email: string;
  regime: string;
  origem: string;
  servico?: string;
  /** Escritório: honorário mensal. Empresa: valor da obrigação. Em reais. */
  honorario: number;
  /** AAAA-MM-DD */
  vencimento?: string;
  observacoes: string;
  /** id da etapa no fluxo */
  etapa: string;
  /** Quando entrou na etapa atual (ISO). */
  etapaDesde: string;
  criadoEm: string;
  /** Registro de exemplo, criado na primeira aprovação do fluxo. */
  exemplo?: boolean;
};

/** Campos editáveis no formulário. */
export type LeadInput = Omit<Lead, 'id' | 'etapaDesde' | 'criadoEm' | 'exemplo'>;
