# CARLA — Sistema de Contabilidade

CRM de contabilidade da Azul Soluções Empresariais, com área reservada para as agentes de IA.

## Stack

- **Vite + React 18 + TypeScript**
- **Framer Motion** para as animações de interface e **CSS** para o mascote
- **React Router** para as rotas
- **lucide-react** para os ícones

## Como rodar

```bash
npm install
npm run dev
```

Abra http://localhost:5173

## Fluxo

1. **Login** (`/login`): card com painel líquido. Entrar e criar conta trocam de lado com a onda.
2. **Quiz do primeiro acesso**: depois do primeiro login, o robô atravessa o card e faz cerca de 20 perguntas, em duas trilhas: escritório de contabilidade ou empresa. No fim, o cliente pode escrever um relato e gravar até 3 áudios, revisa tudo e clica em **Liberar para o cérebro**.
3. **Transição**: "Bem-vindo, estamos preparando seu sistema", depois a revelação do CRM.
4. **CRM** (`/app`): barra lateral com **Diagnóstico**, **CRM** (kanban) e **Agentes**.

## Estrutura

```
src/
  brand/          logotipo e mascote (identidade em docs/BRAND.md)
  components/     TextReveal, CountUp, Select
  lib/            física do líquido e variantes de movimento
  brain/          cérebro central: perguntas, cache por ID, briefing das agentes (ver src/brain/README.md)
  services/       autenticação local (provisória), perfil e sessão
  features/
    auth/         login, criar conta e quiz
    welcome/      transição de boas-vindas
    shell/        moldura do CRM e barra lateral
    diagnostico/  painel de diagnóstico (dados de exemplo em demoData.ts)
    crm/          kanban com fluxo por empresa (regras em gerarFluxo.ts)
    agentes/      área reservada às agentes (agents.registry.ts)
```

## Documentação

- [Arquitetura](docs/ARQUITETURA.md)
- [Identidade visual](docs/BRAND.md)
- [Cérebro central](src/brain/README.md)
- [Área das agentes](src/features/agentes/README.md)
- [Registro de mudanças](CHANGELOG.md)

## Observações

- A autenticação é **local e provisória**: as contas ficam no `localStorage`, com a senha em hash SHA-256. Ela deve ser trocada por um backend real antes de ir para produção.
- O cérebro central ainda roda **no navegador** (IndexedDB). A troca por um backend está descrita em `src/brain/README.md`.
- Os números do Diagnóstico são **dados de exemplo** até a integração das agentes.
