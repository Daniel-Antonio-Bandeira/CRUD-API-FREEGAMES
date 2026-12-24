const express = require('express')
const db = require('./db')
const app = express()

const statusValidos = ['quero_jogar', 'jogando', 'zerado', 'platinado']

app.use(express.static('public'))
app.use(express.json())


app.get('/sobre', (req, res) => {
    res.send('Nós somos uma biblioteca nova e intuitiva!')
})

app.get('/jogos', async(req, res) => {
    try {
        const busca = req.query.busca
        let url = `https://api.rawg.io/api/games?key=${process.env.RAWG_API_KEY}&page_size=40`

        if (busca) {
            url += `&search=${encodeURIComponent(busca)}`
        }

        //guarda a resposta da api em uma variavel
        const resposta = await fetch(url)
        
        //verifica se deu certo a requisição
        if(!resposta.ok) {
            throw new Error('Erro na requisição ' + resposta.status)
        }

        //Pega o tipo de conteúdo que a API devolveu
        const contentType = resposta.headers.get('content-type')

        //Verifica se o tipo de conteúdo NÃO contém 'application/json'
        if (!contentType || !contentType.includes('application/json')) {
            // Se for um HTML (tipo 'text/html'), nós forçamos a ida para o catch
            throw new Error('A API não retornou um JSON válido. Resposta recebida: ' + contentType)
        }     

        //converte os dados para JSON
        const dadosApi = await resposta.json()

        
        const jogosFormatados = dadosApi.results.map(jogo => ({
            id: jogo.id,
            title: jogo.name,
            thumbnail: jogo.background_image,
            release_date: jogo.released,
            genre: jogo.genres.map(g => g.name).join(", "),
            rating: jogo.rating,
            metacritic: jogo.metacritic,
            platforms: jogo.parent_platforms?.map(p => p.platform.name).join(', ') || 'Plataformas não informadas'
        }))

        res.json(jogosFormatados)
    }
    catch(erro) {
        console.error('Erro ao buscar dados na API', erro)

        res.status(502).json({
            erro: 'Serviço externo indisponivel no momento'
        })
        
    }
    
})

app.post('/favoritos', async(req, res) => {
    const dadosApi = req.body

    const id = dadosApi.id
    const titulo = dadosApi.title
    const genero = dadosApi.genre
    const publisher = dadosApi.platforms
    const data_lancamento = dadosApi.release_date
    const thumbnail = dadosApi.thumbnail

    if(!id) {
        return res.status(400).json({erro: "ID do jogo nao foi enviado ao corpo de requisicao"})
    }

    try{
        await db.query(`
            INSERT INTO favoritos
                (id, 
                titulo, 
                genero, 
                publisher, 
                data_lancamento, 
                thumbnail
                ) 
            VALUES 
                ($1, $2, $3, $4, $5, $6)`,

            [id, titulo, genero, publisher,  data_lancamento, thumbnail]
            )
            
        

        res.status(201).json({ mensagem: 'Jogo salvo nos favoritos!' })
    }
    catch (erro) {
        if(erro.code === '23505') {
            return res.status(409).json({ erro: 'Jogo já está nos favoritos' })
            
        }   
        console.error('Erro inesperado: ', erro)
        res.status(500).json({ erro: 'Erro ao salvar'})
    }
})

app.get('/favoritos', async(req, res) => {
    try {
        const query = await db.query('SELECT * FROM favoritos ORDER BY titulo ASC')
        res.json(query.rows)
    } catch (erro) {
        console.error('Erro ao buscar favoritos: ', erro)
        res.status(500).json({ erro: 'Erro ao buscar favoritos' })
    }
})

app.get('/favoritos/:id', async(req, res) => {
    try {
        const id = req.params.id
        const resultado = await db.query(' SELECT * FROM favoritos WHERE id = $1', [id])
        const jogo = resultado.rows[0]
        if(!jogo) {
            return res.status(404).json({erro: 'Jogo nao encontrado'})
        }
        res.json(jogo)
       
    } catch(erro) {
        console.error('Erro ao buscar jogo: ', erro)
        res.status(500).json({erro: 'Erro ao buscar jogo'})
    }  
})

app.patch('/favoritos/:id', async(req, res) => {
    let client 
    try{
        const id = req.params.id
        const resultado = await db.query(' SELECT * FROM favoritos WHERE id = $1 ', [id])
        const jogo = resultado.rows[0]

        if(!jogo) {
            return res.status(404).json({erro: 'Jogo nao encontrado'})
        }  
        
        const { status, anotacao, nota } = req.body

        //valida se o status existe dentro do array de status validos
        if(status !== undefined && !statusValidos.includes(status)) {
            return res.status(400).json({ erro: 'Insira um status valido! quero_jogar | jogando | zerado | platinado' })
        } 
        
        client = await db.connect()
        await client.query('BEGIN')

        //os if's abaixo, verificam se os parametros nao diferentes de undefined, caso sejam ai vao executar a query
        //isso foi feito pois se viesse com algum dos campos sem preencher ele ia recusar
        if(nota !== undefined) {
            await client.query('UPDATE favoritos SET nota = $1 WHERE id = $2', [nota, id])
        }

        if(status !== undefined) {
            await client.query('UPDATE favoritos SET status = $1 WHERE id = $2', [status, id])
        }

        if(anotacao !== undefined) {
            await client.query('UPDATE favoritos SET anotacao = $1 WHERE id = $2', [anotacao, id])
        }

        await client.query('COMMIT')

        res.json({id, status, anotacao, nota})
    }
    
    catch(erro) {
        if(client) {
            await client.query('ROLLBACK')
        }

        if(erro.code === '23514') {
            return res.status(400).json({ erro: 'Insira um valor valido!' })
        }
        console.error('Erro ao alterar jogo: ', erro)
        res.status(500).json({erro: 'Nenhuma alteração foi feita'})

    }finally{
        if(client) {
            client.release()
        }
    }
})

app.delete('/favoritos/:id', async(req, res) => {
    try{
        const id = req.params.id
        const resultado = await db.query(' SELECT * FROM favoritos WHERE id = $1 ', [id])
        const jogo = resultado.rows[0]

        if(!jogo) {
            return res.status(404).json({erro: 'Jogo nao encontrado'})
        }

        
        await db.query('DELETE from favoritos WHERE id = $1', [id])

        console.log(`Jogo removido com sucesso!`)
        res.json({jogo})
        

    } catch (erro) {
        console.error('Erro ao remover jogo: ', erro)
        res.status(500).json({erro: 'Nenhum jogo foi removido'})
    }
       
})



app.listen(3000, () => {
    console.log('Servidor iniciado com sucesso!')
})