/**
 * Tipos do Cérebro central da Carla.
 *
 * Cada cliente tem UM contexto, identificado pelo ID do usuário (clientId).
 * O contexto acumula tudo o que sabemos sobre a empresa: respostas do quiz,
 * relato escrito e até 3 áudios. Quando o cliente libera, o contexto vira
 * um "briefing" que o cérebro central entrega às agentes.
 */

export type Track = 'escritorio' | 'empresa';

export type AnswerValue = string | string[] | Record<string, string>;

export type AudioNote = {
  id: string;
  createdAt: string;
  durationSec: number;
  mimeType: string;
  sizeBytes: number;
  /** transcrição automática do navegador (rascunho), quando disponível */
  transcript?: string;
};

export type ContextStatus = 'rascunho' | 'liberado';

export type ClientContext = {
  clientId: string;
  email: string;
  version: number;
  status: ContextStatus;
  createdAt: string;
  updatedAt: string;
  releasedAt?: string;
  track?: Track;
  /** respostas do quiz, por id da pergunta */
  answers: Record<string, AnswerValue>;
  /** relato livre do cliente */
  narrative: {
    text: string;
    audios: AudioNote[];
  };
  /** posição do quiz, para retomar se a página recarregar */
  progress: { stepId?: string; completed: boolean };
};

/** Pacote estruturado que as agentes recebem. */
export type AgentBrief = {
  schema: 'carla.brief/v1';
  clientId: string;
  version: number;
  generatedAt: string;
  perfil: {
    tipo: string;
    contato: string;
    funcao: string;
    empresa: string;
    cnpj?: string;
    localizacao?: string;
  };
  operacao: Record<string, string | string[]>;
  dores: string[];
  prioridadesAgentes: string[];
  urgencia?: string;
  canais: string[];
  relato: {
    texto: string;
    audios: { id: string; duracaoSeg: number; transcricao?: string }[];
  };
  /** resumo em linguagem natural, pronto para entrar no prompt das agentes */
  resumo: string;
};
