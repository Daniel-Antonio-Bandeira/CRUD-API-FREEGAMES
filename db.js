require('dotenv').config()
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

async function createTable() {
    const sql = `
    CREATE TABLE IF NOT EXISTS favoritos(
        id INTEGER PRIMARY KEY,
        titulo TEXT NOT NULL,
        genero TEXT,
        publisher TEXT,
        data_lancamento TEXT,
        thumbnail TEXT,
        nota INTEGER CHECK(nota BETWEEN 0 AND 10),
        status TEXT NOT NULL DEFAULT 'quero_jogar' CHECK(status IN('quero_jogar', 'jogando', 'zerado', 'platinado')),
        anotacao TEXT
    )   
    `
    try {
        await pool.query(sql);
        console.log('Tabela "favoritos" verificada/criada com sucesso!');
    } catch (erro) {
        console.error('Erro ao criar tabela:', erro);
    }
}

createTable()

module.exports = pool
