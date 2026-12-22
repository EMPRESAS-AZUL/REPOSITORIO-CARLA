import type { Track } from '../../brain/types';

export const REGIMES = ['MEI', 'Simples Nacional', 'Lucro Presumido', 'Lucro Real', 'Não sei ainda'];
export const ORIGENS = ['Indicação', 'WhatsApp', 'Instagram', 'Site', 'Google', 'Outro'];
export const SERVICOS = ['Contabilidade completa', 'Fiscal', 'Departamento pessoal', 'Societário', 'BPO financeiro', 'IRPF', 'Planejamento tributário'];

/** Textos do quadro em cada trilha. */
export const TEXTOS: Record<Track, {
  um: string; varios: string; novo: string; criar: string; editar: string; buscar: string;
  titulo: string; pessoa: string; valor: string; soma: string; semValor: string; porMes: string; semTitulo: string;
}> = {
  escritorio: {
    um: 'cliente', varios: 'clientes', novo: 'Novo lead', criar: 'Criar lead', editar: 'Editar cliente', buscar: 'Buscar cliente',
    titulo: 'Empresa ou cliente', pessoa: 'Contato', valor: 'Honorário mensal (R$)', soma: 'em honorários por mês',
    semValor: 'Sem honorários', porMes: '/mês', semTitulo: 'Informe o nome da empresa ou do cliente.',
  },
  empresa: {
    um: 'tarefa', varios: 'tarefas', novo: 'Nova tarefa', criar: 'Criar tarefa', editar: 'Editar tarefa', buscar: 'Buscar tarefa',
    titulo: 'Tarefa ou obrigação', pessoa: 'Responsável', valor: 'Valor (R$)', soma: 'em valores',
    semValor: 'Sem valores', porMes: '', semTitulo: 'Informe o nome da tarefa ou obrigação.',
  },
};
