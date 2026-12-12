const express = require('express');
const cors = require('cors');
const { MongoClient, ObjectId } = require('mongodb');

const app = express();
app.use(cors());
app.use(express.json());

const client = new MongoClient('mongodb://127.0.0.1:27017');
let collection;

async function conectar() {
    await client.connect();
    collection = client.db('loja_db').collection('filmes');
    console.log('✅ [FILMES] Conectado ao MongoDB (Porta 3004)');
}
conectar();

// POST: Cadastrar com Validações de Regra de Negócio
app.post('/api/v1/filmes', async (req, res) => {
    try {
        const { titulo, diretor, anoLancamento, genero, duracaoMinutos, sinopse } = req.body;
        if (!titulo || !diretor || !anoLancamento || !genero || !duracaoMinutos || !sinopse) {
            return res.status(400).json({ erro: 'Todos os campos são obrigatórios!' });
        }

        const ano = parseInt(anoLancamento);
        if (ano < 1895 || ano > 2028) {
            return res.status(400).json({ erro: 'O ano de lançamento deve estar entre 1895 e 2028.' });
        }

        const duracao = parseInt(duracaoMinutos);
        if (duracao <= 5) {
            return res.status(400).json({ erro: 'A duração deve ser superior a 5 minutos.' });
        }

        const duplicado = await collection.findOne({ titulo: titulo.trim(), anoLancamento: ano });
        if (duplicado) {
            return res.status(400).json({ erro: 'Já existe um filme com este título e ano.' });
        }

        const novoFilme = { titulo: titulo.trim(), diretor: diretor.trim(), anoLancamento: ano, genero: genero.trim(), duracaoMinutos: duracao, sinopse: sinopse.trim(), criadoEm: new Date() };
        const resultado = await collection.insertOne(novoFilme);
        return res.status(201).json({ mensagem: 'Filme cadastrado com sucesso!', id: resultado.insertedId });
    } catch (e) {
        return res.status(500).json({ erro: 'Erro interno no servidor' });
    }
});

// GET: Listar todos
app.get('/api/v1/filmes', async (req, res) => {
    try {
        const filmes = await collection.find({}).toArray();
        return res.status(200).json(filmes);
    } catch (e) {
        return res.status(500).json({ erro: 'Erro interno no servidor' });
    }
});

// GET por ID
app.get('/api/v1/filmes/:id', async (req, res) => {
    try {
        const { id } = req.params;
        if (!ObjectId.isValid(id)) return res.status(400).json({ erro: 'ID inválido.' });
        const filme = await collection.findOne({ _id: new ObjectId(id) });
        if (!filme) return res.status(404).json({ erro: 'Filme não encontrado.' });
        return res.status(200).json(filme);
    } catch (e) {
        return res.status(500).json({ erro: 'Erro interno no servidor' });
    }
});

// PUT: Atualizar
app.put('/api/v1/filmes/:id', async (req, res) => {
    try {
        const { id } = req.params;
        if (!ObjectId.isValid(id)) return res.status(400).json({ erro: 'ID inválido.' });

        const { titulo, diretor, anoLancamento, genero, duracaoMinutos, sinopse } = req.body;
        const ano = parseInt(anoLancamento);
        if (ano < 1895 || ano > 2028) return res.status(400).json({ erro: 'Ano inválido (1895 a 2028).' });
        const duracao = parseInt(duracaoMinutos);
        if (duracao <= 5) return res.status(400).json({ erro: 'Duração mínima de 5 minutos.' });

        const resultado = await collection.updateOne({ _id: new ObjectId(id) }, { $set: { titulo: titulo.trim(), diretor: diretor.trim(), anoLancamento: ano, genero: genero.trim(), duracaoMinutos: duracao, sinopse: sinopse.trim() } });
        if (resultado.matchedCount === 0) return res.status(404).json({ erro: 'Filme não encontrado.' });
        return res.status(200).json({ mensagem: 'Filme atualizado com sucesso!' });
    } catch (e) {
        return res.status(500).json({ erro: 'Erro interno no servidor' });
    }
});

// DELETE: Remover
app.delete('/api/v1/filmes/:id', async (req, res) => {
    try {
        const { id } = req.params;
        if (!ObjectId.isValid(id)) return res.status(400).json({ erro: 'ID inválido.' });
        const resultado = await collection.deleteOne({ _id: new ObjectId(id) });
        if (resultado.deletedCount === 0) return res.status(404).json({ erro: 'Filme não encontrado.' });
        return res.status(200).json({ mensagem: 'Filme removido com sucesso!' });
    } catch (e) {
        return res.status(500).json({ erro: 'Erro interno no servidor' });
    }
});

app.listen(3004);
