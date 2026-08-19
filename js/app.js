const API_URL = 'http://localhost:8080/artigos';

// Elementos do DOM
const artigoForm = document.getElementById('artigo-form');
const artigoIdInput = document.getElementById('artigo-id');
const openAlexIdInput = document.getElementById('openAlexId');
const tituloInput = document.getElementById('titulo');
const autorInput = document.getElementById('autor');
const anoPublicacaoInput = document.getElementById('anoPublicacao');
const statusLeituraInput = document.getElementById('statusLeitura');
const artigosTabela = document.getElementById('artigos-tabela');

// Inicialização
document.addEventListener('DOMContentLoaded', carregarArtigos);
artigoForm.addEventListener('submit', salvarArtigo);

// --- OPERAÇÕES DA API ---

async function carregarArtigos() {
    try {
        const response = await fetch(API_URL);
        const artigos = await response.json();
        renderizarTabela(artigos);
    } catch (error) {
        console.error('Erro ao carregar artigos:', error);
    }
}

async function salvarArtigo(event) {
    event.preventDefault();

    const id = artigoIdInput.value;
    const artigoData = {
        openAlexId: openAlexIdInput.value,
        titulo: tituloInput.value,
        autor: autorInput.value,
        anoPublicacao: anoPublicacaoInput.value ? parseInt(anoPublicacaoInput.value) : null,
        statusLeitura: statusLeituraInput.value || 'Para ler'
    };

    const isEdicao = Boolean(id);
    const url = isEdicao ? `${API_URL}/${id}` : API_URL;
    const method = isEdicao ? 'PUT' : 'POST';

    try {
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(artigoData)
        });

        if (response.ok) {
            limparFormulario();
            carregarArtigos();
        } else {
            console.error('Erro ao salvar artigo:', response.statusText);
        }
    } catch (error) {
        console.error('Erro na requisição:', error);
    }
}

async function deletarArtigo(id) {
    if (!confirm('Deseja realmente excluir este artigo?')) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        if (response.ok) {
            carregarArtigos();
        }
    } catch (error) {
        console.error('Erro ao deletar artigo:', error);
    }
}

// --- RENDERIZAÇÃO E AUXILIARES ---

function renderizarTabela(artigos) {
    artigosTabela.innerHTML = '';

    artigos.forEach(artigo => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${artigo.id}</td>
            <td>${artigo.titulo}</td>
            <td>${artigo.autor || '-'}</td>
            <td>${artigo.anoPublicacao || '-'}</td>
            <td><span class="badge">${artigo.statusLeitura}</span></td>
            <td>
                <button onclick="prepararEdicao(${JSON.stringify(artigo).replace(/"/g, '&quot;')})">Editar</button>
                <button onclick="deletarArtigo(${artigo.id})">Excluir</button>
            </td>
        `;
        artigosTabela.appendChild(tr);
    });
}

function prepararEdicao(artigo) {
    artigoIdInput.value = artigo.id;
    openAlexIdInput.value = artigo.openAlexId || '';
    tituloInput.value = artigo.titulo || '';
    autorInput.value = artigo.autor || '';
    anoPublicacaoInput.value = artigo.anoPublicacao || '';
    statusLeituraInput.value = artigo.statusLeitura || 'Para ler';
}

function limparFormulario() {
    artigoIdInput.value = '';
    artigoForm.reset();
}