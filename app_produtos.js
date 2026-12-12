const express = require('express');
const cors = require('cors');
const { MongoClient } = require('mongodb');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

const client = new MongoClient('mongodb://127.0.0.1:27017');
let collection;

async function conectar() {
    await client.connect();
    collection = client.db('loja_db').collection('produtos');
    console.log('✅ [PRODUTOS] Conectado ao MongoDB (Porta 3003)');
}
conectar();

app.post('/api/produtos', async (req, res) => {
    try {
        const { nome, preco, categoria, imagem } = req.body;
        if (!nome || !preco || !categoria || !imagem) return res.status(400).json({ mensagem: 'Campos obrigatórios faltando!' });

        await collection.insertOne({ nome: nome.trim(), preco: parseFloat(preco), categoria, imagem, criadoEm: new Date() });
        return res.status(201).json({ mensagem: 'Produto cadastrado com sucesso!' });
    } catch (e) {
        return res.status(500).json({ mensagem: 'Erro interno no servidor' });
    }
});

app.get('/api/produtos', async (req, res) => {
    try {
        const produtos = await collection.find({}).toArray();
        return res.status(200).json(produtos);
    } catch (e) {
        return res.status(500).json({ mensagem: 'Erro interno no servidor' });
    }
});

app.listen(3003);

