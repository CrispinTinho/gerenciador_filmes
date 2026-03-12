import Fastify from 'fastify';
import { Pool } from 'pg';

const servidor = Fastify();

const sql = new Pool({
    user: "postgres",
    password: "senai",
    host: "localhost",
    port: 5432,
    database: "cinema_db"
})

servidor.get('/filmes', async () => {
    const resultado = await sql.query('select * from filmes')
    return resultado.rows
})

servidor.post('/filmes', async (request, reply) => {
    const body = request.body;

    if (!body || !body.titulo || !body.genero || !body.ano_lancamento || !body.diretor) {
        return reply.status(400).send({ message: 'Título, gênero, ano de lançamento e diretor são obrigatórios' });
    }

    const ano = parseInt(body.ano_lancamento, 10);
    if (Number.isNaN(ano)) {
        return reply.status(400).send({ message: 'ano_lancamento deve ser um número inteiro' });
    }


    const resultado = await sql.query('INSERT INTO filmes (titulo, genero, ano_lancamento, diretor ) VALUES ($1, $2, $3, $4)', [body.titulo, body.genero, ano, body.diretor])

    reply.status(201).send({ message: "Filme cadastrado" })
})

servidor.put('/filmes/:id', async (request, reply) => {
    const body = request.body
    const id = request.params.id

    if (!body || !body.titulo || !body.genero || !body.ano_lancamento || !body.diretor) {
        return reply.status(400).send({ message: 'Título, gênero, ano de lançamento e diretor são obrigatórios' });
    } else if (!id) {
        return reply.status(400).send({ message: 'Id é obrigatório' })
    }

    const usuario = await sql.query('select * from filmes where id = $1', [id])
    if (usuario.rows.length === 0) {
        return reply.status(400).send({ message: 'Filme não existe' })
    }

    const resultado = await sql.query('UPDATE filmes SET titulo = $1, genero = $2, ano_lancamento = $3, diretor = $4 WHERE id = $5', [body.titulo, body.genero, body.ano_lancamento, body.diretor, id])

    reply.status(201).send({ message: "Filme atualizado" })

})

servidor.delete('/filmes/:id', async (request, reply) => {
    const id = request.params.id

    if (!id) {
        return reply.status(400).send({ message: "id obrigatório" })
    }

    const resultado = await sql.query('DELETE FROM filmes WHERE id = $1', [id])
    console.log(resultado);

    reply.status(200).send({ message: 'Filme deletado' })
})

servidor.listen({
    port: 3000
})