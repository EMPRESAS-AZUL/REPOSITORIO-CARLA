# Arquitetura — Carla

## Visão geral

```mermaid
flowchart TD
  L["/login — Login líquido"] -->|"primeiro acesso"| Q["Quiz em trilhas"]
  L -->|"cliente que já respondeu"| W["Transição de boas-vindas"]
  Q --> R["Relato: texto + até 3 áudios"]
  R --> V["Revisão"]
  V -->|"Liberar para o cérebro"| B[("Cérebro central<br/>cache por ID do cliente")]
  B --> W
  W --> C["/app — CRM"]
  C --> D["Diagnóstico"]
  C --> K["CRM (kanban)"]
  B -.->|"respostas do quiz"| K
  C --> A["Agentes"]
  B -.->|"briefing carla.brief/v1"| A
```

## Camadas

| Pasta | Responsabilidade |
|---|---|
| `src/brand` | Logotipo e mascote (identidade em `docs/BRAND.md`) |
| `src/components` | Componentes de movimento reutilizáveis (`TextReveal`, `CountUp`) |
| `src/lib` | Física do painel líquido e variantes de animação |
| `src/services` | Autenticação local (provisória), perfil resumido e sessão |
| `src/brain` | Cérebro central: perguntas, cache por ID, briefing e ponte com as agentes |
| `src/features/auth` | Login, criar conta, quiz e gravador de áudio |
| `src/features/welcome` | Transição "Bem-vindo, estamos preparando seu sistema" |
| `src/features/shell` | Moldura do CRM e barra lateral |
| `src/features/diagnostico` | Painel de diagnóstico (dados de exemplo) |
| `src/features/crm` | Kanban por empresa: regras que geram o fluxo, revisão, quadro, arraste e rolagem automática |
| `src/features/agentes` | Área reservada às agentes e painel do Cérebro central |

## Armazenamento (provisório, no navegador)

| Onde | O quê |
|---|---|
| `localStorage` `carla:users`, `carla:session` | Contas e sessão (senha em hash SHA-256) |
| `localStorage` `carla:profile:<id>` | Resumo do perfil usado nos cards do Diagnóstico |
| `localStorage` `carla:crm:<id>` | Cards do CRM, por usuário |
| `localStorage` `carla:fluxo:<id>` | Fluxo aprovado e rascunho da revisão |
| IndexedDB `carla-brain` → `contexts` | Contexto completo do cliente (chave = ID) |
| IndexedDB `carla-brain` → `audios` | Áudios gravados no quiz |
| IndexedDB `carla-brain` → `outbox` | Briefings liberados, aguardando envio ao backend |

## Próximos passos

1. Backend de autenticação e banco (ex.: Supabase) no lugar do `localStorage`.
2. Trocar `LocalBrainClient` por um cliente HTTP (ver `src/brain/README.md`) e transcrever os áudios no servidor.
3. Migrar as agentes para `src/features/agentes/agents.registry.ts`, lendo o contexto por `brain.latestBrief(clientId)`.
4. Ligar o Diagnóstico a dados reais.
