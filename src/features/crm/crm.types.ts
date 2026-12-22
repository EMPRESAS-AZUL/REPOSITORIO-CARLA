export type EtapaId =
  | 'captacao'
  | 'qualificacao'
  | 'proposta'
  | 'coleta'
  | 'migracao'
  | 'alinhamento'
  | 'recebimento'
  | 'apuracao'
  | 'fechamento'
  | 'acompanhamento'
  | 'expansao'
  | 'offboarding';

export type FaseId = 'comercial' | 'implantacao' | 'rotina' | 'relacionamento';

export type Etapa = { id: EtapaId; nome: string; fase: FaseId };

export type Lead = {
  id: string;
  empresa: string;
  contato: string;
  telefone: string;
  email: string;
  regime: string;
  origem: string;
  /** Honorário mensal em reais. */
  honorario: number;
  observacoes: string;
  etapa: EtapaId;
  /** Quando entrou na etapa atual (ISO). */
  etapaDesde: string;
  criadoEm: string;
  /** Registro de exemplo, criado no primeiro acesso. */
  exemplo?: boolean;
};

/** Campos editáveis no formulário. */
export type LeadInput = Omit<Lead, 'id' | 'etapaDesde' | 'criadoEm' | 'exemplo'>;
