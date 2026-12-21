/**
 * DADOS DE EXEMPLO do painel de Diagnóstico.
 * Servem só para desenhar a interface. Serão trocados pelos dados reais
 * (agentes de IA / backend) quando a integração for estruturada.
 */

export const saudeFiscal = {
  score: 87,
  segmentos: [
    { label: 'Em dia', value: 64, tone: 'violet' },
    { label: 'Atenção', value: 24, tone: 'lilac' },
    { label: 'Pendente', value: 12, tone: 'peach' },
  ],
};

export const impacto = {
  badge: '+18%',
  barras: [
    { label: 'Out', value: 0.42, tone: 'peach' },
    { label: 'Nov', value: 0.9, tone: 'violet', highlight: true },
    { label: 'Dez', value: 0.62, tone: 'peach' },
  ],
};

export const obrigacoes = {
  semanal: { concluidas: 12, total: 18, guias: 7, declaracoes: 5 },
  mensal: { concluidas: 49, total: 83, guias: 23, declaracoes: 16 },
};

export const proximoVencimento = { titulo: 'DAS · Simples Nacional', quando: 'vence 20/01/2027' };

export const documentos = [
  { tag: 'NF-e', titulo: 'Notas fiscais de saída — Dezembro', meta: '21 dez', itens: 42, tone: 'violet' },
  { tag: 'DARF', titulo: 'Guia IRPJ / CSLL — 4º trimestre', meta: '18 dez', itens: 2, tone: 'peach' },
  { tag: 'Balancete', titulo: 'Balancete mensal — Novembro', meta: '12 dez', itens: 1, tone: 'lilac' },
  { tag: 'Folha', titulo: 'Folha de pagamento — Dezembro', meta: '05 dez', itens: 8, tone: 'violet' },
];

export const notificacoes = {
  geral: [
    { titulo: 'Diagnóstico inicial criado para a sua empresa', tipo: 'Sistema', quando: 'agora', acao: 'Ver' },
    { titulo: 'Área das agentes reservada e pronta para a migração', tipo: 'Agentes', quando: '1 min', acao: 'Abrir' },
    { titulo: 'Confira o calendário de obrigações de janeiro', tipo: 'Fiscal', quando: '5 min', acao: 'Ver' },
  ],
  fiscal: [
    { titulo: 'DAS de dezembro vence em 20/01/2027', tipo: 'Vencimento', quando: 'hoje', acao: 'Ver' },
    { titulo: 'DCTFWeb de dezembro disponível para conferência', tipo: 'Declaração', quando: '2 h', acao: 'Ver' },
  ],
  agentes: [{ titulo: 'Nenhuma agente ativa ainda — migração pendente', tipo: 'Agentes', quando: '—', acao: 'Abrir' }],
};

/** Dias com obrigações no calendário (marcadores). */
export const eventosCalendario: Record<string, number> = {
  '2026-12-22': 1,
  '2026-12-23': 2,
  '2026-12-28': 1,
  '2026-12-30': 3,
  '2027-01-07': 1,
  '2027-01-15': 2,
  '2027-01-20': 3,
};
