const express = require('express');
const cors = require('cors');
const { MongoClient } = require('mongodb');

const app = express();
app.use(cors());
app.use(express.json());

const client = new MongoClient('mongodb://127.0.0.1:27017');
let collection;

async function conectar() {
    await client.connect();
    collection = client.db('meuBancoDeDados').collection('usuarios');
    console.log('✅ [CADASTRO] Conectado ao MongoDB (Porta 3001)');
}
conectar();

app.post('/api/cadastro', async (req, res) => {
    try {
        const { nome, dataNascimento, endereco, cpf, email, senha } = req.body;
        if (!nome || !dataNascimento || !endereco || !cpf || !email || !senha) {
            return res.status(400).json({ erro: 'Preencha todos os campos obrigatórios!' });
        }
        const existe = await collection.findOne({ $or: [{ email }, { cpf }] });
        if (existe) return res.status(400).json({ erro: 'CPF ou E-mail já cadastrado!' });

        await collection.insertOne({ nome, dataNascimento, endereco, cpf, email, senha, criadoEm: new Date() });
        return res.status(201).json({ mensagem: 'Usuário cadastrado com sucesso!' });
    } catch (e) {
        return res.status(500).json({ erro: 'Erro interno no servidor' });
    }
});

app.listen(3001);


