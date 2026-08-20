const BACKEND_URL = 'http://localhost:8080/artigos';
const OPENALEX_URL = 'https://api.openalex.org/works';

const formPesquisa = document.querySelector('#form-pesquisa');
const campoPesquisa = document.querySelector('#termo-pesquisa');
const listaResultados = document.querySelector('#lista-resultados');
const listaSalvos = document.querySelector('#lista-salvos');
const contadorSalvos = document.querySelector('#contador-salvos');
const tituloResultados = document.querySelector('#titulo-artigos');
const botaoVerTodos = document.querySelector('#botao-ver-todos');

let artigosSalvos = [];

function escaparHtml(texto = '') {
    const elemento = document.createElement('div');
    elemento.textContent = texto;
    return elemento.innerHTML;
}

function obterNomeAutores(authorships = []) {
    const autores = authorships
        .map((autoria) => autoria.author?.display_name)
        .filter(Boolean);

    return autores.length > 0 ? autores.join(', ') : 'Autor não informado';
}

function transformarArtigoOpenAlex(artigo) {
    return {
        openAlexId: artigo.id?.replace('https://openalex.org/', '') || '',
        titulo: artigo.display_name || artigo.title || 'Título não informado',
        autor: obterNomeAutores(artigo.authorships),
        anoPublicacao: artigo.publication_year || null,
        tipo: artigo.type || 'Artigo',
        tema: artigo.primary_topic?.display_name || 'Pesquisa acadêmica'
    };
}

function artigoJaSalvo(openAlexId) {
    return artigosSalvos.some((artigo) => artigo.openAlexId === openAlexId);
}

function obterUrlOpenAlex(openAlexId) {
    if (openAlexId.startsWith('http')) return openAlexId;
    return `https://openalex.org/${encodeURIComponent(openAlexId)}`;
}

function mostrarMensagem(elemento, mensagem, erro = false) {
    elemento.innerHTML = `<div class="mensagem-resultado ${erro ? 'mensagem-erro' : ''}">${escaparHtml(mensagem)}</div>`;
}

function criarCardResultado(artigo) {
    const salvo = artigoJaSalvo(artigo.openAlexId);
    return `<article class="cartao-artigo cartao-resultado">
        <div class="cartao-topo">
            <span class="categoria">${escaparHtml(artigo.tipo)}</span>
            <button class="botao-salvar ${salvo ? 'salvo' : ''}" type="button" data-salvar-id="${escaparHtml(artigo.openAlexId)}" aria-label="${salvo ? 'Artigo já salvo' : 'Salvar artigo'}">${salvo ? '♥' : '♡'}</button>
        </div>
        <h3>${escaparHtml(artigo.titulo)}</h3>
        <p class="autores">${escaparHtml(artigo.autor)}</p>
        <div class="cartao-rodape"><span>${artigo.anoPublicacao || 'Ano não informado'}</span><span>·</span><span>${escaparHtml(artigo.tema)}</span></div>
        <a class="link-leitura" href="${escaparHtml(obterUrlOpenAlex(artigo.openAlexId))}" target="_blank" rel="noopener noreferrer">Abrir na OpenAlex ↗</a>
    </article>`;
}

function renderizarResultados(artigos) {
    if (artigos.length === 0) {
        mostrarMensagem(listaResultados, 'Nenhum artigo encontrado para essa pesquisa.');
        return;
    }

    listaResultados.innerHTML = artigos.map(criarCardResultado).join('');
}

async function pesquisarOpenAlex(termo) {
    if (!termo) {
        mostrarMensagem(listaResultados, 'Digite um assunto para começar a pesquisa.');
        return;
    }

    tituloResultados.textContent = `Resultados para “${termo}”`;
    mostrarMensagem(listaResultados, 'Buscando artigos na OpenAlex...');

    const parametros = new URLSearchParams({ search: termo, per_page: '12' });

    try {
        const resposta = await fetch(`${OPENALEX_URL}?${parametros}`);
        if (!resposta.ok) {
            throw new Error(`OpenAlex respondeu com o status ${resposta.status}`);
        }

        const dados = await resposta.json();
        renderizarResultados(dados.results.map(transformarArtigoOpenAlex));
    } catch (erro) {
        console.error('Erro ao consultar a OpenAlex:', erro);
        mostrarMensagem(listaResultados, 'Não foi possível consultar a OpenAlex agora.', true);
    }
}

async function carregarArtigosSalvos() {
    try {
        const resposta = await fetch(BACKEND_URL);
        if (!resposta.ok) throw new Error(`Backend respondeu com o status ${resposta.status}`);

        artigosSalvos = await resposta.json();
        renderizarArtigosSalvos();
    } catch (erro) {
        console.error('Erro ao carregar artigos salvos:', erro);
        mostrarMensagem(listaSalvos, 'Não foi possível carregar sua biblioteca. Verifique se o backend está rodando.', true);
    }
}

function renderizarArtigosSalvos() {
    contadorSalvos.textContent = `${artigosSalvos.length} ${artigosSalvos.length === 1 ? 'artigo' : 'artigos'}`;

    if (artigosSalvos.length === 0) {
        listaSalvos.className = 'estado-vazio';
        listaSalvos.innerHTML = '<span class="icone-vazio" aria-hidden="true">♡</span><div><h3>Sua biblioteca ainda está vazia</h3><p>Quando encontrar algo interessante, salve o artigo para consultar depois.</p></div><a class="botao-contorno" href="#pesquisa">Explorar artigos</a>';
        return;
    }

    listaSalvos.className = 'lista-artigos-salvos';
    listaSalvos.innerHTML = artigosSalvos.map((artigo) => `<article class="item-salvo">
        <div class="item-salvo-conteudo"><span class="categoria">Artigo salvo</span><h3>${escaparHtml(artigo.titulo)}</h3><p>${escaparHtml(artigo.autor)} · ${artigo.anoPublicacao || 'Ano não informado'}</p><a class="link-leitura" href="${escaparHtml(obterUrlOpenAlex(artigo.openAlexId))}" target="_blank" rel="noopener noreferrer">Abrir na OpenAlex ↗</a></div>
        <div class="item-salvo-acoes"><label class="rotulo-status" for="status-${artigo.id}">Status</label><select id="status-${artigo.id}" class="status-select" data-status-id="${artigo.id}"><option ${artigo.statusLeitura === 'Para ler' ? 'selected' : ''}>Para ler</option><option ${artigo.statusLeitura === 'Lendo' ? 'selected' : ''}>Lendo</option><option ${artigo.statusLeitura === 'Lido' ? 'selected' : ''}>Lido</option></select><button class="botao-excluir" type="button" data-excluir-id="${artigo.id}">Excluir</button></div>
    </article>`).join('');
}

async function salvarArtigo(openAlexId) {
    const resultado = await fetch(`${OPENALEX_URL}/${openAlexId}`);
    const artigo = transformarArtigoOpenAlex(await resultado.json());

    const resposta = await fetch(BACKEND_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...artigo, statusLeitura: 'Para ler' })
    });

    if (!resposta.ok) throw new Error(`Não foi possível salvar o artigo (${resposta.status})`);
    await carregarArtigosSalvos();
    mostrarMensagem(listaResultados, 'Artigo salvo com sucesso. Faça uma nova pesquisa para continuar explorando.');
}

async function atualizarStatus(id, statusLeitura) {
    const resposta = await fetch(`${BACKEND_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ statusLeitura })
    });

    if (!resposta.ok) throw new Error(`Não foi possível atualizar o artigo (${resposta.status})`);
    await carregarArtigosSalvos();
}

async function excluirArtigo(id) {
    if (!window.confirm('Deseja excluir este artigo da sua biblioteca?')) return;

    const resposta = await fetch(`${BACKEND_URL}/${id}`, { method: 'DELETE' });
    if (!resposta.ok) throw new Error(`Não foi possível excluir o artigo (${resposta.status})`);
    await carregarArtigosSalvos();
}

formPesquisa.addEventListener('submit', (evento) => {
    evento.preventDefault();
    pesquisarOpenAlex(campoPesquisa.value.trim());
});

document.querySelectorAll('[data-query]').forEach((botao) => {
    botao.addEventListener('click', () => {
        campoPesquisa.value = botao.dataset.query;
        pesquisarOpenAlex(botao.dataset.query);
    });
});

botaoVerTodos.addEventListener('click', () => {
    campoPesquisa.value = '';
    tituloResultados.textContent = 'Artigos em destaque';
    listaResultados.innerHTML = '<div class="mensagem-resultado">Pesquise um assunto para consultar artigos reais da OpenAlex.</div>';
});

document.addEventListener('click', async (evento) => {
    const botaoSalvar = evento.target.closest('[data-salvar-id]');
    const botaoExcluir = evento.target.closest('[data-excluir-id]');

    try {
        if (botaoSalvar && !botaoSalvar.classList.contains('salvo')) {
            botaoSalvar.disabled = true;
            await salvarArtigo(botaoSalvar.dataset.salvarId);
        }

        if (botaoExcluir) await excluirArtigo(botaoExcluir.dataset.excluirId);
    } catch (erro) {
        console.error(erro);
        mostrarMensagem(listaSalvos, 'Não foi possível concluir essa operação.', true);
    }
});

document.addEventListener('change', async (evento) => {
    const seletorStatus = evento.target.closest('[data-status-id]');
    if (!seletorStatus) return;

    try {
        await atualizarStatus(seletorStatus.dataset.statusId, seletorStatus.value);
    } catch (erro) {
        console.error(erro);
        mostrarMensagem(listaSalvos, 'Não foi possível atualizar o status.', true);
    }
});

carregarArtigosSalvos();
