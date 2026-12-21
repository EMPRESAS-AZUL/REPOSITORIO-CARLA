import type { CompanyProfile } from '../../services/profile';

export type QuizQuestion = {
  id: keyof CompanyProfile;
  title: string;
  hint: string;
  /** fala do robô durante a pergunta */
  robot: string;
  type: 'text' | 'choice';
  placeholder?: string;
  options?: { label: string; description?: string }[];
};

export const QUIZ: QuizQuestion[] = [
  {
    id: 'contato',
    title: 'Como podemos te chamar?',
    hint: 'É assim que vou falar com você por aqui.',
    robot: 'Oi! Eu sou a Carla. E você?',
    type: 'text',
    placeholder: 'Seu nome',
  },
  {
    id: 'empresa',
    title: 'Qual é o nome da sua empresa?',
    hint: 'Pode ser o nome fantasia.',
    robot: 'Vou deixar tudo com a cara do seu negócio.',
    type: 'text',
    placeholder: 'Ex.: Azul Soluções',
  },
  {
    id: 'regime',
    title: 'Qual é o regime tributário?',
    hint: 'Se não souber agora, tudo bem — a gente descobre junto.',
    robot: 'Essa é importante para o diagnóstico!',
    type: 'choice',
    options: [
      { label: 'MEI', description: 'Microempreendedor individual' },
      { label: 'Simples Nacional', description: 'Guia única (DAS)' },
      { label: 'Lucro Presumido', description: 'Base presumida de lucro' },
      { label: 'Lucro Real', description: 'Apuração pelo lucro efetivo' },
      { label: 'Ainda não sei', description: 'Vamos identificar juntos' },
    ],
  },
  {
    id: 'segmento',
    title: 'Em qual segmento você atua?',
    hint: 'Ajuda a sugerir as obrigações certas.',
    robot: 'Cada segmento tem suas manhas.',
    type: 'choice',
    options: [
      { label: 'Comércio' },
      { label: 'Serviços' },
      { label: 'Indústria' },
      { label: 'Tecnologia' },
      { label: 'Saúde' },
      { label: 'Outro' },
    ],
  },
  {
    id: 'porte',
    title: 'Quantas pessoas trabalham com você?',
    hint: 'Contando com você.',
    robot: 'Time pequeno ou grande, eu dou conta.',
    type: 'choice',
    options: [{ label: 'Só eu' }, { label: '2 a 10' }, { label: '11 a 50' }, { label: 'Mais de 50' }],
  },
  {
    id: 'objetivo',
    title: 'O que você mais quer resolver agora?',
    hint: 'Vou priorizar isso no seu painel.',
    robot: 'Última! Depois eu preparo tudo.',
    type: 'choice',
    options: [
      { label: 'Organizar impostos', description: 'Prazos e guias em dia' },
      { label: 'Pagar menos tributos', description: 'Planejamento tributário' },
      { label: 'Entender meus números', description: 'Relatórios claros' },
      { label: 'Automatizar rotinas', description: 'Com as agentes de IA' },
    ],
  },
];
