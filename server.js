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
        //guarda a resposta da api em uma variavel
        const resposta = await fetch('https://www.freetogame.com/api/games')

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
        const dadosApi = await resposta.json();
        res.json(dadosApi)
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
    const publisher = dadosApi.publisher
    const data_lancamento = dadosApi.release_date
    const thumbnail = dadosApi.thumbnail

    if(!id) {
        return res.status(400).json({erro: "ID do jogo nao foi enviado ao corpo de requisicao"})
    }

    try{
        const query = db.prepare(`
            INSERT INTO favoritos
                (id, 
                titulo, 
                genero, 
                publisher, 
                data_lancamento, 
                thumbnail
                ) 
            VALUES 
                (?, ?, ?, ?, ?, ?)`)
            
        query.run(id, titulo, genero, publisher, data_lancamento, thumbnail)

        res.status(201).json({ mensagem: 'Jogo salvo nos favoritos!' })
    }
    catch (erro) {
        if(erro.errcode === 1555) {
            return res.status(409).json({ erro: 'Jogo já está nos favoritos' })
            
        }   
        console.error('Erro inesperado: ', erro)
        res.status(500).json({ erro: 'Erro ao salvar'})
    }
})

app.get('/favoritos', (req, res) => {
    try {
        const query = db.prepare('SELECT * FROM favoritos ORDER BY titulo ASC')
        const favoritos = query.all()
        res.json(favoritos)
    } catch (erro) {
        console.error('Erro ao buscar favoritos: ', erro)
        res.status(500).json({ erro: 'Erro ao buscar favoritos' })
    }
})

app.get('/favoritos/:id', (req, res) => {
    try {
        const id = req.params.id
        const query = db.prepare(' SELECT * FROM favoritos WHERE id = ? ')
        const jogo = query.get(id)
        if(!jogo) {
            return res.status(404).json({erro: 'Jogo nao encontrado'})
        }
        res.json(jogo)
       
    } catch(erro) {
        console.error('Erro ao buscar jogo: ', erro)
        res.status(500).json({erro: 'Erro ao buscar jogo'})
    }  
})

app.patch('/favoritos/:id', (req, res) => {
    try{
        const id = req.params.id
        const query = db.prepare(' SELECT * FROM favoritos WHERE id = ? ')
        const jogo = query.get(id)

        if(!jogo) {
            return res.status(404).json({erro: 'Jogo nao encontrado'})
        }  
        
        const { status, anotacao, nota } = req.body

        //valida se o status existe dentro do array de status validos
        if(status !== undefined && !statusValidos.includes(status)) {
            return res.status(400).json({ erro: 'Insira um status valido! quero_jogar | jogando | zerado | platinado' })
        }   

        //os if's abaixo, verificam se os parametros nao diferentes de undefined, caso sejam ai vao executar a query
        //isso foi feito pois se viesse com algum dos campos sem preencher ele ia recusar
        if(nota !== undefined) {
            const atualizar = db.prepare('UPDATE favoritos SET nota = ? WHERE id = ?')
            atualizar.run(nota, id)
        }

        if(status !== undefined) {
            const atualizar = db.prepare('UPDATE favoritos SET status = ? WHERE id = ?')
            atualizar.run(status, id)
        }

        if(anotacao !== undefined) {
            const atualizar = db.prepare('UPDATE favoritos SET anotacao = ? WHERE id = ?')
            atualizar.run(anotacao, id)
        }




        res.json({id, status, anotacao, nota})
    }
    
    catch(erro) {
        if(erro.errcode === 275) {
            return res.status(400).json({ erro: 'Insira um valor valido!' })
        }
        console.error('Erro ao alterar jogo: ', erro)
        res.status(500).json({erro: 'Nenhuma alteração foi feita'})
    }
})

app.delete('/favoritos/:id', (req, res) => {
    try{
        const id = req.params.id
        const query = db.prepare(' SELECT * FROM favoritos WHERE id = ? ')
        const jogo = query.get(id)

        if(!jogo) {
            return res.status(404).json({erro: 'Jogo nao encontrado'})
        }

        
        const deletar = db.prepare('DELETE from favoritos WHERE id = ?')
        deletar.run(id)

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