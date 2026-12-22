import type { Etapa, FaseId } from './crm.types';

/** Etapas do funil, na ordem do quadro. Para incluir ou renomear uma coluna, edite aqui. */
export const ETAPAS: Etapa[] = [
  { id: 'captacao', nome: 'Captação do Lead', fase: 'comercial' },
  { id: 'qualificacao', nome: 'Qualificação', fase: 'comercial' },
  { id: 'proposta', nome: 'Proposta e Fechamento', fase: 'comercial' },
  { id: 'coleta', nome: 'Coleta Inicial (Onboarding)', fase: 'implantacao' },
  { id: 'migracao', nome: 'Migração de Dados', fase: 'implantacao' },
  { id: 'alinhamento', nome: 'Alinhamento de Rotina', fase: 'implantacao' },
  { id: 'recebimento', nome: 'Recebimento Mensal', fase: 'rotina' },
  { id: 'apuracao', nome: 'Apuração e Guias', fase: 'rotina' },
  { id: 'fechamento', nome: 'Fechamento Contábil e Obrigações', fase: 'rotina' },
  { id: 'acompanhamento', nome: 'Acompanhamento', fase: 'relacionamento' },
  { id: 'expansao', nome: 'Expansão', fase: 'relacionamento' },
  { id: 'offboarding', nome: 'Offboarding', fase: 'relacionamento' },
];

/** Agrupamento das etapas, usado nas áreas do topo: só as etapas da área aberta aparecem. */
export const FASES: { id: FaseId; nome: string }[] = [
  { id: 'comercial', nome: 'Comercial' },
  { id: 'implantacao', nome: 'Implantação' },
  { id: 'rotina', nome: 'Rotina mensal' },
  { id: 'relacionamento', nome: 'Relacionamento' },
];

export const REGIMES = ['MEI', 'Simples Nacional', 'Lucro Presumido', 'Lucro Real', 'Não sei ainda'];
export const ORIGENS = ['Indicação', 'WhatsApp', 'Instagram', 'Site', 'Google', 'Outro'];
