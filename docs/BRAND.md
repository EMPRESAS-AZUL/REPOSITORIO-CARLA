# Carla — Identidade visual

## Conceito
**Carla** é a plataforma de contabilidade com agentes de IA da Azul Soluções Empresariais.
A marca combina a precisão da contabilidade com um mascote simpático: um robô inspirado
no logotipo do Android, que acena, reage e acompanha o cliente desde o primeiro acesso.

Assinatura: **"Contabilidade viva."**

## Mascote
- Corpo em lilás claro (sobre o roxo) ou violeta (sobre fundos claros).
- Antenas com **pontas pêssego** e uma **luz pêssego no peito** que pulsa — o "coração" da Carla.
- Bochechas pêssego, olhos que seguem o cursor e piscam.
- Poses: `idle`, `wave` (acena), `cover` (tapa os olhos quando a senha é digitada),
  `walk` (atravessa o card), `think` (durante o quiz) e `celebrate`.
- Componente: `src/brand/Robot.tsx` · animações em `src/brand/robot.css`.

## Logotipo
- Símbolo: a cabeça do mascote (meia-lua + antenas com pontas pêssego).
- Wordmark: `carla.` em Plus Jakarta Sans 800, com o ponto em pêssego.
- Componente: `src/brand/Logo.tsx` (`Logo` e `LogoMark`, com versão animada de desenho).

## Cores
| Token | Hex | Uso |
|---|---|---|
| `--ink-900` | `#1c0b36` | Base escura: sidebar, hero, botões primários |
| `--ink-950` | `#12062a` | Fundo das transições |
| `--violet-600` | `#7c3aed` | Roxo principal da marca |
| `--violet-500` | `#8b5cf6` | Destaques, gráficos |
| `--violet-300` | `#c4b5fd` | Item ativo da sidebar, símbolo sobre escuro |
| `--violet-100` | `#eee6ff` | Superfícies suaves, badges |
| `--peach-400` | `#ffb38a` | Acento quente: CTA, itálicos, detalhes do mascote |
| `--peach-100` | `#ffece2` | Superfícies quentes |

O roxo substitui o verde-escuro da referência; o pêssego mantém o papel do laranja como acento.

## Tipografia
- **Plus Jakarta Sans** (variável) para interface e títulos (títulos com tracking negativo).
- **Instrument Serif itálico** para palavras de ênfase ("*viva*", "*em dia*", o nome do cliente).

## Itens selecionáveis
- Selecionado: fundo `--ink-900`, texto branco e formato de pílula, igual em áreas, abas, listas e opções do quiz.
- Sob o cursor: fundo `--violet-100`.
- Sobre fundo escuro (barra lateral, Cérebro central), o selecionado é claro com texto `--ink-900`.
- Listas suspensas: `src/components/Select.tsx`, nunca o `<select>` do navegador.

## Movimento
- Cards entram escalonados: sobem, saem do desfoque e ganham escala (`cardIn`).
- Títulos entram letra por letra saindo do desfoque (`TextReveal`).
- Números rolam de zero até o valor (`CountUp`).
- Hover eleva o card em 5 px com mola.
- Login: painel líquido com física de molas amortecidas a 120 Hz (`src/lib/liquid.ts`).
- Transição de boas-vindas: o símbolo se desenha, os passos de preparação são marcados
  e o CRM é revelado por um círculo que se expande a partir do canto superior esquerdo.
