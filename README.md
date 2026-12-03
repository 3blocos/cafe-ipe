# Café Ipê — Cafeteria artesanal em Sinop-MT

Projeto avaliativo da disciplina **FACET-SNP-319 – Introdução ao Desenvolvimento Web (T01 · 2026.2)** – UNEMAT.

**Site no ar:** https://3blocos.github.io/cafe-ipe/

## Sobre o projeto

- **Nome:** Café Ipê
- **Objetivo:** apresentar uma cafeteria (fictícia) de Sinop-MT, mostrar o cardápio e permitir que o visitante filtre os itens, monte um carrinho e envie o pedido pelo WhatsApp.
- **Público-alvo:** moradores, estudantes e trabalhadores de Sinop que procuram um lugar para tomar café, estudar ou fazer um lanche.
- **Visual:** layout limpo e minimalista (muito espaço em branco, títulos grandes, cantos arredondados e menu translúcido), com tema claro e escuro. O site usa HTML, CSS e JavaScript próprios, sem frameworks ou templates prontos.

> O café, o endereço e o e-mail são fictícios. O login é só uma demonstração: não existe cadastro real e nenhum dado é enviado.

## Integrantes e contribuições

Projeto individual.

| Integrante | Contribuição |
|---|---|
| Rafael Silva Torquato | Responsável por todo o projeto: estrutura HTML, estilos CSS, JavaScript, conteúdo, seleção das fotos e publicação |

## Como abrir o website

1. Baixe ou clone este repositório:
   ```bash
   git clone https://github.com/3blocos/cafe-ipe.git
   ```
2. Abra a pasta do projeto.
3. Dê dois cliques no arquivo **`index.html`** (ele abre no navegador). Não é necessário servidor nem instalação.

O mapa da seção “Visite” é carregado do Google Maps, então só aparece com internet. Todo o resto funciona sem conexão.

## Estrutura de arquivos

```
cafe-ipe/
├── index.html        # página inicial (única página, organizada em seções)
├── css/
│   └── style.css     # estilos, tema escuro, media queries e @media print
├── js/
│   └── main.js       # tema, abertura interativa, filtro, carrinho, vitrine, login e aviso de horário
├── img/              # logotipo (SVG) e fotos (JPG)
└── README.md
```

## Onde cada critério aparece

### Nota 2 — HTML + CSS
| Critério | Onde |
|---|---|
| Estrutura semântica | `header`, `nav`, `main`, `section`, `article`, `aside` (carrinho), `footer`, `address`, `ol`/`ul`, `table` com `caption` e `th scope` |
| Títulos | um `h1` (abertura), `h2` por seção e `h3` nos cartões |
| Textos alternativos e rótulos | todas as `img` têm `alt`; campos com `<label for>`; botões só com ícone têm `aria-label`; o mapa (`iframe`) tem `title` |
| CSS externo e seletores | `css/style.css`; seletores de elemento (`body`, `label`), classe (`.card`), combinador de filho (`.menu > li > a`, `.card-corpo > p`), seletores de atributo (`input[type="text"]`, `section[id]`, `.card[hidden]`, `[data-tema="escuro"]`) |
| Identidade visual | variáveis em `:root` (caramelo/café e amarelo-ipê), fonte do sistema nos textos e fonte serifada itálica nos rótulos das seções, mesmo padrão de cartões e botões em todo o site |
| Box model | `box-sizing: border-box` global, `.container`, margens/paddings padronizados |
| Flexbox | cabeçalho, menu e ícones do topo, abertura, diferenciais da seção “Sobre”, filtros, rodapé do cartão, cartões da vitrine, carrinho lateral |
| Grid | `.grade-produtos` (4 → 3 → 2 → 1 colunas), `.vitrine` (mosaico: um cartão ocupa 2 linhas e outro 2 colunas), `.sobre-layout`, `.passos`, `.visite-layout`, `.rodape-grade`, itens do carrinho |
| Responsividade | media queries em 1280px, 1024px, 768px e 480px (testado em 360, 480, 600, 768, 800, 1024, 1100 e 1280px, sem rolagem horizontal) |
| Estados e pseudoelementos | `:hover` e `:focus` em links, botões e campos; `::before` no véu da abertura, no degradê dos combos, na seta de rolar, nos números dos passos e na bolinha do aviso de horário e nas estrelas da tela do enigma; `::after` no menu, na chamada do enigma, no link “Ver os combos ›”, na etiqueta “hoje” da tabela e na etiqueta do botão do WhatsApp |
| Posicionamento | `position: sticky` no cabeçalho; `absolute` no selo dos cartões, nas fotos de fundo (abertura e combos) e no painel de login; `fixed` no carrinho lateral, no botão do WhatsApp e na tela do enigma |
| Impressão | `@media print` oculta menu, ícones, filtros, vitrine, mapa, carrinho e botão do WhatsApp, e imprime o cardápio completo em 2 colunas |

### Nota 3 — JavaScript (`js/main.js`)
**Funcionalidades:** filtro do cardápio, carrinho lateral com cálculo do total, vitrine de combos, login de demonstração com validação, aviso “Aberto agora / Fechado”, enigma da casa, troca de tema e abertura interativa.

| Critério | Como foi atendido |
|---|---|
| Evento | `click` (categorias, “Adicionar” dos cartões e dos combos, ícones do topo, `+`/`−`, “Remover”, “Finalizar”, tema), `input` na busca, `submit` no login e no enigma, `mousemove` na abertura, `keydown` (tecla Esc fecha o carrinho e o login) |
| Lógica | condições do filtro (categoria + texto); soma do carrinho com repetição (`for...of`); desconto de 10% a partir de R$ 50,00; limite de 20 unidades por item; preço de cada combo calculado a partir dos itens (`data-itens`); validação de e-mail e senha; comparação do dia e da hora atuais com a tabela de horários; conferência da resposta do enigma e do valor do carrinho; montagem do texto do pedido para o WhatsApp |
| Atualização da página | cartões mostrados/ocultados e contador “Mostrando X de 8 itens”; itens do carrinho criados a partir de um `<template>`; totais e bolinha de quantidade no ícone do carrinho; mensagens de erro e sucesso na própria página; inicial do nome no ícone após o login; aviso verde/vermelho de horário e etiqueta “hoje” na tabela; pista e tela de surpresa do enigma; texto/ícone do botão de tema |
| Funcionamento | pode ser usado várias vezes; trata limite por item (também nos combos), carrinho vazio ao finalizar ou limpar, busca sem resultado, e-mail vazio ou inválido, senha curta e resposta do enigma vazia, que não é número ou errada; o aviso de horário é recalculado a cada minuto |

## Enigma da casa

O site tem um enigma, em homenagem ao livro *O Guia do Mochileiro das Galáxias*, de Douglas Adams. A chamada fica na abertura, a pergunta fica no rodapé e a surpresa aparece para quem descobre o que fazer com a resposta. A solução não está neste arquivo.

## WhatsApp

O botão flutuante, o botão do rodapé e o “Finalizar pelo WhatsApp” abrem uma conversa com o número de contato do projeto. Para trocar o número, altere:

- a constante `TELEFONE_WHATSAPP` em `js/main.js`;
- os dois links `https://wa.me/...` em `index.html`.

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

O logotipo (`img/logo.svg`) e os ícones são desenhos próprios do projeto, em SVG.
