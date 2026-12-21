# Área das Agentes

Espaço reservado para as agentes de IA da Carla, que hoje rodam em outro sistema.

## Como a migração vai entrar aqui

1. Cadastre cada agente em `agents.registry.ts` (`AGENTS`), seguindo o tipo `AgentDefinition`.
2. Os serviços de cada agente entram em `servicos` — a estrutura será definida depois.
3. A página `AgentesPage.tsx` troca automaticamente os slots reservados pelas agentes cadastradas.

Nada aqui depende do backend ainda. A integração com o sistema atual das agentes será feita numa etapa própria.

## Contexto do cliente

Cada agente trabalha a partir do briefing do cliente, gerado pelo cérebro central (`src/brain`). Leia com `brain.latestBrief(clientId)`. O painel **Cérebro central** no topo da página mostra o que as agentes recebem.
