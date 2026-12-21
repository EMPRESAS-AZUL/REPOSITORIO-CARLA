/**
 * Registro das agentes de IA da Carla.
 *
 * As agentes já existem em outro sistema e serão migradas para cá.
 * Quando a migração for estruturada, cada agente entra nesta lista
 * e a página /app/agentes passa a mostrá-la no lugar de um slot reservado.
 */

export type AgentStatus = 'ativa' | 'pausada' | 'em-migracao';

export type AgentService = {
  id: string;
  nome: string;
  descricao?: string;
};

export type AgentDefinition = {
  id: string;
  nome: string;
  especialidade: string; // ex.: Fiscal, Contábil, Atendimento
  descricao: string;
  status: AgentStatus;
  servicos: AgentService[];
  /** cor de destaque do cartão (token da marca) */
  tom?: 'violet' | 'peach' | 'lilac';
};

/** Agentes já migradas. Vazio até a migração. */
export const AGENTS: AgentDefinition[] = [];

/** Quantidade de espaços reservados exibidos enquanto as agentes não chegam. */
export const RESERVED_SLOTS = 6;

/** Blocos de estrutura que serão definidos depois (serviços, integrações etc.). */
export const STRUCTURE_BLOCKS = [
  { id: 'servicos', nome: 'Serviços das agentes', tom: 'dark' },
  { id: 'integracoes', nome: 'Integrações', tom: 'violet' },
  { id: 'fluxos', nome: 'Fluxos de trabalho', tom: 'peach' },
  { id: 'permissoes', nome: 'Permissões e acessos', tom: 'lilac' },
] as const;
