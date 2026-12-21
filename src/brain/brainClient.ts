import { buildAgentBrief } from './brief';
import { getContext, markReleased } from './contextStore';
import { dbAll, dbPut } from './db';
import type { AgentBrief, ClientContext } from './types';

/**
 * Ponte com o Cérebro central das agentes.
 *
 * Hoje: LocalBrainClient — grava o briefing numa fila local (outbox) e marca
 * o contexto como liberado. As agentes desta aplicação já leem daqui.
 *
 * Depois: troque por um cliente HTTP (ex.: POST /brain/contexts/:clientId)
 * mantendo a mesma interface; a fila serve para reenviar o que ficou pendente.
 */

export type OutboxItem = {
  id: string;
  clientId: string;
  version: number;
  createdAt: string;
  synced: boolean;
  brief: AgentBrief;
};

export interface BrainClient {
  release(clientId: string): Promise<{ context: ClientContext; brief: AgentBrief }>;
  latestBrief(clientId: string): Promise<AgentBrief | null>;
}

class LocalBrainClient implements BrainClient {
  async release(clientId: string) {
    const context = await markReleased(clientId);
    const brief = buildAgentBrief(context);
    const item: OutboxItem = {
      id: `${clientId}:v${context.version}`,
      clientId,
      version: context.version,
      createdAt: brief.generatedAt,
      synced: false,
      brief,
    };
    await dbPut('outbox', item);
    return { context, brief };
  }

  async latestBrief(clientId: string) {
    const ctx = await getContext(clientId);
    if (ctx.status !== 'liberado') return null;
    return buildAgentBrief(ctx);
  }
}

export const brain: BrainClient = new LocalBrainClient();

export async function pendingOutbox() {
  return (await dbAll<OutboxItem>('outbox')).filter((i) => !i.synced);
}
