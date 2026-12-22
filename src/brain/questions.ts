import type { AnswerValue, Track } from './types';

/**
 * Perguntas do quiz do primeiro acesso — fonte única do que o cérebro coleta.
 *
 * O quiz tem um tronco comum e duas trilhas:
 *  - escritorio → escritório de contabilidade que atende empresas clientes
 *  - empresa    → empresa que cuida da própria contabilidade
 *
 * Para mudar uma pergunta, edite aqui: o quiz, a revisão e o briefing das agentes
 * se ajustam sozinhos.
 */

export type Option = {
  label: string;
  description?: string;
  /** em "multi", desmarca as outras (ex.: "Não temos conferência") */
  exclusiva?: boolean;
};

export type Field = {
  id: string;
  label: string;
  placeholder?: string;
  optional?: boolean;
  mask?: 'cnpj';
  options?: string[]; // vira <select>
  width?: 'full' | 'half' | 'third';
};

export type StepKind = 'text' | 'fields' | 'single' | 'multi' | 'narrative' | 'review';

export type Step = {
  id: string;
  kind: StepKind;
  title: string;
  hint: string;
  /** fala do robô */
  robot: string;
  /** só aparece nesta trilha */
  track?: Track;
  optional?: boolean;
  placeholder?: string;
  options?: Option[];
  fields?: Field[];
  /** limite de escolhas em "multi" */
  max?: number;
  /** grupo usado no briefing */
  group?: 'perfil' | 'operacao' | 'dores' | 'prioridades' | 'urgencia' | 'canais';
  /** rótulo curto para a revisão e o briefing */
  short: string;
};

const UFS = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'];

export const STEPS: Step[] = [
  /* ---------------------------------------------------------------- tronco */
  {
    id: 'contato',
    kind: 'fields',
    title: 'Primeiro, quem é você?',
    hint: 'É assim que eu e as agentes vamos falar com você.',
    robot: 'Oi! Eu sou a Carla. Vamos nos conhecer?',
    group: 'perfil',
    short: 'Contato',
    fields: [
      { id: 'nome', label: 'Seu nome', placeholder: 'Nome e sobrenome' },
      {
        id: 'funcao',
        label: 'Sua função',
        options: ['Sócio(a) / dono(a)', 'Contador(a) responsável', 'Gestor(a) financeiro', 'Analista', 'Outra'],
      },
    ],
  },
  {
    id: 'tipo',
    kind: 'single',
    title: 'Como você vai usar a Carla?',
    hint: 'Isso muda as próximas perguntas.',
    robot: 'Essa resposta define o meu jeito de trabalhar com você.',
    group: 'perfil',
    short: 'Tipo de cliente',
    options: [
      { label: 'Sou um escritório de contabilidade', description: 'Atendo empresas clientes' },
      { label: 'Sou uma empresa', description: 'Quero cuidar da contabilidade do meu negócio' },
    ],
  },
  {
    id: 'empresa',
    kind: 'fields',
    title: 'Conte sobre a empresa',
    hint: 'O CNPJ é opcional, mas ajuda as agentes a buscar dados públicos.',
    robot: 'Vou deixar tudo com a cara do seu negócio.',
    group: 'perfil',
    short: 'Empresa',
    fields: [
      { id: 'nome', label: 'Nome da empresa', placeholder: 'Nome fantasia' },
      { id: 'cnpj', label: 'CNPJ', placeholder: '00.000.000/0000-00', optional: true, mask: 'cnpj', width: 'full' },
      { id: 'cidade', label: 'Cidade', placeholder: 'Ex.: Goiânia', width: 'half', optional: true },
      { id: 'uf', label: 'UF', options: UFS, width: 'half', optional: true },
    ],
  },

  /* ------------------------------------------------- trilha: escritório */
  {
    id: 'esc_clientes',
    track: 'escritorio',
    kind: 'single',
    title: 'Quantas empresas clientes vocês atendem hoje?',
    hint: 'Contando só os clientes ativos.',
    robot: 'Quero entender o tamanho da sua carteira.',
    group: 'operacao',
    short: 'Clientes ativos',
    options: [{ label: 'Até 20' }, { label: '21 a 50' }, { label: '51 a 150' }, { label: '151 a 500' }, { label: 'Mais de 500' }],
  },
  {
    id: 'esc_regimes',
    track: 'escritorio',
    kind: 'multi',
    title: 'Quais regimes aparecem na sua carteira?',
    hint: 'Marque todos que vocês atendem.',
    robot: 'Cada regime pede uma rotina diferente.',
    group: 'operacao',
    short: 'Regimes da carteira',
    options: [
      { label: 'MEI' },
      { label: 'Simples Nacional' },
      { label: 'Lucro Presumido' },
      { label: 'Lucro Real' },
      { label: 'Terceiro setor' },
      { label: 'Pessoa física (IRPF)' },
    ],
  },
  {
    id: 'esc_servicos',
    track: 'escritorio',
    kind: 'multi',
    title: 'Quais serviços o escritório oferece?',
    hint: 'As agentes vão se especializar nisso.',
    robot: 'Me mostra o cardápio do escritório!',
    group: 'operacao',
    short: 'Serviços oferecidos',
    options: [
      { label: 'Fiscal' },
      { label: 'Contábil' },
      { label: 'Departamento pessoal' },
      { label: 'Societário / legalização' },
      { label: 'BPO financeiro' },
      { label: 'Planejamento tributário' },
      { label: 'IRPF' },
    ],
  },
  {
    id: 'esc_segmentos',
    track: 'escritorio',
    kind: 'multi',
    title: 'Quais segmentos predominam entre os clientes?',
    hint: 'Escolha até 3.',
    robot: 'Assim eu já sei quais obrigações aparecem mais.',
    group: 'operacao',
    short: 'Segmentos dos clientes',
    max: 3,
    options: [
      { label: 'Comércio' },
      { label: 'Serviços' },
      { label: 'Indústria' },
      { label: 'Saúde' },
      { label: 'Tecnologia' },
      { label: 'Agronegócio' },
      { label: 'Construção' },
      { label: 'Variados' },
    ],
  },
  {
    id: 'esc_equipe',
    track: 'escritorio',
    kind: 'single',
    title: 'Quantas pessoas trabalham no escritório?',
    hint: 'Contando você.',
    robot: 'As agentes vão trabalhar lado a lado com o seu time.',
    group: 'operacao',
    short: 'Equipe',
    options: [{ label: 'Só eu' }, { label: '2 a 5' }, { label: '6 a 15' }, { label: '16 a 50' }, { label: 'Mais de 50' }],
  },
  {
    id: 'esc_sistemas',
    track: 'escritorio',
    kind: 'multi',
    title: 'Quais sistemas vocês usam hoje?',
    hint: 'Isso define as integrações das agentes.',
    robot: 'Vou precisar conversar com esses sistemas.',
    group: 'operacao',
    short: 'Sistemas',
    options: [
      { label: 'Domínio (Thomson Reuters)' },
      { label: 'Alterdata' },
      { label: 'Questor' },
      { label: 'Fortes' },
      { label: 'Contmatic' },
      { label: 'SCI' },
      { label: 'Planilhas' },
      { label: 'Outro' },
    ],
  },
  {
    id: 'esc_documentos',
    track: 'escritorio',
    kind: 'multi',
    title: 'Como os clientes enviam documentos?',
    hint: 'Marque todos os canais.',
    robot: 'É por aqui que eu vou buscar a papelada.',
    group: 'operacao',
    short: 'Recebimento de documentos',
    options: [{ label: 'WhatsApp' }, { label: 'E-mail' }, { label: 'Portal do cliente' }, { label: 'Google Drive / nuvem' }, { label: 'Papel / presencial' }],
  },
  {
    id: 'esc_entrada',
    track: 'escritorio',
    kind: 'multi',
    title: 'O que acontece até um cliente novo começar?',
    hint: 'Marque os passos que vocês já fazem.',
    robot: 'Com isso eu desenho o seu fluxo de entrada.',
    group: 'operacao',
    short: 'Entrada de clientes',
    options: [
      { label: 'Reunião de diagnóstico' },
      { label: 'Proposta comercial' },
      { label: 'Contrato assinado' },
      { label: 'Migração do contador anterior' },
      { label: 'Treinamento do cliente' },
    ],
  },
  {
    id: 'esc_organizacao',
    track: 'escritorio',
    kind: 'single',
    title: 'Como o trabalho é dividido na equipe?',
    hint: 'Isso define as áreas do seu quadro.',
    robot: 'Quem faz o quê por aí?',
    group: 'operacao',
    short: 'Divisão do trabalho',
    options: [
      { label: 'Por departamento', description: 'Fiscal, contábil e pessoal separados' },
      { label: 'Por carteira de clientes', description: 'Cada pessoa cuida dos seus clientes' },
      { label: 'Uma pessoa faz tudo', description: 'Sem divisão fixa' },
    ],
  },
  {
    id: 'esc_aprovacao',
    track: 'escritorio',
    kind: 'multi',
    title: 'Em que momento alguém precisa conferir ou aprovar?',
    hint: 'Marque todos.',
    robot: 'Vou guardar um lugar para essa conferência.',
    group: 'operacao',
    short: 'Conferências',
    options: [
      { label: 'Antes de enviar a proposta' },
      { label: 'Antes de enviar as guias' },
      { label: 'Antes de fechar o mês' },
      { label: 'Não temos conferência', exclusiva: true },
    ],
  },
  {
    id: 'esc_gargalos',
    track: 'escritorio',
    kind: 'multi',
    title: 'Onde o escritório mais perde tempo?',
    hint: 'Escolha até 3 gargalos.',
    robot: 'Me conta o que mais dá dor de cabeça.',
    group: 'dores',
    short: 'Gargalos',
    max: 3,
    options: [
      { label: 'Cobrar documentos dos clientes' },
      { label: 'Conciliação bancária' },
      { label: 'Apuração de impostos' },
      { label: 'Folha e eSocial' },
      { label: 'Atendimento no WhatsApp' },
      { label: 'Prazos e obrigações acessórias' },
      { label: 'Retrabalho e erros' },
      { label: 'Captar novos clientes' },
    ],
  },
  {
    id: 'esc_horas',
    track: 'escritorio',
    kind: 'single',
    title: 'Quantas horas por semana vão para tarefas repetitivas?',
    hint: 'Somando o time todo, uma estimativa basta.',
    robot: 'É esse tempo que eu quero devolver para vocês.',
    group: 'dores',
    short: 'Horas repetitivas/semana',
    options: [{ label: 'Menos de 5 h' }, { label: '5 a 15 h' }, { label: '15 a 40 h' }, { label: 'Mais de 40 h' }],
  },

  /* ---------------------------------------------------- trilha: empresa */
  {
    id: 'emp_regime',
    track: 'empresa',
    kind: 'single',
    title: 'Qual é o regime tributário?',
    hint: 'Se não souber, tudo bem — a gente descobre junto.',
    robot: 'Essa é importante para o diagnóstico!',
    group: 'operacao',
    short: 'Regime',
    options: [
      { label: 'MEI' },
      { label: 'Simples Nacional' },
      { label: 'Lucro Presumido' },
      { label: 'Lucro Real' },
      { label: 'Ainda não sei' },
    ],
  },
  {
    id: 'emp_segmento',
    track: 'empresa',
    kind: 'single',
    title: 'Em qual segmento você atua?',
    hint: 'Escolha o principal.',
    robot: 'Cada segmento tem suas manhas.',
    group: 'operacao',
    short: 'Segmento',
    options: [
      { label: 'Comércio' },
      { label: 'Serviços' },
      { label: 'Indústria' },
      { label: 'Saúde' },
      { label: 'Tecnologia' },
      { label: 'Agronegócio' },
      { label: 'Construção' },
      { label: 'Outro' },
    ],
  },
  {
    id: 'emp_faturamento',
    track: 'empresa',
    kind: 'single',
    title: 'Qual é o faturamento médio por mês?',
    hint: 'Uma faixa aproximada já ajuda.',
    robot: 'Fica só entre nós e as agentes.',
    group: 'operacao',
    short: 'Faturamento mensal',
    options: [
      { label: 'Até R$ 30 mil' },
      { label: 'R$ 30 a 100 mil' },
      { label: 'R$ 100 a 400 mil' },
      { label: 'R$ 400 mil a 1,5 mi' },
      { label: 'Acima de R$ 1,5 mi' },
    ],
  },
  {
    id: 'emp_funcionarios',
    track: 'empresa',
    kind: 'single',
    title: 'Quantos funcionários com carteira assinada?',
    hint: 'Isso define a rotina de folha.',
    robot: 'Time pequeno ou grande, eu dou conta.',
    group: 'operacao',
    short: 'Funcionários CLT',
    options: [{ label: 'Nenhum' }, { label: '1 a 5' }, { label: '6 a 20' }, { label: '21 a 100' }, { label: 'Mais de 100' }],
  },
  {
    id: 'emp_contabilidade',
    track: 'empresa',
    kind: 'single',
    title: 'Quem cuida da contabilidade hoje?',
    hint: '',
    robot: 'Quero saber com quem vou trabalhar junto.',
    group: 'operacao',
    short: 'Contabilidade atual',
    options: [
      { label: 'Um escritório externo' },
      { label: 'Um contador interno' },
      { label: 'Eu mesmo' },
      { label: 'Ninguém ainda' },
    ],
  },
  {
    id: 'emp_notas',
    track: 'empresa',
    kind: 'multi',
    title: 'Quais notas fiscais você emite?',
    hint: 'Marque todas.',
    robot: 'Nota fiscal é comigo mesmo.',
    group: 'operacao',
    short: 'Notas emitidas',
    options: [{ label: 'NF-e (produtos)' }, { label: 'NFS-e (serviços)' }, { label: 'NFC-e (varejo)' }, { label: 'Não emito' }],
  },
  {
    id: 'emp_sistemas',
    track: 'empresa',
    kind: 'multi',
    title: 'O que você usa para controlar o negócio?',
    hint: 'Marque todos.',
    robot: 'Vou precisar conversar com esses sistemas.',
    group: 'operacao',
    short: 'Ferramentas',
    options: [{ label: 'ERP / sistema de gestão' }, { label: 'Banco digital' }, { label: 'Maquininha / gateway' }, { label: 'Planilhas' }, { label: 'Nada ainda' }],
  },
  {
    id: 'emp_quadro',
    track: 'empresa',
    kind: 'multi',
    title: 'O que você quer acompanhar no seu quadro?',
    hint: 'Cada escolha vira uma área.',
    robot: 'Vou montar o quadro com o que importa para você.',
    group: 'operacao',
    short: 'Áreas do quadro',
    options: [
      { label: 'Impostos e guias' },
      { label: 'Contas a pagar' },
      { label: 'Contas a receber' },
      { label: 'Notas fiscais' },
      { label: 'Folha e benefícios' },
      { label: 'Certidões e licenças' },
    ],
  },
  {
    id: 'emp_passos',
    track: 'empresa',
    kind: 'multi',
    title: 'Por quais passos uma conta passa até ser paga?',
    hint: 'Marque o que acontece no dia a dia.',
    robot: 'Me conta o caminho que ela faz.',
    group: 'operacao',
    short: 'Passos do pagamento',
    options: [
      { label: 'Separar os documentos' },
      { label: 'Conferir os valores' },
      { label: 'Agendar no banco' },
      { label: 'Guardar o comprovante' },
      { label: 'Só pago e pronto', exclusiva: true },
    ],
  },
  {
    id: 'emp_aprovacao',
    track: 'empresa',
    kind: 'single',
    title: 'Quem aprova os pagamentos?',
    hint: '',
    robot: 'Assim eu sei de quem esperar o ok.',
    group: 'operacao',
    short: 'Aprovação de pagamentos',
    options: [{ label: 'Eu mesmo(a)' }, { label: 'Sócio(a) ou diretoria' }, { label: 'Financeiro' }, { label: 'Não há aprovação' }],
  },
  {
    id: 'emp_dores',
    track: 'empresa',
    kind: 'multi',
    title: 'O que mais te incomoda hoje?',
    hint: 'Escolha até 3.',
    robot: 'Me conta o que mais dá dor de cabeça.',
    group: 'dores',
    short: 'Dores',
    max: 3,
    options: [
      { label: 'Pago impostos demais' },
      { label: 'Atrasos e multas' },
      { label: 'Não entendo meus números' },
      { label: 'Muita papelada' },
      { label: 'Folha e DP' },
      { label: 'Fluxo de caixa' },
      { label: 'Comunicação com o contador' },
    ],
  },

  /* ------------------------------------------------------------ fechamento */
  {
    id: 'prioridades',
    kind: 'multi',
    title: 'Por onde as agentes devem começar?',
    hint: 'Escolha até 2 frentes.',
    robot: 'Vou colocar as agentes certas na frente.',
    group: 'prioridades',
    short: 'Prioridades das agentes',
    max: 2,
    options: [
      { label: 'Atendimento aos clientes', description: 'WhatsApp e e-mail' },
      { label: 'Triagem de documentos', description: 'Receber, ler e organizar' },
      { label: 'Fiscal e apuração', description: 'Impostos e obrigações' },
      { label: 'Departamento pessoal', description: 'Folha, férias, eSocial' },
      { label: 'Financeiro', description: 'Cobrança, caixa, conciliação' },
      { label: 'Relatórios e análises', description: 'Números explicados' },
    ],
  },
  {
    id: 'urgencia',
    kind: 'single',
    title: 'Para quando você quer as agentes trabalhando?',
    hint: '',
    robot: 'Já estou com as mangas arregaçadas.',
    group: 'urgencia',
    short: 'Urgência',
    options: [{ label: 'Agora mesmo' }, { label: 'Ainda este mês' }, { label: 'Nos próximos 3 meses' }, { label: 'Só estou conhecendo' }],
  },
  {
    id: 'canais',
    kind: 'multi',
    title: 'Por onde prefere receber avisos?',
    hint: 'As agentes vão usar esses canais.',
    robot: 'Prometo não encher a sua caixa.',
    group: 'canais',
    short: 'Canais preferidos',
    options: [{ label: 'WhatsApp' }, { label: 'E-mail' }, { label: 'Telefone' }, { label: 'Dentro da Carla' }],
  },
  {
    id: 'relato',
    kind: 'narrative',
    title: 'Conte com as suas palavras',
    hint: 'Escreva ou grave até 3 áudios. Quanto mais detalhe, melhor as agentes entendem a empresa.',
    robot: 'Pode falar à vontade, eu guardo tudo!',
    optional: true,
    short: 'Relato',
  },
  {
    id: 'revisao',
    kind: 'review',
    title: 'Tudo certo por aqui?',
    hint: 'Confira antes de liberar para o cérebro das agentes.',
    robot: 'Última olhada antes de eu levar tudo para o cérebro.',
    short: 'Revisão',
  },
];

export const TRACK_BY_LABEL: Record<string, Track> = {
  'Sou um escritório de contabilidade': 'escritorio',
  'Sou uma empresa': 'empresa',
};

/** Passos visíveis para a trilha escolhida (antes de escolher, mostra só o tronco). */
export function visibleSteps(track?: Track) {
  return STEPS.filter((s) => !s.track || s.track === track);
}

export function isAnswered(step: Step, value: AnswerValue | undefined): boolean {
  if (step.optional || step.kind === 'review') return true;
  if (value == null) return false;
  if (step.kind === 'fields') {
    const v = value as Record<string, string>;
    return (step.fields || []).every((f) => f.optional || (v[f.id] || '').trim().length > 0);
  }
  if (Array.isArray(value)) return value.length > 0;
  return String(value).trim().length > 0;
}

export function formatAnswer(step: Step, value: AnswerValue | undefined): string {
  if (value == null) return '—';
  if (Array.isArray(value)) return value.length ? value.join(', ') : '—';
  if (typeof value === 'object') {
    return (step.fields || [])
      .map((f) => value[f.id])
      .filter(Boolean)
      .join(' · ') || '—';
  }
  return value || '—';
}
