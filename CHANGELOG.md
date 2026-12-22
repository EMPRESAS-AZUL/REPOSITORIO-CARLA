# Registro de mudanças

## 0.4.0 — 22/12/2026
- Kanban personalizado por empresa: o fluxo é sugerido por regras a partir do quiz (`src/features/crm/gerarFluxo.ts`), nas trilhas escritório e empresa.
- Revisão antes de criar o quadro: renomear, reordenar, adicionar e remover áreas e etapas. Depois, em "Personalizar fluxo".
- Na trilha empresa, os cards são tarefas e obrigações. Os cards ganharam vencimento e, no escritório, serviço.
- Quiz: três perguntas novas em cada trilha sobre como o trabalho anda.

## 0.3.0 — 22/12/2026
- CRM em kanban (`/app/crm`) com 12 etapas, da Captação do Lead ao Offboarding, e atalho na barra lateral.
- Arrastar e soltar entre etapas (mouse ou toque), cadastro, edição, exclusão e busca de clientes.
- Etapas separadas por área (Comercial, Implantação, Rotina mensal e Relacionamento): só a área selecionada aparece. Arrastar um card sobre o nome da área abre essa área.
- Listas suspensas próprias (`src/components/Select.tsx`) no CRM e no quiz. Listas, opções do quiz e abas de Notificações usam o mesmo padrão de item selecionado das áreas do CRM.
- Rolagem automática do quadro quando o mouse encosta no canto esquerdo ou direito.

## 0.2.0 — 21/12/2026
- Quiz do primeiro acesso refeito: tronco comum e duas trilhas (escritório de contabilidade e empresa), com campos, múltipla escolha e limites de escolha.
- Etapa "Conte com as suas palavras": relato escrito (até 3.000 caracteres) e até 3 áudios de 2 minutos, com ondas ao vivo e transcrição automática quando o navegador permite.
- Revisão final com edição de cada resposta e botão "Liberar para o cérebro".
- Cérebro central (`src/brain`): cache por ID do cliente em IndexedDB, fila de gravação, briefing `carla.brief/v1` e fila de envio (outbox).
- Painel "Cérebro central" na página Agentes, com status, briefing (resumo e JSON) e áudios.

## 0.1.0 — 21/12/2026
- Identidade da marca Carla: logotipo, mascote robô e paleta roxa com acento pêssego.
- Login com painel líquido, robô que acena, tapa os olhos na senha e atravessa o card.
- Transição de boas-vindas e revelação do CRM.
- CRM com barra lateral (Diagnóstico e Agentes), painel de Diagnóstico com dados de exemplo e área reservada às agentes.
