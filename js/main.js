/* ==========================================================
   Café Ipê — main.js
   ----------------------------------------------------------
   Funcionalidades:
   0. Alternar tema claro/escuro, com indicação do tema atual
   1. Filtro do cardápio (clique nos botões de categoria e
      digitação no campo de busca)
   2. Monte seu pedido: adiciona itens, valida os dados,
      calcula subtotal, desconto e total e atualiza a página
   ========================================================== */


/* ---------- 0. TEMA CLARO / ESCURO ---------- */

const btnTema = document.getElementById('btn-tema');
const iconeTema = document.getElementById('icone-tema');
const textoTema = document.getElementById('texto-tema');

// Aplica o tema no <html> e atualiza o botão para mostrar o tema atual
function aplicarTema(tema) {
  document.documentElement.dataset.tema = tema;

  if (tema === 'escuro') {
    iconeTema.textContent = '☾';
    textoTema.textContent = 'Tema escuro';
    btnTema.setAttribute('aria-pressed', 'true');
    btnTema.title = 'Tema escuro ativo. Clique para usar o tema claro.';
  } else {
    iconeTema.textContent = '☀';
    textoTema.textContent = 'Tema claro';
    btnTema.setAttribute('aria-pressed', 'false');
    btnTema.title = 'Tema claro ativo. Clique para usar o tema escuro.';
  }
}

// Tema inicial: o último escolhido pelo visitante ou o tema do sistema
let temaSalvo = null;
try {
  temaSalvo = localStorage.getItem('tema');
} catch (erro) {
  temaSalvo = null; // navegador bloqueou o armazenamento; segue sem salvar
}

if (temaSalvo === 'claro' || temaSalvo === 'escuro') {
  aplicarTema(temaSalvo);
} else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
  aplicarTema('escuro');
} else {
  aplicarTema('claro');
}

// Evento de clique: troca o tema e guarda a escolha
btnTema.addEventListener('click', function () {
  const temaAtual = document.documentElement.dataset.tema;
  const novoTema = temaAtual === 'escuro' ? 'claro' : 'escuro';

  aplicarTema(novoTema);

  try {
    localStorage.setItem('tema', novoTema);
  } catch (erro) {
    // sem armazenamento: o tema funciona, só não fica salvo
  }
});


/* ---------- 1. FILTRO DO CARDÁPIO ---------- */

const botoesFiltro = document.querySelectorAll('.btn-filtro');
const campoBusca = document.getElementById('busca');
const cards = document.querySelectorAll('.card');
const contadorResultado = document.getElementById('contador-resultado');
const semResultado = document.getElementById('sem-resultado');
const btnLimparFiltro = document.getElementById('limpar-filtro');

// Guarda a categoria escolhida ("todos", "quentes", "geladas"...)
let categoriaAtual = 'todos';

// Deixa o texto em minúsculas e sem acentos.
// Assim, digitar "pao" também encontra "Pão de queijo".
function normalizarTexto(texto) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim();
}

// Mostra ou esconde cada cartão de acordo com a categoria e a busca
function filtrarCardapio() {
  const termo = normalizarTexto(campoBusca.value);
  let quantidadeVisivel = 0;

  for (const card of cards) {
    const categoria = card.dataset.categoria;
    const nome = normalizarTexto(card.querySelector('h3').textContent);

    const combinaCategoria = categoriaAtual === 'todos' || categoria === categoriaAtual;
    const combinaBusca = termo === '' || nome.includes(termo);

    if (combinaCategoria && combinaBusca) {
      card.hidden = false;
      quantidadeVisivel++;
    } else {
      card.hidden = true;
    }
  }

  contadorResultado.textContent = `Mostrando ${quantidadeVisivel} de ${cards.length} itens`;
  semResultado.hidden = quantidadeVisivel > 0;
}

// Marca visualmente qual botão de categoria está ativo
function selecionarCategoria(categoria) {
  categoriaAtual = categoria;

  for (const botao of botoesFiltro) {
    const ativo = botao.dataset.filtro === categoria;
    botao.classList.toggle('ativo', ativo);
    botao.setAttribute('aria-pressed', ativo);
  }

  filtrarCardapio();
}

// Evento de clique em cada botão de categoria
for (const botao of botoesFiltro) {
  botao.addEventListener('click', function () {
    selecionarCategoria(botao.dataset.filtro);
  });
}

// Evento de digitação no campo de busca
campoBusca.addEventListener('input', filtrarCardapio);

// Botão "Mostrar todos os itens" (aparece quando nada é encontrado)
btnLimparFiltro.addEventListener('click', function () {
  campoBusca.value = '';
  selecionarCategoria('todos');
  campoBusca.focus();
});


/* ---------- 2. MONTE SEU PEDIDO ---------- */

const LIMITE_POR_ITEM = 20;
const VALOR_MINIMO_DESCONTO = 50;
const PERCENTUAL_DESCONTO = 0.1; // 10%

const formPedido = document.getElementById('form-pedido');
const selectProduto = document.getElementById('produto');
const campoQuantidade = document.getElementById('quantidade');
const mensagemPedido = document.getElementById('mensagem-pedido');
const listaPedido = document.getElementById('lista-pedido');
const valorSubtotal = document.getElementById('valor-subtotal');
const valorDesconto = document.getElementById('valor-desconto');
const valorTotal = document.getElementById('valor-total');
const avisoDesconto = document.getElementById('aviso-desconto');
const btnLimparPedido = document.getElementById('limpar-pedido');
const contadorMenu = document.getElementById('contador-pedido');
const botoesAdicionar = document.querySelectorAll('.btn-adicionar');

// Lista de itens do pedido. Cada item: { id: 'espresso', quantidade: 2 }
let pedido = [];

// Formata um número como moeda brasileira (ex.: 9.5 -> "R$ 9,50")
function formatarMoeda(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// Monta o catálogo de produtos lendo os dados dos próprios cartões
// e cria as opções do <select> automaticamente.
const produtos = {};

for (const card of cards) {
  const id = card.dataset.id;
  const nome = card.querySelector('h3').textContent;
  const preco = Number(card.dataset.preco);

  produtos[id] = { nome: nome, preco: preco };

  const opcao = document.createElement('option');
  opcao.value = id;
  opcao.textContent = `${nome} — ${formatarMoeda(preco)}`;
  selectProduto.appendChild(opcao);
}

// Exibe uma mensagem de erro ou sucesso dentro da página
function mostrarMensagem(texto, tipo) {
  mensagemPedido.textContent = texto;
  mensagemPedido.className = 'mensagem ' + tipo;
}

function limparErros() {
  selectProduto.classList.remove('campo-invalido');
  campoQuantidade.classList.remove('campo-invalido');
}

// Procura um item no pedido pelo id. Retorna o item ou undefined.
function buscarItem(id) {
  for (const item of pedido) {
    if (item.id === id) {
      return item;
    }
  }
  return undefined;
}

// Adiciona uma quantidade de um produto ao pedido.
// Retorna true se conseguiu e false se passaria do limite.
function adicionarAoPedido(id, quantidade) {
  const itemExistente = buscarItem(id);
  const quantidadeAtual = itemExistente ? itemExistente.quantidade : 0;

  if (quantidadeAtual + quantidade > LIMITE_POR_ITEM) {
    return false;
  }

  if (itemExistente) {
    itemExistente.quantidade += quantidade;
  } else {
    pedido.push({ id: id, quantidade: quantidade });
  }

  atualizarPedido();
  return true;
}

function removerDoPedido(id) {
  const nome = produtos[id].nome;
  pedido = pedido.filter(function (item) {
    return item.id !== id;
  });
  atualizarPedido();
  mostrarMensagem(`${nome} foi removido do pedido.`, 'sucesso');
}

// Redesenha a lista do pedido e recalcula os valores
function atualizarPedido() {
  listaPedido.innerHTML = '';

  let subtotal = 0;
  let totalItens = 0;

  if (pedido.length === 0) {
    const itemVazio = document.createElement('li');
    itemVazio.className = 'pedido-vazio';
    itemVazio.textContent = 'Seu pedido está vazio. Adicione itens do cardápio.';
    listaPedido.appendChild(itemVazio);
  }

  for (const item of pedido) {
    const produto = produtos[item.id];
    const valorItem = produto.preco * item.quantidade;

    subtotal += valorItem;
    totalItens += item.quantidade;

    // Monta: <li><span><strong>2x</strong> Nome <small>R$ ...</small></span><button>Remover</button></li>
    const li = document.createElement('li');

    const info = document.createElement('span');
    const quantidadeTexto = document.createElement('strong');
    quantidadeTexto.textContent = `${item.quantidade}x `;
    const valorTexto = document.createElement('small');
    valorTexto.textContent = ` — ${formatarMoeda(valorItem)}`;
    info.append(quantidadeTexto, produto.nome, valorTexto);

    const botaoRemover = document.createElement('button');
    botaoRemover.type = 'button';
    botaoRemover.className = 'btn-remover';
    botaoRemover.textContent = 'Remover';
    botaoRemover.setAttribute('aria-label', `Remover ${produto.nome} do pedido`);
    botaoRemover.addEventListener('click', function () {
      removerDoPedido(item.id);
    });

    li.append(info, botaoRemover);
    listaPedido.appendChild(li);
  }

  // Regra de desconto: 10% para pedidos a partir de R$ 50,00
  let desconto = 0;
  if (subtotal >= VALOR_MINIMO_DESCONTO) {
    desconto = subtotal * PERCENTUAL_DESCONTO;
  }
  const total = subtotal - desconto;

  valorSubtotal.textContent = formatarMoeda(subtotal);
  valorDesconto.textContent = desconto > 0 ? '- ' + formatarMoeda(desconto) : formatarMoeda(0);
  valorTotal.textContent = formatarMoeda(total);
  contadorMenu.textContent = totalItens;

  if (subtotal === 0) {
    avisoDesconto.textContent = '';
  } else if (desconto > 0) {
    avisoDesconto.textContent = 'Desconto de 10% aplicado!';
  } else {
    const falta = VALOR_MINIMO_DESCONTO - subtotal;
    avisoDesconto.textContent = `Faltam ${formatarMoeda(falta)} para ganhar 10% de desconto.`;
  }
}

// Evento de envio do formulário: valida os campos e adiciona o item
formPedido.addEventListener('submit', function (evento) {
  evento.preventDefault(); // impede o recarregamento da página
  limparErros();

  const id = selectProduto.value;
  const textoQuantidade = campoQuantidade.value.trim();
  const quantidade = Number(textoQuantidade);

  if (id === '') {
    mostrarMensagem('Escolha um item do cardápio.', 'erro');
    selectProduto.classList.add('campo-invalido');
    selectProduto.focus();
    return;
  }

  if (textoQuantidade === '') {
    mostrarMensagem('Informe a quantidade (número inteiro de 1 a 20).', 'erro');
    campoQuantidade.classList.add('campo-invalido');
    campoQuantidade.focus();
    return;
  }

  if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > LIMITE_POR_ITEM) {
    mostrarMensagem(`A quantidade deve ser um número inteiro entre 1 e ${LIMITE_POR_ITEM}.`, 'erro');
    campoQuantidade.classList.add('campo-invalido');
    campoQuantidade.focus();
    return;
  }

  const nome = produtos[id].nome;

  if (!adicionarAoPedido(id, quantidade)) {
    const atual = buscarItem(id).quantidade;
    mostrarMensagem(
      `Limite de ${LIMITE_POR_ITEM} unidades por item. Você já tem ${atual}x ${nome} no pedido.`,
      'erro'
    );
    campoQuantidade.classList.add('campo-invalido');
    campoQuantidade.focus();
    return;
  }

  mostrarMensagem(`${quantidade}x ${nome} adicionado(s) ao pedido.`, 'sucesso');
  formPedido.reset();
  selectProduto.focus();
});

// Evento de clique nos botões "Adicionar" dos cartões (1 unidade)
for (const botao of botoesAdicionar) {
  botao.addEventListener('click', function () {
    const id = botao.dataset.id;
    const nome = produtos[id].nome;

    if (adicionarAoPedido(id, 1)) {
      mostrarMensagem(`1x ${nome} adicionado ao pedido.`, 'sucesso');
      botao.textContent = 'Adicionado ✓';
      botao.classList.add('confirmado');
    } else {
      mostrarMensagem(`Limite de ${LIMITE_POR_ITEM} unidades de ${nome} atingido.`, 'erro');
      botao.textContent = 'Limite atingido';
    }

    // Depois de 1,2 segundo o botão volta ao texto original
    setTimeout(function () {
      botao.textContent = 'Adicionar';
      botao.classList.remove('confirmado');
    }, 1200);
  });
}

// Evento de clique no botão "Limpar pedido"
btnLimparPedido.addEventListener('click', function () {
  limparErros();

  if (pedido.length === 0) {
    mostrarMensagem('O pedido já está vazio.', 'erro');
    return;
  }

  pedido = [];
  atualizarPedido();
  mostrarMensagem('Pedido limpo. Você pode começar de novo.', 'sucesso');
});


/* ---------- Estado inicial da página ---------- */
filtrarCardapio();
atualizarPedido();
