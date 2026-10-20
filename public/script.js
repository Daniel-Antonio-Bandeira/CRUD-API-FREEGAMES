let jogos =  []
let resetarToast 
const idsFavoritados = new Set()

async function iniciar() {
    await carregarJogosApi()
    carregarFavoritos()
}

iniciar()

async function carregarFavoritos() {
    const respostaFavoritos = await fetch('/favoritos')
    const favoritos = await respostaFavoritos.json()

    const listaFavoritos = document.getElementById('lista-favoritos')

    listaFavoritos.innerHTML = ''

    idsFavoritados.clear

    for(const jogo of favoritos) {
        const card = document.createElement('li')
        card.classList.add('card')

        let urlCrua = jogo.thumbnail ? String(jogo.thumbnail) : '';

        const urlImagemLimpa = urlCrua
            .replace(/^thumbnail["']?:?["']?/, '') // Remove prefixos textuais do início
            .replace(/"/g, '')                      // Remove aspas restantes
            .trim(); 

        const anotacaoTexto = jogo.anotacao ? jogo.anotacao : 'Sem anotação';
        idsFavoritados.add(jogo.id)
        card.innerHTML = `
            <img src="${urlImagemLimpa}" alt="${jogo.titulo}" loading="lazy">
            <div class="card-corpo">
                <h2>${jogo.titulo}</h2>
                <div class="tags">
                    <span class="tag-publisher">${jogo.publisher}</span>
                    <span class="tag-genre">${jogo.genero}</span>   
                </div>
                
                <label class="tag-status">Status
                <select class="dropdown-um"> 
                    <option value="quero_jogar" ${jogo.status === 'quero_jogar' ? 'selected' : ''}>Quero Jogar</option>
                    <option value="jogando" ${jogo.status === 'jogando' ? 'selected' : ''}>Jogando</option>
                    <option value="zerado" ${jogo.status === 'zerado' ? 'selected' : ''}>Zerado</option>
                    <option value="platinado" ${jogo.status === 'platinado' ? 'selected' : ''}>Platinado</option>
                </select>
                </label>
                
                <label class="tag-anotacao">Anotações</label>
                <textarea class="campo-texto" rows="3">${anotacaoTexto}</textarea>

                <label class="tag-nota">Nota</label>
                <select name="dropdownUm" class="dropdown-um">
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
                <button class="btn-remover" data-id="${jogo.id}" >❌ Remover dos favoritos</button>
            </div>
        `
        listaFavoritos.appendChild(card)       
    }
    
}


function mostrarSecao(idSecao) {
    document.getElementById('secao-jogos').classList.add('esconder')
    document.getElementById('secao-favoritos').classList.add('esconder')
    document.getElementById(idSecao).classList.remove('esconder')
}

mostrarSecao('secao-jogos')


async function carregarJogosApi() {
    const resposta = await fetch('/jogos')
    jogos = await resposta.json()

    const listaJogos = document.getElementById('lista-jogos')

    for(const jogo of jogos) {
        const card = document.createElement('li')
        card.classList.add('card')

        card.innerHTML = `
            <img src="${jogo.thumbnail}" alt="${jogo.title}" loading="lazy">
            <div class="card-corpo">
                <h2>${jogo.title}</h2>
                <button class="btn-favorito favoritos" data-id="${jogo.id}" >⭐ Favoritar</button>
                <div class="tags">
                    <span class="tag-publisher">${jogo.publisher}</span>
                    <span class="tag-genre">${jogo.genre}</span>
                </div>
                <p>${jogo.short_description}</p>
            </div>
        `

        listaJogos.appendChild(card)
    }

}   


async function favoritar(jogoId) {
    const jogosFinder = jogos.find(jogo => jogo.id === jogoId)

    const alerta = document.getElementById("area-avisos") //variavel que salva a div do toast
    const spanAlerta = alerta.querySelector("span")

    function avisoToast() {
        clearTimeout(resetarToast)
        resetarToast = setTimeout(() => {  
        alerta.style.display = "none"  
    }, 3000)}

    try{
        const resposta = await fetch('/favoritos/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify( jogosFinder )
        })//.then(r => r.json()).then(console.log)

        const dados = await resposta.json()

          
        if(resposta.ok) {
            alerta.style.display = "block"; 
            spanAlerta.classList.remove('aviso-erro')
            spanAlerta.classList.add('aviso-sucesso')
            spanAlerta.innerText = 'Salvo nos favoritos com sucesso'
            carregarFavoritos()
        } else if (resposta.status === 409){
            alerta.style.display = "block"
            spanAlerta.classList.remove('aviso-sucesso')
            spanAlerta.classList.add('aviso-erro')
            spanAlerta.innerText = dados.erro
            console.log(dados.erro)
        } else {
            alerta.style.display = "block"
            spanAlerta.classList.remove('aviso-sucesso')
            spanAlerta.classList.add('aviso-erro')
            spanAlerta.innerText = 'Erro ao salvar dados'
            console.log(dados.erro)
        }

        avisoToast()
        
    }catch(error) {
        console.error(error) 
        spanAlerta.innerText = "Não foi possível conectar ao servidor."
        spanAlerta.classList.remove('aviso-sucesso')
        spanAlerta.classList.add('aviso-erro')
        alerta.style.display = "block"

            avisoToast()
        }

}

const lista = document.querySelector('#lista-jogos')

lista.addEventListener("click", (evento) => {
    if(evento.target.classList.contains("btn-favorito")) {
        favoritar(Number(evento.target.dataset.id))
       
    }
})

async function deletarJogo(jogoId) {

    const alerta = document.getElementById("area-avisos") //variavel que salva a div do toast
    const spanAlerta = alerta.querySelector("span")

    function avisoToast() {
        clearTimeout(resetarToast)
        resetarToast = setTimeout(() => {  
        alerta.style.display = "none"  
    }, 3000)}

    try{
        const resposta = await fetch(`/favoritos/${jogoId}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },

        })

        const dados = await resposta.json()

        if(resposta.ok) {
            alerta.style.display = "block"; 
            spanAlerta.classList.remove('aviso-erro')
            spanAlerta.classList.add('aviso-sucesso')
            spanAlerta.innerText = 'Removido dos favoritos com sucesso'
            console.log('Jogo removido da lista de favoritos com sucesso')
            carregarFavoritos()

        }else if (resposta.status === 404){
            alerta.style.display = "block"
            spanAlerta.classList.remove('aviso-sucesso')
            spanAlerta.classList.add('aviso-erro')
            spanAlerta.innerText = dados.erro
            console.log(dados.erro)

        } else {
            alerta.style.display = "block"
            spanAlerta.classList.remove('aviso-sucesso')
            spanAlerta.classList.add('aviso-erro')
            spanAlerta.innerText = 'Erro ao remover jogo, verifique com o admnistrador'
            console.log(dados.erro)

        }
        avisoToast()
        
    }catch(error) {
        console.error(error) 
        spanAlerta.innerText = "Não foi possível conectar ao servidor."
        spanAlerta.classList.remove('aviso-sucesso')
        spanAlerta.classList.add('aviso-erro')
        alerta.style.display = "block"
    }
    avisoToast()
}




const listaFavs = document.querySelector('#lista-favoritos')

listaFavs.addEventListener("click", (evento) => {
    if(evento.target.classList.contains("btn-remover")) {
        deletarJogo(Number(evento.target.dataset.id))  
    }
})


