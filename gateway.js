const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

const S_CADASTRO = 'http://localhost:3001/api/cadastro';
const S_LOGIN = 'http://localhost:3002/api/login';
const S_PRODUTOS = 'http://localhost:3003/api/produtos';
const S_FILMES = 'http://localhost:3004/api/v1/filmes';

// Roteador Genérico de Proxy
async function reencaminhar(urlDestino, req, res, metodo) {
    try {
        const opcoes = { method: metodo, headers: { 'Content-Type': 'application/json' } };
        if (metodo !== 'GET' && metodo !== 'DELETE') {
            opcoes.body = JSON.stringify(req.body);
        }
        const resposta = await fetch(urlDestino, opcoes);
        const dados = await resposta.json();
        return res.status(resposta.status).json(dados);
    } catch (e) {
        return res.status(502).json({ erro: 'Microsserviço de destino indisponível' });
    }
}

// Rotas de Cadastro e Login
app.post('/api/cadastro', (req, res) => reencaminhar(S_CADASTRO, req, res, 'POST'));
app.post('/api/login', (req, res) => reencaminhar(S_LOGIN, req, res, 'POST'));

// Rotas de Produtos
app.post('/api/produtos', (req, res) => reencaminhar(S_PRODUTOS, req, res, 'POST'));
app.get('/api/produtos', (req, res) => reencaminhar(S_PRODUTOS, req, res, 'GET'));

// Rotas do Catálogo de Filmes (CRUD Completo via Gateway)
app.get('/api/v1/filmes', (req, res) => reencaminhar(S_FILMES, req, res, 'GET'));
app.post('/api/v1/filmes', (req, res) => reencaminhar(S_FILMES, req, res, 'POST'));
app.get('/api/v1/filmes/:id', (req, res) => reencaminhar(`${S_FILMES}/${req.params.id}`, req, res, 'GET'));
app.put('/api/v1/filmes/:id', (req, res) => reencaminhar(`${S_FILMES}/${req.params.id}`, req, res, 'PUT'));
app.delete('/api/v1/filmes/:id', (req, res) => reencaminhar(`${S_FILMES}/${req.params.id}`, req, res, 'DELETE'));

app.listen(3000, () => console.log('🚀 [API GATEWAY] Rodando na porta 3000'));

