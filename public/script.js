let jogos =  []

async function carregarFavoritos() {
    const respostaFavoritos = await fetch('/favoritos')
    const favoritos = await respostaFavoritos.json()

    const listaFavoritos = document.getElementById('lista-favoritos')

    for(const jogo of favoritos) {
        const card = document.createElement('li')
        card.classList.add('card')

        let urlCrua = jogo.thumbnail ? String(jogo.thumbnail) : '';

        // 2. Limpa variações como 'thumbnail:', 'thumbnail":"', aspas e espaços vazios
        const urlImagemLimpa = urlCrua
            .replace(/^thumbnail["']?:?["']?/, '') // Remove prefixos textuais do início
            .replace(/"/g, '')                      // Remove aspas restantes
            .trim(); 

        const anotacaoTexto = jogo.anotacao ? jogo.anotacao : 'Sem anotação';

        // Aqui usamos as propriedades em português exatamente como estão no seu SELECT * do banco
        card.innerHTML = `
            <img src="${urlImagemLimpa}" alt="${jogo.titulo}" loading="lazy">
            <div class="card-corpo">
                <h2>${jogo.titulo}</h2>
                <button class="btn-favorito" class="favoritos">>⭐ Favoritar</button>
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

            </div>
        `
        listaFavoritos.appendChild(card)       
    }
    
}

carregarFavoritos()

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
                <button class="btn-favorito" class="favoritos" onclick="favoritar(${jogo.id})">⭐ Favoritar</button>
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

carregarJogosApi()

async function favoritar(jogoId) {
    const jogosFinder = jogos.find(jogo => jogo.id === jogoId)
    console.log(jogosFinder)

    fetch('/favoritos/', {
        method: 'post',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify( jogosFinder )
    }).then(r => r.json()).then(console.log)
}
