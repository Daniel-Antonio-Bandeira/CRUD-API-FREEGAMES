let jogos =  []
let resetarToast 
const idsFavoritados = new Set()

function mostrarToast(mensagem, tipo) {
    const alerta = document.getElementById("area-avisos") //variavel que salva a div do toast
    const spanAlerta = alerta.querySelector("span") //variavel que salva os span's

    spanAlerta.innerText = mensagem // coloca o texto recebido no span

    spanAlerta.classList.remove('aviso-sucesso', 'aviso-erro') // limpa as duas classes possiveis

    spanAlerta.classList.add(`aviso-${tipo}`) //adiciona a classe montada a partir do tipo 

    alerta.style.display = "block" //mostra o toast

    clearTimeout(resetarToast)
    resetarToast = setTimeout(() => {
        alerta.style.display= "none"
    }, 3000)



}

async function iniciar() {
    await carregarFavoritos()
    await carregarJogosApi()
    
}

iniciar()

async function carregarFavoritos() {
    const respostaFavoritos = await fetch('/favoritos')
    const favoritos = await respostaFavoritos.json()

    const listaFavoritos = document.getElementById('lista-favoritos')

    listaFavoritos.innerHTML = ''

    idsFavoritados.clear()

    for(const jogo of favoritos) {
        const card = document.createElement('li')
        card.classList.add('card')

        let urlCrua = jogo.thumbnail ? String(jogo.thumbnail) : '';

        const urlImagemLimpa = urlCrua
            .replace(/^thumbnail["']?:?["']?/, '') // Remove prefixos textuais do início
            .replace(/"/g, '')                      // Remove aspas restantes
            .trim(); 

        const anotacaoTexto = jogo.anotacao ? jogo.anotacao : '';
        idsFavoritados.add(jogo.id)
        card.innerHTML = `
            <img src="${urlImagemLimpa}" alt="${jogo.titulo}" loading="lazy">
            <div class="card-corpo">
                <h2>${jogo.titulo}</h2>
                <div class="tags">
                    <span class="tag-publisher">${jogo.publisher}</span>
                    <span class="tag-genre">${jogo.genero}</span>   
                </div>
                
                <div class="area-edicao">
                    <div class="campo">
                        <label class="tag-status">Status</label> 
                        <select class="select-status" disabled> 
                            <option value="quero_jogar" ${jogo.status === 'quero_jogar' ? 'selected' : ''}>Quero Jogar</option>
                            <option value="jogando" ${jogo.status === 'jogando' ? 'selected' : ''}>Jogando</option>
                            <option value="zerado" ${jogo.status === 'zerado' ? 'selected' : ''}>Zerado</option>
                            <option value="platinado" ${jogo.status === 'platinado' ? 'selected' : ''}>Platinado</option>
                        </select>
                    </div>
                    
                    <div class="campo">
                        <label class="tag-anotacao">Anotações</label>
                        <textarea class="campo-texto" disabled placeholder="Sem anotação" rows="3">${anotacaoTexto}</textarea>
                    </div>

                    <div class="campo">
                        <label class="tag-nota">Nota</label>
                        <select name="dropdownUm" disabled class="select-nota">
                            <option value="null" ${jogo.nota === null ? 'selected' : ''}>Sem nota</option>
                            <option value="0" ${jogo.nota === 0 ? 'selected' : ''}>0</option>
                            <option value="1" ${jogo.nota === 1 ? 'selected' : ''}>1</option>
                            <option value="2" ${jogo.nota === 2 ? 'selected' : ''}>2</option>
                            <option value="3" ${jogo.nota === 3 ? 'selected' : ''}>3</option>
                            <option value="4" ${jogo.nota === 4 ? 'selected' : ''}>4</option>
                            <option value="5" ${jogo.nota === 5 ? 'selected' : ''}>5</option>
                            <option value="6" ${jogo.nota === 6 ? 'selected' : ''}>6</option>
                            <option value="7" ${jogo.nota === 7 ? 'selected' : ''}>7</option>
                            <option value="8" ${jogo.nota === 8 ? 'selected' : ''}>8</option>
                            <option value="9" ${jogo.nota === 9 ? 'selected' : ''}>9</option>
                            <option value="10" ${jogo.nota === 10 ? 'selected' : ''}>10</option>
                        </select>
                    </div>

                    <button class="btn-salvar esconder" data-id="${jogo.id}">Salvar Alterações</button>
                </div>

                <button class="btn-editar">✏️ Editar</button>
                
                <button class="btn-remover" data-id="${jogo.id}" >❌ Remover dos favoritos</button>
            </div>

            
        `
        listaFavoritos.appendChild(card)       
    }
    atualizarBotoesFavoritos()
    
}


function mostrarSecao(idSecao) {
    document.getElementById('secao-jogos').classList.add('esconder')
    document.getElementById('secao-favoritos').classList.add('esconder')
    document.getElementById(idSecao).classList.remove('esconder')
}

mostrarSecao('secao-jogos')


async function carregarJogosApi(busca = '') {

    const url = busca ? `/jogos?busca=${encodeURIComponent(busca)}` : '/jogos'
    const listaJogos = document.getElementById('lista-jogos')
    const tituloCarregando = document.getElementById('titulo-carregando')
    
    tituloCarregando.textContent = busca ? 'Buscando jogos...' : 'Carregando lista...'
    tituloCarregando.classList.remove('esconder')

    try {
        const resposta = await fetch(url)
        jogos = await resposta.json()

        if(jogos.length === 0) {
            mostrarToast('Nenhum jogo encontrado', 'erro')
        }

        listaJogos.innerHTML = ''

        for(const jogo of jogos) {
            const card = document.createElement('li')
            card.classList.add('card')

            card.innerHTML = `
                <img src="${jogo.thumbnail}" alt="${jogo.title}" loading="lazy">
                <div class="card-corpo">
                    <h2>${jogo.title}</h2>
                    <button class="btn-favorito favoritos" data-id="${jogo.id}" >⭐ Favoritar</button>
                    <div class="tags">
                        <span class="tag-publisher">${jogo.platforms}</span>
                        <span class="tag-genre">${jogo.genre}</span>
                    </div>
                    <p>Avaliação geral: ${jogo.rating}</p>
                    <p>Data lançamento: ${jogo.release_date}</p>
                </div>
            `

            listaJogos.appendChild(card)
        }
        atualizarBotoesFavoritos() 
    } //fim do try
    catch(error) {
        console.error(error)
        mostrarToast('Não foi possível carregar os jogos, tente novamente mais tarde!', 'erro')
    } finally {
        tituloCarregando.classList.add('esconder')
    }
    
}   

document.getElementById('botao-buscar').addEventListener('click', () => {
    const termo = document.getElementById('input-busca').value.trim()
    carregarJogosApi(termo)
}) 

document.getElementById('input-busca').addEventListener("keydown", (event) => {
    const termo = document.getElementById('input-busca').value.trim()
    if(event.key === 'Enter') {
        event.preventDefault()
        carregarJogosApi(termo) 
    }
})

async function favoritar(jogoId) {
    const jogosFinder = jogos.find(jogo => jogo.id === jogoId)

    try{
        const resposta = await fetch('/favoritos/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify( jogosFinder )
        })//.then(r => r.json()).then(console.log)

        const dados = await resposta.json()

          
        if(resposta.ok) {
            mostrarToast('Salvo nos favoritos com sucesso', 'sucesso')
            carregarFavoritos()
        } else if (resposta.status === 409){
            mostrarToast(dados.erro, 'erro')
            console.log(dados.erro)
        } else {
            mostrarToast(dados.erro || 'Erro ao salvar dados', 'erro')
            console.log(dados.erro)
        }
    }catch(error) {
        console.error(error) 
        mostrarToast("Não foi possível conectar ao servidor.", 'erro')
        }
}

function atualizarBotoesFavoritos() {
    const botoes = document.querySelectorAll('.btn-favorito')

    botoes.forEach(botao => {
        const id = Number(botao.dataset.id)
        const jaFavoritado = idsFavoritados.has(id)

        botao.disabled = jaFavoritado
        botao.textContent = jaFavoritado ? '✅ Já favoritado' : '⭐ Favoritar'
    })
}

const lista = document.querySelector('#lista-jogos')

lista.addEventListener("click", (evento) => {
    if(evento.target.classList.contains("btn-favorito")) {
        favoritar(Number(evento.target.dataset.id))
       
    }
})

async function deletarJogo(jogoId) {

    try{
        const resposta = await fetch(`/favoritos/${jogoId}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
        })

        const dados = await resposta.json()

        if(resposta.ok) {
            mostrarToast('Jogo removido da lista de favoritos com sucesso', 'sucesso')
            carregarFavoritos()
        }else if (resposta.status === 404){
            mostrarToast(dados.erro, 'erro')
            console.log(dados.erro)
        } else {
            mostrarToast(dados.erro || 'Erro ao remover jogo, verifique com o administrador', 'erro')
            console.log(dados.erro)
        }
        
    }catch(error) {
        console.error(error) 
        mostrarToast("Não foi possível conectar ao servidor.", 'erro')
    }
}

async function editarJogo(jogoId, dadosAtualizados) {
    const resposta = await fetch(`/favoritos/${jogoId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dadosAtualizados)
    })
    
    if(resposta.ok) {
        mostrarToast('Editado com sucesso', 'sucesso')
        carregarFavoritos()
    }
}


const listaFavs = document.querySelector('#lista-favoritos')

listaFavs.addEventListener("click", (evento) => {
    if(evento.target.classList.contains("btn-remover")) {
        deletarJogo(Number(evento.target.dataset.id))  
    } 
    if(evento.target.classList.contains("btn-editar")) {
        const card = evento.target.closest('.card')  
        //destravar os campos de edicao
        card.querySelector('.select-status').disabled = false
        card.querySelector('.campo-texto').disabled = false
        card.querySelector('.select-nota').disabled = false
        
        // Mostra o botão Salvar e esconde o botão Editar
        card.querySelector('.btn-salvar').classList.remove('esconder')
        evento.target.classList.add('esconder')        
        
    }
    if(evento.target.classList.contains("btn-salvar")) {
        const card = evento.target.closest('.card')
        const status = card.querySelector('.select-status').value
        const anotacao = card.querySelector('.campo-texto').value
        const notaValor = card.querySelector('.select-nota').value
        const nota = notaValor === 'null' ? null : Number(notaValor)

        editarJogo(Number(evento.target.dataset.id), { status, anotacao, nota })
    }
})




