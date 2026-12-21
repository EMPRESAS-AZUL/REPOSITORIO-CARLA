import { dbAll, dbDelete, dbGet, dbPut } from './db';
import type { AnswerValue, AudioNote, ClientContext, Track } from './types';

/**
 * Cache do contexto de cada cliente (chave = ID do cliente).
 * Tudo é salvo a cada resposta, então nada se perde se a página recarregar.
 */

export const MAX_AUDIOS = 3;
export const MAX_AUDIO_SECONDS = 120;

type Listener = (ctx: ClientContext) => void;
const listeners = new Map<string, Set<Listener>>();

function emit(ctx: ClientContext) {
  listeners.get(ctx.clientId)?.forEach((l) => l(ctx));
}

export function subscribe(clientId: string, fn: Listener) {
  if (!listeners.has(clientId)) listeners.set(clientId, new Set());
  listeners.get(clientId)!.add(fn);
  return () => listeners.get(clientId)?.delete(fn);
}

function blank(clientId: string, email: string): ClientContext {
  const now = new Date().toISOString();
  return {
    clientId,
    email,
    version: 0,
    status: 'rascunho',
    createdAt: now,
    updatedAt: now,
    answers: {},
    narrative: { text: '', audios: [] },
    progress: { completed: false },
  };
}

export async function getContext(clientId: string, email = ''): Promise<ClientContext> {
  const found = await dbGet<ClientContext>('contexts', clientId);
  return found ?? blank(clientId, email);
}

async function save(ctx: ClientContext): Promise<ClientContext> {
  const next = { ...ctx, updatedAt: new Date().toISOString() };
  await dbPut('contexts', next);
  emit(next);
  return next;
}

/**
 * Fila de gravação: cada alteração lê o contexto mais recente, aplica a mudança
 * e grava, uma de cada vez. Assim cliques rápidos e o relato salvo em paralelo
 * nunca sobrescrevem uns aos outros.
 */
let queue: Promise<unknown> = Promise.resolve();
function mutate(clientId: string, fn: (ctx: ClientContext) => void | Promise<void>): Promise<ClientContext> {
  const run = queue.then(async () => {
    const ctx = await getContext(clientId);
    await fn(ctx);
    return save(ctx);
  });
  queue = run.catch(() => undefined);
  return run;
}

export function setAnswer(clientId: string, stepId: string, value: AnswerValue, track?: Track) {
  return mutate(clientId, (ctx) => {
    ctx.answers = { ...ctx.answers, [stepId]: value };
    if (track) ctx.track = track;
  });
}

export function setProgress(clientId: string, stepId: string) {
  return mutate(clientId, (ctx) => {
    ctx.progress = { ...ctx.progress, stepId };
  });
}

export function setNarrativeText(clientId: string, text: string) {
  return mutate(clientId, (ctx) => {
    ctx.narrative = { ...ctx.narrative, text };
  });
}

export function addAudio(clientId: string, blob: Blob, durationSec: number, transcript?: string) {
  return mutate(clientId, async (ctx) => {
  if (ctx.narrative.audios.length >= MAX_AUDIOS) throw new Error(`Limite de ${MAX_AUDIOS} áudios atingido.`);
  const note: AudioNote = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    durationSec: Math.round(durationSec),
    mimeType: blob.type || 'audio/webm',
    sizeBytes: blob.size,
    transcript: transcript?.trim() || undefined,
  };
  await dbPut('audios', { id: note.id, clientId, blob });
  ctx.narrative = { ...ctx.narrative, audios: [...ctx.narrative.audios, note] };
  });
}

export function removeAudio(clientId: string, audioId: string) {
  return mutate(clientId, async (ctx) => {
    await dbDelete('audios', audioId);
    ctx.narrative = { ...ctx.narrative, audios: ctx.narrative.audios.filter((a) => a.id !== audioId) };
  });
}

export async function getAudioBlob(audioId: string): Promise<Blob | undefined> {
  const row = await dbGet<{ id: string; blob: Blob }>('audios', audioId);
  return row?.blob;
}

/** Marca o contexto como liberado (nova versão a cada liberação). */
export function markReleased(clientId: string) {
  return mutate(clientId, (ctx) => {
    ctx.status = 'liberado';
    ctx.version += 1;
    ctx.releasedAt = new Date().toISOString();
    ctx.progress = { ...ctx.progress, completed: true };
  });
}

export async function listContexts() {
  return dbAll<ClientContext>('contexts');
}
