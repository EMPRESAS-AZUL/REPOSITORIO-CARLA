import type { AnswerValue, Track } from '../../brain/types';
import type { Area, Etapa, Fluxo } from './crm.types';

/**
 * Monta o fluxo sugerido a partir das respostas do quiz, só com regras.
 * As mesmas respostas geram sempre o mesmo fluxo; quem decide é a empresa, na revisão.
 *
 * Os textos comparados aqui são os rótulos das opções em src/brain/questions.ts:
 * ao mudar um rótulo lá, mude aqui também.
 * Os ids das etapas são estáveis, porque os cards salvos apontam para eles.
 */
export function gerarFluxo(respostas: Record<string, AnswerValue>, trilha: Track = 'escritorio'): Fluxo {
  const areas = trilha === 'empresa' ? fluxoEmpresa(respostas) : fluxoEscritorio(respostas);
  return { trilha, areas: areas.filter((a) => a.etapas.length > 0) };
}

/** Etapa condicional: some da lista quando `se` é falso. */
const e = (id: string, nome: string, extra: { se?: boolean; motivo?: string; final?: boolean } = {}): Etapa | null =>
  extra.se === false ? null : { id, nome, ...(extra.motivo && { motivo: extra.motivo }), ...(extra.final && { final: true }) };

const area = (id: string, nome: string, etapas: (Etapa | null)[]): Area => ({ id, nome, etapas: etapas.filter((x): x is Etapa => x !== null) });

function leitor(r: Record<string, AnswerValue>) {
  const lista = (id: string): string[] => {
    const v = r[id];
    return Array.isArray(v) ? v : typeof v === 'string' && v ? [v] : [];
  };
  return {
    respondeu: (id: string) => lista(id).length > 0,
    tem: (id: string, opcao: string) => lista(id).includes(opcao),
  };
}

/* ------------------------------------------------------------- escritório */
function fluxoEscritorio(r: Record<string, AnswerValue>): Area[] {
  const { respondeu, tem } = leitor(r);
  // Sem resposta, vale o fluxo padrão
  const entrada = (o: string) => tem('esc_entrada', o);
  const servico = (o: string) => tem('esc_servicos', o);
  const faz = (o: string) => !respondeu('esc_servicos') || servico(o);
  const gargalo = (o: string) => tem('esc_gargalos', o);
  const aprova = (o: string) => tem('esc_aprovacao', o);
  const porDepto = tem('esc_organizacao', 'Por departamento');
  const fiscal = faz('Fiscal');
  const contabil = faz('Contábil');
  const rotinaMensal = fiscal || contabil;

  const documentos = [
    e('recebimento', 'Recebimento Mensal'),
    e('cobranca', 'Cobrança de Pendências', { se: gargalo('Cobrar documentos dos clientes'), motivo: 'Cobrar documentos toma tempo' }),
    e('conferencia_docs', 'Conferência de Documentos', { se: gargalo('Retrabalho e erros'), motivo: 'Há retrabalho e erros' }),
  ];
  const etapasFiscais = [
    e('apuracao', 'Apuração e Guias'),
    e('lucro_real', 'LALUR e Estimativas', { se: tem('esc_regimes', 'Lucro Real'), motivo: 'Vocês atendem Lucro Real' }),
    e('conferencia_guias', 'Conferência das Guias', { se: aprova('Antes de enviar as guias'), motivo: 'Guias passam por conferência' }),
    e('acessorias', 'Obrigações Acessórias', { se: gargalo('Prazos e obrigações acessórias'), motivo: 'Prazos são um gargalo' }),
  ];
  const etapasContabeis = [
    e('conciliacao', 'Conciliação Bancária', { se: gargalo('Conciliação bancária'), motivo: 'Conciliação toma tempo' }),
    e('fechamento', 'Fechamento Contábil e Obrigações'),
    e('aprovacao_fechamento', 'Aprovação do Fechamento', { se: aprova('Antes de fechar o mês'), motivo: 'O fechamento precisa de aprovação' }),
  ];
  const rotina: Area[] = !rotinaMensal
    ? []
    : porDepto
      ? [
          area('rotina', 'Documentos', documentos),
          area('fiscal', 'Fiscal', fiscal ? etapasFiscais : []),
          area('contabil', 'Contábil', contabil ? etapasContabeis : []),
        ]
      : [area('rotina', 'Rotina mensal', [...documentos, ...(fiscal ? etapasFiscais : []), ...(contabil ? etapasContabeis : [])])];

  const dp = servico('Departamento pessoal');
  const soc = servico('Societário / legalização');
  const bpo = servico('BPO financeiro');
  const irpf = servico('IRPF') || tem('esc_regimes', 'Pessoa física (IRPF)');

  return [
    area('comercial', 'Comercial', [
      e('captacao', 'Captação do Lead'),
      e('qualificacao', 'Qualificação'),
      e('diagnostico', 'Reunião de Diagnóstico', { se: entrada('Reunião de diagnóstico'), motivo: 'Vocês fazem reunião antes da proposta' }),
      e('aprovacao_proposta', 'Aprovação da Proposta', { se: aprova('Antes de enviar a proposta'), motivo: 'Propostas passam por aprovação' }),
      e('proposta', 'Proposta e Fechamento'),
      e('retomada', 'Retomada de Contato', { se: gargalo('Captar novos clientes'), motivo: 'Captar clientes é um desafio' }),
      e('contrato', 'Contrato e Assinatura', { se: entrada('Contrato assinado'), motivo: 'Vocês trabalham com contrato' }),
    ]),
    area('implantacao', 'Implantação', [
      e('coleta', 'Coleta Inicial (Onboarding)'),
      e('migracao', 'Migração de Dados', {
        se: !respondeu('esc_entrada') || entrada('Migração do contador anterior'),
        motivo: respondeu('esc_entrada') ? 'Clientes vêm de outro contador' : undefined,
      }),
      e('treinamento', 'Treinamento do Cliente', { se: entrada('Treinamento do cliente'), motivo: 'Vocês treinam o cliente' }),
      e('alinhamento', 'Alinhamento de Rotina'),
    ]),
    ...rotina,
    area('dp', 'Departamento pessoal', dp ? [
      e('dp_variaveis', 'Variáveis da Folha', { motivo: 'Vocês oferecem departamento pessoal' }),
      e('dp_calculo', 'Cálculo da Folha'),
      e('dp_conferencia', 'Conferência da Folha', { se: gargalo('Folha e eSocial'), motivo: 'Folha e eSocial tomam tempo' }),
      e('dp_esocial', 'eSocial e Guias'),
      e('dp_entrega', 'Holerites Entregues', { final: true }),
    ] : []),
    area('societario', 'Societário', soc ? [
      e('soc_viabilidade', 'Viabilidade', { motivo: 'Vocês oferecem societário e legalização' }),
      e('soc_documentos', 'Documentos e Assinaturas'),
      e('soc_protocolo', 'Protocolo nos Órgãos'),
      e('soc_licencas', 'Licenças'),
      e('soc_concluido', 'Processo Concluído', { final: true }),
    ] : []),
    area('bpo', 'BPO financeiro', bpo ? [
      e('bpo_lancar', 'Contas a Lançar', { motivo: 'Vocês oferecem BPO financeiro' }),
      e('bpo_aprovacao', 'Aprovação do Cliente'),
      e('bpo_pagamento', 'Pagamentos e Cobranças'),
      e('bpo_conciliacao', 'Conciliação'),
      e('bpo_relatorio', 'Relatório Entregue', { final: true }),
    ] : []),
    area('irpf', 'IRPF', irpf ? [
      e('irpf_informes', 'Coleta de Informes', { motivo: 'Vocês fazem imposto de renda' }),
      e('irpf_preenchimento', 'Preenchimento'),
      e('irpf_conferencia', 'Conferência com o Cliente'),
      e('irpf_transmitida', 'Transmitida'),
      e('irpf_malha', 'Restituição e Malha Fina'),
    ] : []),
    area('relacionamento', 'Relacionamento', [
      e('acompanhamento', 'Acompanhamento'),
      e('revisao_tributaria', 'Revisão Tributária', { se: servico('Planejamento tributário'), motivo: 'Vocês fazem planejamento tributário' }),
      e('expansao', 'Expansão'),
      e('offboarding', 'Offboarding', { final: true }),
    ]),
  ];
}

/* ---------------------------------------------------------------- empresa */
function fluxoEmpresa(r: Record<string, AnswerValue>): Area[] {
  const { respondeu, tem } = leitor(r);
  const escolheu = respondeu('emp_quadro');
  const temFolha = respondeu('emp_funcionarios') && !tem('emp_funcionarios', 'Nenhum');
  const emiteNota = ['NF-e (produtos)', 'NFS-e (serviços)', 'NFC-e (varejo)'].some((n) => tem('emp_notas', n));
  const externo = tem('emp_contabilidade', 'Um escritório externo');
  const passo = (o: string) => tem('emp_passos', o);
  const aprova = respondeu('emp_aprovacao') && !tem('emp_aprovacao', 'Não há aprovação');
  const mostra = (o: string, padrao: boolean) => (escolheu ? tem('emp_quadro', o) : padrao);
  const porEscolha = (texto: string) => (escolheu ? 'Você quer acompanhar isto no quadro' : texto);

  const aprovacao = tem('emp_aprovacao', 'Sócio(a) ou diretoria')
    ? 'Aprovação da Diretoria'
    : tem('emp_aprovacao', 'Financeiro') ? 'Aprovação do Financeiro' : 'Minha Aprovação';

  // Passos comuns a tudo o que é pago, com ids próprios em cada área
  const pagamento = (p: string) => [
    e(`${p}_documentos`, 'Separar Documentos', { se: passo('Separar os documentos'), motivo: 'Passo informado no quiz' }),
    e(`${p}_conferir`, 'Conferir Valores', { se: passo('Conferir os valores'), motivo: 'Passo informado no quiz' }),
    e(`${p}_aprovar`, aprovacao, { se: aprova, motivo: 'Pagamentos precisam de aprovação' }),
    e(`${p}_agendar`, passo('Agendar no banco') ? 'Agendado no Banco' : 'A Pagar'),
    e(`${p}_comprovante`, 'Guardar Comprovante', { se: passo('Guardar o comprovante'), motivo: 'Passo informado no quiz' }),
    e(`${p}_pago`, 'Pago', { final: true }),
  ];

  return [
    area('impostos', 'Impostos e guias', mostra('Impostos e guias', true) ? [
      e('imp_vencer', 'A Vencer', { motivo: porEscolha('Toda empresa tem impostos a acompanhar') }),
      e('imp_contador', 'Com o Contador', { se: externo, motivo: 'A contabilidade é de um escritório externo' }),
      e('imp_urgente', 'Vence Esta Semana', { se: tem('emp_dores', 'Atrasos e multas'), motivo: 'Atrasos e multas incomodam' }),
      ...pagamento('imp'),
    ] : []),
    area('pagar', 'Contas a pagar', mostra('Contas a pagar', true) ? [
      e('pag_recebida', 'Conta Recebida', { motivo: porEscolha('Rotina básica do financeiro') }),
      ...pagamento('pag'),
    ] : []),
    area('receber', 'Contas a receber', mostra('Contas a receber', tem('emp_dores', 'Fluxo de caixa')) ? [
      e('rec_faturar', 'A Faturar', { motivo: porEscolha('Fluxo de caixa incomoda') }),
      e('rec_aguardando', 'Aguardando Pagamento'),
      e('rec_atraso', 'Em Atraso'),
      e('rec_recebido', 'Recebido', { final: true }),
    ] : []),
    area('notas', 'Notas fiscais', mostra('Notas fiscais', emiteNota) ? [
      e('nf_emitir', 'A Emitir', { motivo: porEscolha('A empresa emite notas') }),
      e('nf_corrigir', 'Corrigir ou Cancelar'),
      e('nf_emitida', 'Emitida', { final: !externo }),
      e('nf_contador', 'Enviada ao Contador', { se: externo, motivo: 'A contabilidade é de um escritório externo', final: true }),
    ] : []),
    area('folha', 'Folha', mostra('Folha e benefícios', temFolha) ? [
      e('fol_ponto', 'Ponto e Variáveis', { motivo: porEscolha('A empresa tem funcionários') }),
      e('fol_conferir', 'Conferência da Folha'),
      e('fol_pagar', 'Pagamento e Guias'),
      e('fol_entregue', 'Holerites Entregues', { final: true }),
    ] : []),
    area('certidoes', 'Certidões e licenças', mostra('Certidões e licenças', false) ? [
      e('cer_renovar', 'A Renovar', { motivo: porEscolha('') }),
      e('cer_solicitada', 'Solicitada'),
      e('cer_valida', 'Válida', { final: true }),
    ] : []),
  ];
}
