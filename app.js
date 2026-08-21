const CATEGORIAS = {
  1: 'Alimentação',
  2: 'Tecnologia',
  3: 'Utilidade',
  4: 'Colecionável',
  5: 'Vestuário',
  6: 'Calçado'
};

class Item {
  constructor(nome, comprado, quantidade, categoria) {
    this.nome = nome;
    this.comprado = comprado;
    this.quantidade = quantidade;
    this.categoria = categoria;
  }

  validarDados() {
    for (const propriedade in this) {
      const valor = this[propriedade];

      if (
        valor === undefined ||
        valor === '' ||
        valor === null ||
        Number.isNaN(valor)
      ) {
        return false;
      }

      if (propriedade === 'quantidade' && valor <= 0) {
        return false;
      }
    }

    return true;
  }
}

class BancoDeDados {
  constructor() {
    const id = localStorage.getItem('id');

    if (id === null) {
      localStorage.setItem('id', 0);
    }
  }

  getProximoId() {
    const proximoId = Number(localStorage.getItem('id'));
    return proximoId + 1;
  }

  gravar(item) {
    const id = this.getProximoId();

    localStorage.setItem(id, JSON.stringify(item));
    localStorage.setItem('id', id);
  }

  recuperarTodosRegistros() {
    const itens = [];
    const id = Number(localStorage.getItem('id'));

    for (let i = 1; i <= id; i++) {
      const item = JSON.parse(localStorage.getItem(i));

      if (item === null) {
        continue;
      }

      item.id = i;
      itens.push(item);
    }

    return itens;
  }

  pesquisar(item) {
    let itensFiltrados = this.recuperarTodosRegistros();

    if (item.nome !== '') {
      itensFiltrados = itensFiltrados.filter(
        (itemSalvo) => itemSalvo.nome === item.nome
      );
    }

    if (item.comprado !== '') {
      itensFiltrados = itensFiltrados.filter(
        (itemSalvo) => itemSalvo.comprado === item.comprado
      );
    }

    if (item.quantidade !== '') {
      itensFiltrados = itensFiltrados.filter(
        (itemSalvo) => Number(itemSalvo.quantidade) === item.quantidade
      );
    }

    if (item.categoria !== '') {
      itensFiltrados = itensFiltrados.filter(
        (itemSalvo) => itemSalvo.categoria === item.categoria
      );
    }

    return itensFiltrados;
  }

  remover(id) {
    localStorage.removeItem(id);
  }
}

const bancoDeDados = new BancoDeDados();

function obterNomeCategoria(categoria) {
  return CATEGORIAS[categoria] ?? categoria;
}

function converterComprado(valor) {
  if (valor === 'true') {
    return true;
  }

  if (valor === 'false') {
    return false;
  }

  return valor;
}

function atualizarTotais(totalPendente, totalComprado, total) {
  document.getElementById('totalPendente').innerHTML = totalPendente;
  document.getElementById('totalComprado').innerHTML = totalComprado;
  document.getElementById('total').innerHTML = total;
}

function criarLinhaNormal(linha, item) {
  const textoStatus = item.comprado === true
    ? 'Marcar como pendente'
    : 'Marcar como comprado';

  linha.insertCell(0).innerHTML = `
    <button
      class="btn btn-outline-secondary btn-sm"
      onclick="marcarComprado(${item.id})">
      ${textoStatus}
    </button>
  `;

  linha.insertCell(1).innerHTML = item.nome;

  linha.insertCell(2).innerHTML =
    item.comprado === true
      ? '<span class="text-success fw-semibold">Comprado</span>'
      : '<span class="text-danger fw-semibold">Pendente</span>';

  linha.insertCell(3).innerHTML = item.quantidade;

  linha.insertCell(4).innerHTML =
    obterNomeCategoria(item.categoria);

  linha.insertCell(5).innerHTML = `
    <button
      class="btn btn-primary btn-sm"
      onclick="editarItem(${item.id})">
      Editar
    </button>
  `;

  linha.insertCell(6).innerHTML = `
    <button
      class="btn btn-danger btn-sm"
      onclick="removerItem(${item.id})">
      Excluir
    </button>
  `;
}

function criarLinhaEditando(linha, item) {
  linha.insertCell(0).innerHTML = `
    <button
      class="btn btn-outline-secondary btn-sm"
      onclick="marcarCompradoEditando(${item.id})">
      Mudar status
    </button>
  `;

  linha.insertCell(1).innerHTML = `
    <input
      type="text"
      class="form-control"
      id="nomeEditando"
      value="${item.nome}">
  `;

  linha.insertCell(2).innerHTML = `
    <select
      id="compradoEditando"
      class="form-select">

      <option value="">Status</option>

      <option value="true"
        ${item.comprado === true ? 'selected' : ''}>
        Comprado
      </option>

      <option value="false"
        ${item.comprado === false ? 'selected' : ''}>
        Pendente
      </option>

    </select>
  `;

  linha.insertCell(3).innerHTML = `
    <input
      type="number"
      min="1"
      class="form-control"
      id="quantidadeEditando"
      value="${item.quantidade}">
  `;

  linha.insertCell(4).innerHTML = `
    <select
      id="categoriaEditando"
      class="form-select">

      <option value="">Categoria</option>

      <option value="1"
        ${item.categoria === '1' ? 'selected' : ''}>
        Alimentação
      </option>

      <option value="2"
        ${item.categoria === '2' ? 'selected' : ''}>
        Tecnologia
      </option>

      <option value="3"
        ${item.categoria === '3' ? 'selected' : ''}>
        Utilidade
      </option>

      <option value="4"
        ${item.categoria === '4' ? 'selected' : ''}>
        Colecionável
      </option>

      <option value="5"
        ${item.categoria === '5' ? 'selected' : ''}>
        Vestuário
      </option>

      <option value="6"
        ${item.categoria === '6' ? 'selected' : ''}>
        Calçado
      </option>

    </select>
  `;

  linha.insertCell(5).innerHTML = `
    <button
      class="btn btn-success btn-sm"
      onclick="salvarEdicao(${item.id})">
      Salvar
    </button>
  `;

  linha.insertCell(6).innerHTML = `
    <button
      class="btn btn-danger btn-sm"
      onclick="removerItem(${item.id})">
      Excluir
    </button>
  `;
}

function carregarLista(itens, idEditando = null) {
  const listaItens = document.getElementById('listaItens');

  let totalPendente = 0;
  let totalComprado = 0;
  let total = 0;

  listaItens.innerHTML = '';

  itens.forEach((item) => {
    const linha = listaItens.insertRow();
    const quantidade = Number(item.quantidade);

    if (item.comprado === false) {
      totalPendente += quantidade;
    } else {
      totalComprado += quantidade;
    }

    if (item.id === idEditando) {
      criarLinhaEditando(linha, item);
    } else {
      criarLinhaNormal(linha, item);
    }

    total += quantidade;
  });

  atualizarTotais(
    totalPendente,
    totalComprado,
    total
  );
}

function adicionarItem() {
  const nome =
    document.getElementById('nome').value;

  const quantidade =
    Number(document.getElementById('quantidade').value);

  const categoria =
    document.getElementById('categoria').value;

  const item =
    new Item(nome, false, quantidade, categoria);

  if (item.validarDados()) {
    bancoDeDados.gravar(item);

    alert('Item adicionado');

    carregarListaItens();
  } else {
    alert('Preencha todos os campos corretamente');
  }
}

function carregarListaItens() {
  const itens =
    bancoDeDados.recuperarTodosRegistros();

  carregarLista(itens);
}

function pesquisarItem() {
  const nome =
    document.getElementById('nomePesquisar').value;

  const comprado =
    converterComprado(
      document.getElementById('compradoPesquisar').value
    );

  const quantidadeDigitada =
    document.getElementById('quantidadePesquisar').value;

  const quantidade =
    quantidadeDigitada === ''
      ? ''
      : Number(quantidadeDigitada);

  const categoria =
    document.getElementById('categoriaPesquisar').value;

  const item =
    new Item(
      nome,
      comprado,
      quantidade,
      categoria
    );

  const itens =
    bancoDeDados.pesquisar(item);

  carregarLista(itens);

  if (itens.length === 0) {
    alert('Nenhum item encontrado');
  }
}

function removerItem(id) {
  bancoDeDados.remover(id);

  carregarListaItens();

  alert('Item removido');
}

function alternarComprado(id) {
  const item =
    JSON.parse(localStorage.getItem(id));

  if (item === null) {
    return null;
  }

  item.comprado = !item.comprado;

  localStorage.setItem(
    id,
    JSON.stringify(item)
  );

  return item.comprado;
}

function marcarComprado(id) {
  const comprado =
    alternarComprado(id);

  carregarListaItens();

  if (comprado === true) {
    alert('Item marcado como comprado');
  } else {
    alert('Item marcado como pendente');
  }
}

function editarItem(id) {
  const itens =
    bancoDeDados.recuperarTodosRegistros();

  carregarLista(itens, id);
}

function marcarCompradoEditando(id) {
  const comprado =
    alternarComprado(id);

  editarItem(id);

  if (comprado === true) {
    alert('Item marcado como comprado');
  } else {
    alert('Item marcado como pendente');
  }
}

function salvarEdicao(id) {
  const nome =
    document.getElementById('nomeEditando').value;

  const comprado =
    converterComprado(
      document.getElementById('compradoEditando').value
    );

  const quantidade =
    Number(
      document.getElementById('quantidadeEditando').value
    );

  const categoria =
    document.getElementById('categoriaEditando').value;

  const item =
    new Item(
      nome,
      comprado,
      quantidade,
      categoria
    );

  if (item.validarDados()) {
    localStorage.setItem(
      id,
      JSON.stringify(item)
    );

    carregarListaItens();

    alert('Item editado');
  } else {
    alert('Preencha todos os campos corretamente');
  }
}