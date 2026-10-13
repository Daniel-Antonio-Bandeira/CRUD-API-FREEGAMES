const { DatabaseSync } = require('node:sqlite')
const db = new DatabaseSync('favoritos.db')

db.exec(`
    CREATE TABLE IF NOT EXISTS favoritos(
        id INTEGER PRIMARY KEY,
        titulo TEXT NOT NULL,
        genero TEXT NOT NULL,
        publisher TEXT NOT NULL,
        data_lancamento TEXT NOT NULL,
        thumbnail TEXT,
        nota INTEGER CHECK(nota BETWEEN 0 AND 10),
        status TEXT NOT NULL DEFAULT 'quero_jogar' CHECK(status IN('quero_jogar', 'jogando', 'zerado', 'platinado')),
        anotacao TEXT
    )   
`)

module.exports = db