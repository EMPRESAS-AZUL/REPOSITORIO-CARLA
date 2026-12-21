import { STEPS, TRACK_BY_LABEL, formatAnswer } from './questions';
import type { AgentBrief, ClientContext } from './types';

const asList = (v: unknown): string[] => (Array.isArray(v) ? v : v ? [String(v)] : []);

/** Converte o contexto do cliente no briefing estruturado das agentes. */
export function buildAgentBrief(ctx: ClientContext): AgentBrief {
  const a = ctx.answers;
  const contato = (a.contato as Record<string, string>) || {};
  const empresa = (a.empresa as Record<string, string>) || {};
  const tipoLabel = String(a.tipo || '');
  const track = ctx.track ?? TRACK_BY_LABEL[tipoLabel];

  const operacao: Record<string, string | string[]> = {};
  const dores: string[] = [];
  for (const s of STEPS) {
    if (s.track && s.track !== track) continue;
    const v = a[s.id];
    if (v == null) continue;
    if (s.group === 'operacao') operacao[s.short] = Array.isArray(v) ? v : formatAnswer(s, v);
    if (s.group === 'dores') dores.push(...asList(v).map((d) => (s.kind === 'single' ? `${s.short}: ${d}` : d)));
  }

  const prioridades = asList(a.prioridades);
  const canais = asList(a.canais);
  const urgencia = a.urgencia ? String(a.urgencia) : undefined;
  const local = [empresa.cidade, empresa.uf].filter(Boolean).join(' / ');

  const tipo = track === 'escritorio' ? 'Escritório de contabilidade' : track === 'empresa' ? 'Empresa (contabilidade própria)' : '—';

  const linhas = [
    `${contato.nome || 'O cliente'} (${contato.funcao || 'função não informada'}) representa ${empresa.nome || 'uma empresa'}` +
      `${local ? `, em ${local}` : ''}. Tipo: ${tipo}.`,
    ...Object.entries(operacao).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}.`),
    dores.length ? `Principais dores: ${dores.join('; ')}.` : '',
    prioridades.length ? `As agentes devem começar por: ${prioridades.join(' e ')}.` : '',
    urgencia ? `Urgência: ${urgencia}.` : '',
    canais.length ? `Canais preferidos: ${canais.join(', ')}.` : '',
    ctx.narrative.text.trim() ? `Relato do cliente: "${ctx.narrative.text.trim()}"` : '',
    ...ctx.narrative.audios
      .filter((x) => x.transcript)
      .map((x, i) => `Áudio ${i + 1} (transcrição automática): "${x.transcript}"`),
    ctx.narrative.audios.some((x) => !x.transcript)
      ? `Há ${ctx.narrative.audios.filter((x) => !x.transcript).length} áudio(s) sem transcrição, aguardando processamento no cérebro central.`
      : '',
  ].filter(Boolean);

  return {
    schema: 'carla.brief/v1',
    clientId: ctx.clientId,
    version: ctx.version,
    generatedAt: new Date().toISOString(),
    perfil: {
      tipo,
      contato: contato.nome || '',
      funcao: contato.funcao || '',
      empresa: empresa.nome || '',
      cnpj: empresa.cnpj || undefined,
      localizacao: local || undefined,
    },
    operacao,
    dores,
    prioridadesAgentes: prioridades,
    urgencia,
    canais,
    relato: {
      texto: ctx.narrative.text.trim(),
      audios: ctx.narrative.audios.map((x) => ({ id: x.id, duracaoSeg: x.durationSec, transcricao: x.transcript })),
    },
    resumo: linhas.join('\n'),
  };
}

/** Resumo curto usado nos cards do CRM (Diagnóstico). */
export function profileFromContext(ctx: ClientContext) {
  const a = ctx.answers;
  const contato = (a.contato as Record<string, string>) || {};
  const empresa = (a.empresa as Record<string, string>) || {};
  const first = (v: unknown) => (Array.isArray(v) ? v[0] || '' : String(v || ''));
  const esc = ctx.track === 'escritorio';
  return {
    contato: contato.nome || '',
    empresa: empresa.nome || '',
    regime: esc ? `${asList(a.esc_regimes).length} regimes` : first(a.emp_regime),
    segmento: esc ? 'Escritório contábil' : first(a.emp_segmento),
    porte: esc ? `${first(a.esc_clientes)} clientes` : `${first(a.emp_funcionarios)} CLT`,
    objetivo: first(a.prioridades),
  };
}
