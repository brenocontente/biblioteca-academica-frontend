# Biblioteca Acadêmica — Frontend

Interface web para buscar artigos científicos na API pública do OpenAlex e gerenciar a coleção de leituras salva no backend.

## Tecnologias

- HTML5
- CSS3 (Flexbox, CSS Grid e Variáveis CSS)
- JavaScript Vanilla (ES6+)

## Funcionalidades

- Pesquisa de artigos acadêmicos via API do OpenAlex.
- Atalhos para categorias de busca (Educação, Tecnologia, Sustentabilidade).
- Inclusão de artigos na biblioteca pessoal.
- Controle e alteração do status de leitura (Para ler, Lendo, Lido).
- Remoção de artigos salvos.
- Redirecionamento para a página original do artigo no OpenAlex.
- Layout responsivo.

## Estrutura do Projeto

.
├── index.html         # Estrutura principal da página
├── style.css          # Estilização e regras de responsividade
└── js/
    └── app.js         # Manipulação do DOM, eventos e chamadas às APIs

## Como Executar

### Pré-requisitos
Para que a salvaguarda e o gerenciamento dos artigos funcionem, a API backend deve estar rodando em http://localhost:8080.

### Passos
1. Clone o repositório e acesse a pasta raiz:

git clone https://github.com/brenocontente/biblioteca-academica-frontend.git
cd biblioteca-academica-frontend

2. Abra o arquivo index.html em qualquer navegador web ou utilize a extensão Live Server do VS Code.

## Integração com APIs

- OpenAlex API: https://api.openalex.org/works
  Utilizada para realizar a busca pública de artigos e retornar até 12 resultados por pesquisa.

- API Backend Local: http://localhost:8080/artigos
  - GET: Busca os artigos salvos no banco de dados ao carregar a página.
  - POST: Salva um novo artigo selecionado.
  - PUT: Atualiza o status de leitura do artigo.
  - DELETE: Remove o artigo do acervo.