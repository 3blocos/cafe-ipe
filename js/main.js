/* ==========================================================
   Café Ipê — main.js
   ----------------------------------------------------------
   1. Tema claro/escuro, com indicação do tema atual
   2. Abertura interativa (luz que segue o mouse e frase que troca)
   3. Filtro do cardápio (botões de categoria + campo de busca)
   4. Carrinho: itens, quantidades, desconto e totais
   5. Carrinho lateral: abrir, fechar e finalizar pelo WhatsApp
   6. Vitrine de combos (um clique adiciona vários itens)
   7. Login de demonstração (com validação)
   8. Aviso "Aberto agora" / "Fechado", conforme o horário
   9. Enigma da casa (formulário do rodapé + pedido de R$ 42,00)
   ========================================================== */


/* ---------- 1. TEMA CLARO / ESCURO ---------- */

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


/* ---------- 2. ABERTURA INTERATIVA ---------- */

const hero = document.querySelector('.hero');
const fraseRotativa = document.getElementById('frase-rotativa');

// Frases que se revezam na segunda linha do título
const frases = ['Feito na hora.', 'Do jeito certo.', 'Com carinho.', 'Perto de você.'];
let indiceFrase = 0;

// Respeita quem configurou o sistema para ter menos animações
const reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Evento de movimento do mouse: a luz acompanha o ponteiro
// e a foto de fundo se desloca um pouco para o lado oposto.
hero.addEventListener('mousemove', function (evento) {
  const area = hero.getBoundingClientRect();
  const x = (evento.clientX - area.left) / area.width;  // 0 (esquerda) a 1 (direita)
  const y = (evento.clientY - area.top) / area.height;  // 0 (topo) a 1 (base)

  hero.style.setProperty('--x', (x * 100) + '%');
  hero.style.setProperty('--y', (y * 100) + '%');

  if (!reduzirMovimento) {
    hero.style.setProperty('--mx', (x - 0.5).toFixed(3));
    hero.style.setProperty('--my', (y - 0.5).toFixed(3));
  }
});

// Quando o mouse sai da abertura, a luz e a foto voltam para o centro
hero.addEventListener('mouseleave', function () {
  hero.style.setProperty('--x', '50%');
  hero.style.setProperty('--y', '42%');
  hero.style.setProperty('--mx', '0');
  hero.style.setProperty('--my', '0');
});

// Esconde a frase atual, troca o texto e mostra a próxima
function trocarFrase() {
  fraseRotativa.classList.add('saindo');

  setTimeout(function () {
    indiceFrase++;
    if (indiceFrase >= frases.length) {
      indiceFrase = 0;
    }
    fraseRotativa.textContent = frases[indiceFrase];
    fraseRotativa.classList.remove('saindo');
  }, 350);
}

if (!reduzirMovimento) {
  setInterval(trocarFrase, 3000);
}


/* ---------- 3. FILTRO DO CARDÁPIO ---------- */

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


/* ---------- 4. CARRINHO: ITENS, QUANTIDADES E TOTAIS ---------- */

const LIMITE_POR_ITEM = 20;
const VALOR_MINIMO_DESCONTO = 50;
const PERCENTUAL_DESCONTO = 0.1; // 10%

// Enigma da casa, em homenagem ao livro "O Guia do Mochileiro das Galáxias",
// de Douglas Adams, em que a resposta para a vida, o universo e tudo mais é 42.
// Aqui, um pedido de exatamente R$ 42,00 ganha 42% de desconto.
const RESPOSTA_DO_ENIGMA = 42;
const DESCONTO_DO_ENIGMA = 0.42; // 42%

// Número do WhatsApp: 55 (Brasil) + DDD + número, só com dígitos.
// Se trocar aqui, troque também nos dois links "wa.me" do index.html.
const TELEFONE_WHATSAPP = '5566996763458';

const carrinho = document.getElementById('carrinho');
const fundoCarrinho = document.getElementById('fundo-carrinho');
const btnCarrinho = document.getElementById('btn-carrinho');
const btnFecharCarrinho = document.getElementById('fechar-carrinho');
const listaPedido = document.getElementById('lista-pedido');
const modeloItem = document.getElementById('modelo-item');
const valorSubtotal = document.getElementById('valor-subtotal');
const valorDesconto = document.getElementById('valor-desconto');
const valorTotal = document.getElementById('valor-total');
const avisoDesconto = document.getElementById('aviso-desconto');
const mensagemCarrinho = document.getElementById('mensagem-carrinho');
const btnFinalizar = document.getElementById('finalizar-pedido');
const btnLimparPedido = document.getElementById('limpar-pedido');
const contadorCarrinho = document.getElementById('contador-pedido');
const botoesAdicionar = document.querySelectorAll('.btn-adicionar');

// Lista de itens do carrinho. Cada item: { id: 'espresso', quantidade: 2 }
let pedido = [];

// Lembra se o carrinho já estava em R$ 42,00, para a surpresa do enigma
// aparecer só no momento em que o valor é atingido
let enigmaEstavaResolvido = false;

// Formata um número como moeda brasileira (ex.: 9.5 -> "R$ 9,50")
function formatarMoeda(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// Escreve "1 item", "3 itens" ou "nenhum item"
function textoQuantidadeItens(quantidade) {
  if (quantidade === 0) {
    return 'nenhum item';
  }
  if (quantidade === 1) {
    return '1 item';
  }
  return quantidade + ' itens';
}

// Exibe uma mensagem de erro ou de sucesso dentro da página
function mostrarMensagem(elemento, texto, tipo) {
  elemento.textContent = texto;
  elemento.className = 'mensagem ' + tipo;
}

function limparMensagem(elemento) {
  elemento.textContent = '';
  elemento.className = 'mensagem';
}

// Monta o catálogo de produtos lendo os dados dos próprios cartões
const produtos = {};

for (const card of cards) {
  produtos[card.dataset.id] = {
    nome: card.querySelector('h3').textContent,
    preco: Number(card.dataset.preco),
    foto: card.querySelector('img').getAttribute('src')
  };
}

// Procura um item no carrinho pelo id. Retorna o item ou undefined.
function buscarItem(id) {
  for (const item of pedido) {
    if (item.id === id) {
      return item;
    }
  }
  return undefined;
}

// Adiciona uma quantidade de um produto ao carrinho.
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

// Botões "+" e "−" do carrinho: diferenca vale +1 ou -1
function alterarQuantidade(id, diferenca) {
  const item = buscarItem(id);
  const novaQuantidade = item.quantidade + diferenca;

  if (novaQuantidade < 1) {
    removerDoPedido(id);
    return;
  }

  if (novaQuantidade > LIMITE_POR_ITEM) {
    mostrarMensagem(mensagemCarrinho, `Limite de ${LIMITE_POR_ITEM} unidades por item.`, 'erro');
    return;
  }

  item.quantidade = novaQuantidade;
  limparMensagem(mensagemCarrinho);
  atualizarPedido();
}

function removerDoPedido(id) {
  const nome = produtos[id].nome;

  pedido = pedido.filter(function (item) {
    return item.id !== id;
  });

  atualizarPedido();
  mostrarMensagem(mensagemCarrinho, `${nome} foi removido do carrinho.`, 'sucesso');
}

// Soma os itens e aplica as regras de desconto:
// - 10% para pedidos a partir de R$ 50,00
// - 42% para um pedido de exatamente R$ 42,00 (enigma da casa)
function calcularTotais() {
  let subtotal = 0;
  let quantidadeItens = 0;

  for (const item of pedido) {
    subtotal += produtos[item.id].preco * item.quantidade;
    quantidadeItens += item.quantidade;
  }

  // Compara em centavos (4200) para não depender das casas decimais
  const enigmaResolvido = Math.round(subtotal * 100) === RESPOSTA_DO_ENIGMA * 100;

  let desconto = 0;
  if (enigmaResolvido) {
    desconto = subtotal * DESCONTO_DO_ENIGMA;
  } else if (subtotal >= VALOR_MINIMO_DESCONTO) {
    desconto = subtotal * PERCENTUAL_DESCONTO;
  }

  return {
    subtotal: subtotal,
    desconto: desconto,
    total: subtotal - desconto,
    quantidadeItens: quantidadeItens,
    enigmaResolvido: enigmaResolvido
  };
}

// Redesenha a lista do carrinho e atualiza todos os valores da página
function atualizarPedido() {
  listaPedido.innerHTML = '';

  if (pedido.length === 0) {
    const itemVazio = document.createElement('li');
    itemVazio.className = 'pedido-vazio';
    itemVazio.textContent = 'Seu carrinho está vazio. Adicione itens do cardápio.';
    listaPedido.appendChild(itemVazio);
  }

  for (const item of pedido) {
    const produto = produtos[item.id];

    // Copia o <template id="modelo-item"> do HTML e preenche os dados
    const linha = modeloItem.content.cloneNode(true);

    linha.querySelector('img').src = produto.foto;
    linha.querySelector('.item-nome').textContent = produto.nome;
    linha.querySelector('.item-preco').textContent = formatarMoeda(produto.preco) + ' cada';
    linha.querySelector('.item-qtd').textContent = item.quantidade;
    linha.querySelector('.item-total').textContent = formatarMoeda(produto.preco * item.quantidade);

    const btnMenos = linha.querySelector('.btn-menos');
    btnMenos.setAttribute('aria-label', `Diminuir quantidade de ${produto.nome}`);
    btnMenos.addEventListener('click', function () {
      alterarQuantidade(item.id, -1);
    });

    const btnMais = linha.querySelector('.btn-mais');
    btnMais.setAttribute('aria-label', `Aumentar quantidade de ${produto.nome}`);
    btnMais.addEventListener('click', function () {
      alterarQuantidade(item.id, 1);
    });

    const btnRemover = linha.querySelector('.btn-remover');
    btnRemover.setAttribute('aria-label', `Remover ${produto.nome} do carrinho`);
    btnRemover.addEventListener('click', function () {
      removerDoPedido(item.id);
    });

    listaPedido.appendChild(linha);
  }

  const totais = calcularTotais();
  const textoItens = textoQuantidadeItens(totais.quantidadeItens);

  // Valores dentro do carrinho
  valorSubtotal.textContent = formatarMoeda(totais.subtotal);
  valorDesconto.textContent = totais.desconto > 0 ? '- ' + formatarMoeda(totais.desconto) : formatarMoeda(0);
  valorTotal.textContent = formatarMoeda(totais.total);

  // A classe "enigma" dá destaque ao aviso quando o pedido custa R$ 42,00
  avisoDesconto.classList.toggle('enigma', totais.enigmaResolvido);

  if (totais.subtotal === 0) {
    avisoDesconto.textContent = '';
  } else if (totais.enigmaResolvido) {
    avisoDesconto.textContent = 'R$ 42,00: a resposta para a vida, o universo e tudo mais! Você ganhou 42% de desconto. Não esqueça a toalha.';
  } else if (totais.desconto > 0) {
    avisoDesconto.textContent = 'Desconto de 10% aplicado!';
  } else {
    const falta = VALOR_MINIMO_DESCONTO - totais.subtotal;
    avisoDesconto.textContent = `Faltam ${formatarMoeda(falta)} para ganhar 10% de desconto.`;
  }

  // Bolinha com a quantidade no ícone do carrinho (some quando está vazio)
  contadorCarrinho.textContent = totais.quantidadeItens;
  contadorCarrinho.hidden = totais.quantidadeItens === 0;
  btnCarrinho.setAttribute('aria-label', `Abrir carrinho (${textoItens})`);

  // Enigma da casa: se o carrinho acabou de chegar a R$ 42,00, mostra a
  // surpresa um instante depois (tempo de o carrinho terminar de abrir)
  if (totais.enigmaResolvido && !enigmaEstavaResolvido) {
    setTimeout(mostrarSurpresaDoEnigma, 600);
  }
  enigmaEstavaResolvido = totais.enigmaResolvido;
}

// Evento de clique nos botões "Adicionar" dos cartões:
// coloca 1 unidade no carrinho e abre o carrinho na lateral
for (const botao of botoesAdicionar) {
  botao.addEventListener('click', function () {
    const id = botao.dataset.id;

    if (adicionarAoPedido(id, 1)) {
      limparMensagem(mensagemCarrinho);
    } else {
      mostrarMensagem(
        mensagemCarrinho,
        `Limite de ${LIMITE_POR_ITEM} unidades de ${produtos[id].nome} atingido.`,
        'erro'
      );
    }

    abrirCarrinho();
  });
}

// Evento de clique no botão "Limpar carrinho"
btnLimparPedido.addEventListener('click', function () {
  if (pedido.length === 0) {
    mostrarMensagem(mensagemCarrinho, 'O carrinho já está vazio.', 'erro');
    return;
  }

  pedido = [];
  atualizarPedido();
  mostrarMensagem(mensagemCarrinho, 'Carrinho limpo. Você pode começar de novo.', 'sucesso');
});


/* ---------- 5. CARRINHO LATERAL: ABRIR, FECHAR E FINALIZAR ---------- */

// Guarda onde o foco estava, para devolver quando o carrinho fechar
let elementoAntesDoCarrinho = null;

function abrirCarrinho() {
  if (carrinho.classList.contains('aberto')) {
    return; // já está aberto
  }

  fecharLogin();
  elementoAntesDoCarrinho = document.activeElement;

  carrinho.classList.add('aberto');
  fundoCarrinho.classList.add('aberto');
  btnCarrinho.setAttribute('aria-expanded', 'true');
  btnFecharCarrinho.focus();
}

function fecharCarrinho() {
  if (!carrinho.classList.contains('aberto')) {
    return; // já está fechado
  }

  carrinho.classList.remove('aberto');
  fundoCarrinho.classList.remove('aberto');
  btnCarrinho.setAttribute('aria-expanded', 'false');
  limparMensagem(mensagemCarrinho);

  if (elementoAntesDoCarrinho) {
    elementoAntesDoCarrinho.focus();
  }
}

btnCarrinho.addEventListener('click', abrirCarrinho);
btnFecharCarrinho.addEventListener('click', fecharCarrinho);
fundoCarrinho.addEventListener('click', fecharCarrinho); // clique fora do carrinho

// Tecla Esc fecha o que estiver aberto: primeiro a surpresa do enigma,
// depois o carrinho e o painel de login
document.addEventListener('keydown', function (evento) {
  if (evento.key !== 'Escape') {
    return;
  }

  if (!galaxia.hidden) {
    fecharGalaxia();
    return;
  }

  fecharCarrinho();
  fecharLogin();
});

// Evento de clique em "Finalizar pelo WhatsApp":
// monta o texto do pedido e abre a conversa em outra aba
btnFinalizar.addEventListener('click', function () {
  if (pedido.length === 0) {
    mostrarMensagem(mensagemCarrinho, 'Adicione pelo menos um item antes de finalizar.', 'erro');
    return;
  }

  const totais = calcularTotais();
  let texto = 'Olá! Gostaria de fazer um pedido no Café Ipê:\n';

  for (const item of pedido) {
    const produto = produtos[item.id];
    texto += `• ${item.quantidade}x ${produto.nome} — ${formatarMoeda(produto.preco * item.quantidade)}\n`;
  }

  if (totais.desconto > 0) {
    texto += `Desconto: - ${formatarMoeda(totais.desconto)}\n`;
  }
  texto += `Total: ${formatarMoeda(totais.total)}`;

  // encodeURIComponent troca espaços, acentos e quebras de linha
  // por códigos que podem ir dentro de um endereço
  const endereco = 'https://wa.me/' + TELEFONE_WHATSAPP + '?text=' + encodeURIComponent(texto);
  window.open(endereco, '_blank', 'noopener');

  mostrarMensagem(mensagemCarrinho, 'Abrimos o WhatsApp em outra aba com o seu pedido.', 'sucesso');
});


/* ---------- 6. VITRINE DE COMBOS ---------- */

const combos = document.querySelectorAll('.combo');

// Transforma o texto do atributo data-itens em uma lista de itens.
// Exemplo: "cappuccino:1,pao-de-queijo:1"
//   -> [{ id: 'cappuccino', quantidade: 1 }, { id: 'pao-de-queijo', quantidade: 1 }]
function lerItensDoCombo(texto) {
  const itens = [];

  for (const parte of texto.split(',')) {
    const dados = parte.split(':'); // ['cappuccino', '1']
    itens.push({ id: dados[0], quantidade: Number(dados[1]) });
  }

  return itens;
}

// Confere se todos os itens do combo cabem no limite de unidades por item
function comboCabeNoCarrinho(itens) {
  for (const item of itens) {
    const itemNoCarrinho = buscarItem(item.id);
    const quantidadeAtual = itemNoCarrinho ? itemNoCarrinho.quantidade : 0;

    if (quantidadeAtual + item.quantidade > LIMITE_POR_ITEM) {
      return false;
    }
  }
  return true;
}

for (const combo of combos) {
  const itens = lerItensDoCombo(combo.dataset.itens);
  const nome = combo.querySelector('h3').textContent;

  // O preço do combo é a soma dos preços dos itens no cardápio
  let preco = 0;
  for (const item of itens) {
    preco += produtos[item.id].preco * item.quantidade;
  }
  combo.querySelector('.combo-preco').textContent = formatarMoeda(preco);

  // Evento de clique em "Adicionar": coloca todos os itens do combo
  // no carrinho de uma vez e abre o carrinho na lateral
  combo.querySelector('.btn-combo').addEventListener('click', function () {
    if (comboCabeNoCarrinho(itens)) {
      for (const item of itens) {
        adicionarAoPedido(item.id, item.quantidade);
      }
      mostrarMensagem(mensagemCarrinho, `Combo “${nome}” adicionado ao carrinho.`, 'sucesso');
    } else {
      mostrarMensagem(
        mensagemCarrinho,
        `O combo “${nome}” passaria do limite de ${LIMITE_POR_ITEM} unidades por item.`,
        'erro'
      );
    }

    abrirCarrinho();
  });
}


/* ---------- 7. LOGIN DE DEMONSTRAÇÃO ---------- */
// Não existe servidor nem cadastro: o login só confere se os campos foram
// preenchidos corretamente e mostra o nome do visitante. A senha nunca é
// guardada nem enviada para lugar nenhum.

const btnLogin = document.getElementById('btn-login');
const painelLogin = document.getElementById('painel-login');
const formLogin = document.getElementById('form-login');
const campoEmail = document.getElementById('login-email');
const campoSenha = document.getElementById('login-senha');
const mensagemLogin = document.getElementById('mensagem-login');
const areaLogado = document.getElementById('area-logado');
const nomeUsuario = document.getElementById('nome-usuario');
const inicialUsuario = document.getElementById('inicial-usuario');
const btnSair = document.getElementById('btn-sair');

function abrirLogin() {
  painelLogin.hidden = false;
  btnLogin.setAttribute('aria-expanded', 'true');

  if (!formLogin.hidden) {
    campoEmail.focus();
  }
}

function fecharLogin() {
  painelLogin.hidden = true;
  btnLogin.setAttribute('aria-expanded', 'false');
}

// Evento de clique no ícone de pessoa: abre ou fecha o painel
btnLogin.addEventListener('click', function () {
  if (painelLogin.hidden) {
    abrirLogin();
  } else {
    fecharLogin();
  }
});

// Clique em qualquer lugar fora do painel fecha o login
document.addEventListener('click', function (evento) {
  const clicouNoPainel = painelLogin.contains(evento.target);
  const clicouNoBotao = btnLogin.contains(evento.target);

  if (!clicouNoPainel && !clicouNoBotao) {
    fecharLogin();
  }
});

// Mostra o visitante como "logado" (com nome) ou como visitante comum (nome vazio)
function mostrarUsuario(nome) {
  if (nome !== '') {
    nomeUsuario.textContent = nome;
    inicialUsuario.textContent = nome.charAt(0).toUpperCase();
    btnLogin.classList.add('logado');
    btnLogin.setAttribute('aria-label', `Conta de ${nome}`);
    formLogin.hidden = true;
    areaLogado.hidden = false;
  } else {
    nomeUsuario.textContent = '';
    inicialUsuario.textContent = '';
    btnLogin.classList.remove('logado');
    btnLogin.setAttribute('aria-label', 'Entrar na conta');
    formLogin.hidden = false;
    areaLogado.hidden = true;
  }
}

// Confere se o texto tem o formato de um e-mail: algo@algo.algo
function emailValido(email) {
  const posicaoArroba = email.indexOf('@');
  const posicaoPonto = email.lastIndexOf('.');

  const temArroba = posicaoArroba > 0;
  const temPontoDepoisDoArroba = posicaoPonto > posicaoArroba + 1;
  const terminaComLetras = posicaoPonto < email.length - 1;
  const semEspacos = !email.includes(' ');

  return temArroba && temPontoDepoisDoArroba && terminaComLetras && semEspacos;
}

// Evento de envio do formulário de login: valida e-mail e senha
formLogin.addEventListener('submit', function (evento) {
  evento.preventDefault();

  campoEmail.classList.remove('campo-invalido');
  campoSenha.classList.remove('campo-invalido');

  const email = campoEmail.value.trim();
  const senha = campoSenha.value;

  if (email === '') {
    mostrarMensagem(mensagemLogin, 'Informe o seu e-mail.', 'erro');
    campoEmail.classList.add('campo-invalido');
    campoEmail.focus();
    return;
  }

  if (!emailValido(email)) {
    mostrarMensagem(mensagemLogin, 'Digite um e-mail válido, como voce@exemplo.com.', 'erro');
    campoEmail.classList.add('campo-invalido');
    campoEmail.focus();
    return;
  }

  if (senha.length < 6) {
    mostrarMensagem(mensagemLogin, 'A senha precisa ter pelo menos 6 caracteres.', 'erro');
    campoSenha.classList.add('campo-invalido');
    campoSenha.focus();
    return;
  }

  // Usa a parte do e-mail antes do "@" como nome do visitante
  const nome = email.split('@')[0];

  mostrarUsuario(nome);
  formLogin.reset();
  limparMensagem(mensagemLogin);

  // Guarda só o nome, para o visitante continuar "logado" ao recarregar
  try {
    localStorage.setItem('usuario', nome);
  } catch (erro) {
    // sem armazenamento: o login vale só até recarregar a página
  }
});

// Evento de clique em "Sair"
btnSair.addEventListener('click', function () {
  mostrarUsuario('');

  try {
    localStorage.removeItem('usuario');
  } catch (erro) {
    // nada a fazer
  }

  campoEmail.focus();
});


/* ---------- 8. ABERTO AGORA OU FECHADO ---------- */

const statusLoja = document.getElementById('status-loja');
const statusTitulo = document.getElementById('status-titulo');
const statusDetalhe = document.getElementById('status-detalhe');
const linhasHorario = document.querySelectorAll('.tabela-horarios tbody tr');

// Procura na tabela de horários a linha que vale para um dia da semana
// (0 = domingo, 1 = segunda ... 6 = sábado) e devolve os horários dela
function buscarHorarioDoDia(dia) {
  for (const linha of linhasHorario) {
    const dias = linha.dataset.dias.split(','); // ex.: ['1', '2', '3', '4', '5']

    if (dias.includes(String(dia))) {
      return {
        linha: linha,
        abre: Number(linha.dataset.abre),
        fecha: Number(linha.dataset.fecha)
      };
    }
  }
  return null;
}

function atualizarStatusLoja() {
  // Data e hora de agora em Sinop (fuso de Cuiabá),
  // mesmo que o visitante esteja em outro fuso horário
  const agora = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Cuiaba' }));
  const dia = agora.getDay();
  const hora = agora.getHours() + agora.getMinutes() / 60; // ex.: 14h30 -> 14.5

  const hoje = buscarHorarioDoDia(dia);
  const amanha = buscarHorarioDoDia((dia + 1) % 7); // depois do sábado (6) vem o domingo (0)

  if (hora >= hoje.abre && hora < hoje.fecha) {
    statusTitulo.textContent = 'Aberto agora';
    statusDetalhe.textContent = `· fecha às ${hoje.fecha}h`;
    statusLoja.className = 'status-loja aberto';
  } else if (hora < hoje.abre) {
    statusTitulo.textContent = 'Fechado';
    statusDetalhe.textContent = `· abre hoje às ${hoje.abre}h`;
    statusLoja.className = 'status-loja fechado';
  } else {
    statusTitulo.textContent = 'Fechado';
    statusDetalhe.textContent = `· abre amanhã às ${amanha.abre}h`;
    statusLoja.className = 'status-loja fechado';
  }

  statusLoja.hidden = false;

  // Destaca na tabela a linha do dia de hoje
  for (const linha of linhasHorario) {
    linha.classList.toggle('hoje', linha === hoje.linha);
  }
}

// Confere de novo a cada minuto, para o aviso virar na hora de abrir e de fechar
setInterval(atualizarStatusLoja, 60000);


/* ---------- 9. ENIGMA DA CASA ---------- */

const formEnigma = document.getElementById('form-enigma');
const campoEnigma = document.getElementById('resposta-enigma');
const mensagemEnigma = document.getElementById('mensagem-enigma');

// Evento de envio do formulário do rodapé: confere a resposta e dá uma pista
formEnigma.addEventListener('submit', function (evento) {
  evento.preventDefault();
  campoEnigma.classList.remove('campo-invalido');

  // Minúsculas, sem acentos e sem espaços nas pontas
  const texto = normalizarTexto(campoEnigma.value);

  if (texto === '') {
    mostrarMensagem(mensagemEnigma, 'Digite a sua resposta. E não entre em pânico.', 'erro');
    campoEnigma.classList.add('campo-invalido');
    campoEnigma.focus();
    return;
  }

  // Aceita o número em algarismos ou por extenso
  let resposta = Number(texto.replace(',', '.'));
  if (texto === 'quarenta e dois') {
    resposta = RESPOSTA_DO_ENIGMA;
  }

  if (Number.isNaN(resposta)) {
    mostrarMensagem(mensagemEnigma, 'A resposta é um número. Pense mais um pouco.', 'erro');
    campoEnigma.classList.add('campo-invalido');
    campoEnigma.focus();
    return;
  }

  if (resposta < RESPOSTA_DO_ENIGMA) {
    mostrarMensagem(mensagemEnigma, 'É mais do que isso. Um supercomputador levou milhões de anos nessa conta, então pode tentar de novo.', 'erro');
    campoEnigma.focus();
    return;
  }

  if (resposta > RESPOSTA_DO_ENIGMA) {
    mostrarMensagem(mensagemEnigma, 'É menos do que isso. Tente de novo.', 'erro');
    campoEnigma.focus();
    return;
  }

  mostrarMensagem(
    mensagemEnigma,
    'Certo! Essa era a parte fácil. No Café Ipê, a resposta também é um preço: monte um carrinho que custe exatamente isso.',
    'sucesso'
  );
});

// --- Surpresa: tela de galáxia para quem monta um carrinho de R$ 42,00 ---

const galaxia = document.getElementById('galaxia');
const ceuGalaxia = document.getElementById('galaxia-ceu');
const btnFecharGalaxia = document.getElementById('fechar-galaxia');

const CORES_DOS_FOGOS = ['#f5b800', '#ffffff', '#ff7ab6', '#7fd4ff', '#b79bff', '#8dffb0'];
const FAISCAS_POR_FOGO = 24;

// Guarda o "relógio" que solta os fogos, para poder parar ao fechar a tela
let temporizadorFogos = null;

// Solta um fogo de artifício: várias faíscas saem do mesmo ponto,
// cada uma numa direção, formando um círculo que se abre
function soltarFogo() {
  // Com a aba em segundo plano as animações ficam paradas e as faíscas
  // não seriam removidas: melhor não criar nenhuma enquanto isso
  if (document.hidden) {
    return;
  }

  const x = 8 + Math.random() * 84; // posição horizontal, em % da tela
  const y = 8 + Math.random() * 47; // posição vertical: só na metade de cima
  const cor = CORES_DOS_FOGOS[Math.floor(Math.random() * CORES_DOS_FOGOS.length)];

  for (let i = 0; i < FAISCAS_POR_FOGO; i++) {
    // Divide a volta completa (2π) pelo número de faíscas
    const angulo = (2 * Math.PI * i) / FAISCAS_POR_FOGO;
    const distancia = 80 + Math.random() * 120; // em pixels

    const faisca = document.createElement('span');
    faisca.className = 'faisca';
    faisca.style.left = x + '%';
    faisca.style.top = y + '%';
    faisca.style.color = cor;

    // O CSS usa --dx e --dy para saber até onde a faísca vai
    faisca.style.setProperty('--dx', Math.cos(angulo) * distancia + 'px');
    faisca.style.setProperty('--dy', Math.sin(angulo) * distancia + 'px');

    // Quando a animação termina, a faísca sai da página
    faisca.addEventListener('animationend', function () {
      faisca.remove();
    });

    ceuGalaxia.appendChild(faisca);
  }
}

function abrirGalaxia() {
  if (!galaxia.hidden) {
    return; // já está aberta
  }

  galaxia.hidden = false;
  btnFecharGalaxia.focus();

  // Quem pediu menos animações no sistema vê a tela sem os fogos
  if (!reduzirMovimento) {
    soltarFogo();
    temporizadorFogos = setInterval(soltarFogo, 900);
  }
}

function fecharGalaxia() {
  galaxia.hidden = true;

  // Para os fogos e tira as faíscas que ainda estavam na tela
  clearInterval(temporizadorFogos);
  for (const faisca of ceuGalaxia.querySelectorAll('.faisca')) {
    faisca.remove();
  }

  btnFecharCarrinho.focus(); // o carrinho continua aberto, com o desconto
}

// Chamada pelo carrinho (função atualizarPedido) quando o valor chega a R$ 42,00.
// Confere de novo, porque o visitante pode ter mudado o pedido nesse meio-tempo.
function mostrarSurpresaDoEnigma() {
  if (calcularTotais().enigmaResolvido) {
    abrirGalaxia();
  }
}

btnFecharGalaxia.addEventListener('click', fecharGalaxia);

// Recado para quem abre o console do navegador (tecla F12)
console.log('Não entre em pânico. Existe um enigma no rodapé desta página.');


/* ---------- ESTADO INICIAL DA PÁGINA ---------- */

atualizarStatusLoja();

filtrarCardapio();
atualizarPedido();

// Se o visitante já tinha entrado antes, mostra o nome dele de novo
let usuarioSalvo = '';
try {
  usuarioSalvo = localStorage.getItem('usuario') || '';
} catch (erro) {
  usuarioSalvo = '';
}
mostrarUsuario(usuarioSalvo);
