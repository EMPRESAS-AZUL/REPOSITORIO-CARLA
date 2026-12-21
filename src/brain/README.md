# Cérebro central

Guarda tudo o que a Carla sabe sobre cada cliente e entrega isso às agentes.

## Como funciona

1. **Quiz do primeiro acesso** (`questions.ts`): um tronco comum e duas trilhas.
   - *Escritório de contabilidade*: carteira, regimes, serviços, segmentos, equipe, sistemas, canais de documentos, gargalos e horas gastas.
   - *Empresa*: regime, segmento, faturamento, funcionários, contabilidade atual, notas, ferramentas e dores.
   - Fechamento: prioridades das agentes, urgência, canais, **relato escrito + até 3 áudios** e revisão.
2. **Cache por ID** (`contextStore.ts`, IndexedDB `carla-brain`): cada resposta é salva na hora, numa fila de gravação. Se a página recarregar, o quiz continua de onde parou.
   - `contexts`: o contexto do cliente (chave = ID do cliente)
   - `audios`: os arquivos de áudio (webm/opus)
   - `outbox`: os briefings liberados, aguardando sincronização com o backend
3. **Liberar para o cérebro** (`brainClient.ts`): marca o contexto como `liberado`, cria uma nova versão e gera o **briefing** (`brief.ts`, schema `carla.brief/v1`):
   - campos estruturados (perfil, operação, dores, prioridades, canais)
   - `resumo` em linguagem natural, pronto para entrar no prompt das agentes
   - relato e áudios (com transcrição automática do navegador, quando disponível)

## Como uma agente lê o contexto

```ts
import { brain } from '@/brain/brainClient';

const brief = await brain.latestBrief(clientId); // null se ainda não foi liberado
```

Na interface, use o hook `useClientContext(clientId)` para ter o contexto atualizado em tempo real.

## Próximo passo (backend)

Trocar `LocalBrainClient` por um cliente HTTP com a mesma interface `BrainClient`:

- `POST /brain/contexts/:clientId` com o briefing e os áudios (multipart)
- transcrever no servidor os áudios sem transcrição
- marcar os itens da `outbox` como `synced`
