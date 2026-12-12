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
    console.log('✅ [LOGIN] Conectado ao MongoDB (Porta 3002)');
}
conectar();

app.post('/api/login', async (req, res) => {
    try {
        const { email, senha } = req.body;
        if (!email || !senha) return res.status(400).json({ erro: 'Informe e-mail e senha!' });

        const usuario = await collection.findOne({ email, senha });
        if (!usuario) return res.status(401).json({ erro: 'E-mail ou senha incorretos!' });

        return res.status(200).json({ mensagem: 'Login realizado com sucesso!', usuario: { nome: usuario.nome, email: usuario.email } });
    } catch (e) {
        return res.status(500).json({ erro: 'Erro interno no servidor' });
    }
});

app.listen(3002);


