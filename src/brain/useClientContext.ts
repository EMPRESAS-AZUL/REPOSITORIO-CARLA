import { useEffect, useState } from 'react';
import { getContext, subscribe } from './contextStore';
import type { ClientContext } from './types';

/** Contexto do cliente em tempo real (atualiza a cada resposta salva). */
export function useClientContext(clientId?: string, email?: string) {
  const [ctx, setCtx] = useState<ClientContext | null>(null);
  useEffect(() => {
    if (!clientId) return;
    let alive = true;
    getContext(clientId, email).then((c) => alive && setCtx(c));
    const off = subscribe(clientId, (c) => alive && setCtx(c));
    return () => {
      alive = false;
      off();
    };
  }, [clientId, email]);
  return ctx;
}
