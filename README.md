# Café Ipê — Cafeteria artesanal em Sinop-MT

Projeto avaliativo da disciplina **FACET-SNP-319 – Introdução ao Desenvolvimento Web (T01 · 2026.2)** – UNEMAT.

**Site no ar:** https://3blocos.github.io/cafe-ipe/

## Sobre o projeto

- **Nome:** Café Ipê
- **Objetivo:** apresentar uma cafeteria (fictícia) de Sinop-MT, mostrar o cardápio e permitir que o visitante filtre os itens e simule um pedido com o valor total.
- **Público-alvo:** moradores, estudantes e trabalhadores de Sinop que procuram um lugar para tomar café, estudar ou fazer um lanche.
- **Visual:** layout limpo e minimalista (muito espaço em branco, títulos grandes, cantos arredondados e menu translúcido), com tema claro e escuro. Todo o HTML, CSS e JavaScript foi escrito pela equipe, sem frameworks ou templates.

## Integrantes e contribuições

| Integrante | Contribuição |
|---|---|
| Nome do Integrante 1 | Estrutura HTML semântica, textos, seleção das fotos e tabela de horários |
| Nome do Integrante 2 | CSS: identidade visual, cabeçalho/menu (Flexbox) e grade do cardápio (Grid) |
| Nome do Integrante 3 | CSS: responsividade (media queries), estados `:hover`/`:focus`, pseudoelementos, tema escuro e impressão |
| Nome do Integrante 4 | JavaScript: filtro do cardápio, “Monte seu pedido” (validação e cálculo) e troca de tema |

> Substitua pelos nomes reais e ajuste as contribuições de acordo com o que cada pessoa fez.

## Como abrir o website

1. Baixe ou clone este repositório:
   ```bash
   git clone https://github.com/3blocos/cafe-ipe.git
   ```
2. Abra a pasta do projeto.
3. Dê dois cliques no arquivo **`index.html`** (ele abre no navegador). Não é necessário servidor nem instalação.

## Estrutura de arquivos

```
cafe-ipe/
├── index.html        # página inicial (única página, organizada em seções)
├── css/
│   └── style.css     # estilos, tema escuro, media queries e @media print
├── js/
│   └── main.js       # tema claro/escuro, filtro do cardápio e montagem do pedido
├── img/              # logotipo (SVG) e fotos (JPG)
└── README.md
```

## Onde cada critério aparece

### Nota 2 — HTML + CSS
| Critério | Onde |
|---|---|
| Estrutura semântica | `header`, `nav`, `main`, `section`, `article`, `footer`, `address`, `table` com `caption` e `th scope` |
| Títulos | um `h1` (seção inicial), `h2` por seção e `h3` nos cartões |
| Textos alternativos e rótulos | todas as `img` têm `alt`; campos com `<label for>` |
| CSS externo e seletores | `css/style.css`; seletores de elemento (`body`, `label`), classe (`.card`), combinador de filho (`.menu > li > a`, `.card-corpo > p`), seletores de atributo (`input[type="number"]`, `section[id]`, `.card[hidden]`, `[data-tema="escuro"]`) |
| Identidade visual | variáveis em `:root` (caramelo/café e amarelo-ipê), fonte do sistema, mesmo padrão de títulos, cartões e botões em todas as seções |
| Box model | `box-sizing: border-box` global, `.container`, margens/paddings padronizados |
| Flexbox | cabeçalho e menu, botões do hero, diferenciais da seção “Sobre”, filtros, rodapé do cartão, rodapé do site |
| Grid | `.grade-produtos` (4 → 3 → 2 → 1 colunas), `.sobre-layout`, `.pedido-layout`, `.visite-layout`, totais |
| Responsividade | media queries em 1280px, 1024px, 768px e 480px (testado em 360px e 1280px) |
| Estados e pseudoelementos | `:hover` e `:focus` em links, botões e campos; `::before` no rótulo das seções, nos diferenciais e no brilho do hero; `::after` no menu e no link “Montar pedido ›” |
| Posicionamento | `position: sticky` no cabeçalho, `position: absolute` no selo “Novo/Mais pedido” sobre o cartão (`position: relative`) |
| Impressão | `@media print` oculta menu, filtros e formulário e imprime o cardápio completo em 2 colunas |

### Nota 3 — JavaScript (`js/main.js`)
**Funcionalidades:** filtro do cardápio, “Monte seu pedido” e alternância de tema claro/escuro.

| Critério | Como foi atendido |
|---|---|
| Evento | `click` nos botões de categoria, “Adicionar”, “Remover”, “Limpar pedido” e tema; `input` na busca; `submit` no formulário |
| Lógica | condições do filtro (categoria + texto), cálculo de subtotal com repetição (`for...of`), desconto de 10% a partir de R$ 50,00, limite de 20 unidades por item, troca de estado do tema |
| Atualização da página | cartões mostrados/ocultados, contador “Mostrando X de 8 itens”, lista do pedido criada com `createElement`, totais, contador no menu, mensagens na página e texto/ícone do botão de tema |
| Funcionamento | pode ser usado várias vezes; trata item não escolhido, quantidade vazia, decimal, negativa, acima de 20, limite por item, busca sem resultado e pedido já vazio |

## Créditos das fotos

Fotos do [Unsplash](https://unsplash.com), usadas sob a [Licença Unsplash](https://unsplash.com/license) (uso gratuito).

| Arquivo | Fotógrafo(a) |
|---|---|
| `img/hero.jpg` | [@nate_dumlao](https://unsplash.com/@nate_dumlao) |
| `img/sobre.jpg` | [@jonathanborba](https://unsplash.com/@jonathanborba) |
| `img/espresso.jpg` | [@adigold1](https://unsplash.com/@adigold1) |
| `img/cappuccino.jpg` | [@nate_dumlao](https://unsplash.com/@nate_dumlao) |
| `img/cafe-gelado.jpg` | [@demidearest](https://unsplash.com/@demidearest) |
| `img/suco-laranja.jpg` | [@nathaliarantes](https://unsplash.com/@nathaliarantes) |
| `img/pao-de-queijo.jpg` | [@rodolfoallen](https://unsplash.com/@rodolfoallen) |
| `img/mini-coxinhas.jpg` | [@leoroza](https://unsplash.com/@leoroza) |
| `img/bolo-cenoura.jpg` | [@fernandostahelin](https://unsplash.com/@fernandostahelin) |
| `img/brownie.jpg` | [@petitesweetsnz](https://unsplash.com/@petitesweetsnz) |

O logotipo (`img/logo.svg`) foi criado pela equipe.
