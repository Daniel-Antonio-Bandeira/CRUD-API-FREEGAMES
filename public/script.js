async function carregarFavoritos() {
    const resposta = await fetch('/favoritos')
    const favoritos = await resposta.json()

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

        // Se o status for nulo (não definido ainda), mostra um texto padrão
        const statusTexto = jogo.status ? jogo.status.replace('_', ' ') : 'Sem status';
        const anotacaoTexto = jogo.anotacao ? jogo.anotacao : 'Sem anotação';

        // Aqui usamos as propriedades em português exatamente como estão no seu SELECT * do banco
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
                    <span >${statusTexto}</span>
                    <option value="opcaoA">Quero Jogar</option>
                    <option value="opcaoB">Jogando</option>
                    <option value="opcaoC">Zerado</option>
                    <option value="opcaoD">Platinado</option>
                </select>
                </label>
                
                <label class="tag-anotacao">Anotações</label>
                <textarea class="campo-texto" rows="3">${anotacaoTexto}</textarea>

                <label class="tag-nota">Nota</label>
                <p>Nota: ${jogo.nota !== null ? jogo.nota : 'N/A'}</p>
                <select name="dropdownUm" class="dropdown-um">
                    <option value="0">0</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                    <option value="5">5</option>
                    <option value="6">6</option>
                    <option value="7">7</option>
                    <option value="8">8</option>
                    <option value="9">9</option>
                    <option value="10">10</option>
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




async function carregarJogosApi() {
    const resposta = await fetch('/jogos')
    const jogos = await resposta.json()

    const listaJogos = document.getElementById('lista-jogos')

    for(const jogo of jogos) {
        const card = document.createElement('li')
        card.classList.add('card')

        card.innerHTML = `
            <img src="${jogo.thumbnail}" alt="${jogo.title}" loading="lazy">
            <div class="card-corpo">
                <h2>${jogo.title}</h2>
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