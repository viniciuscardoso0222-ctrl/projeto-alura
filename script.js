const caixaBusca = document.getElementById('caixa-busca');
const botaoBusca = document.getElementById('botao-busca');
const filtroOrdem = document.getElementById('filtro-ordem');
const cardContainer = document.querySelector('.card-container');

let todosOsJogos = [];

/**
 * Busca uma imagem no Google usando a API SerpApi.
 * @param {string} query O termo de busca para a imagem (ex: nome do jogo).
 * @returns {Promise<string|null>} A URL da imagem encontrada ou null em caso de erro.
 */
async function buscarImagemGoogle(query) {
    // IMPORTANTE: Substitua "SUA_API_KEY_AQUI" pela sua chave de API da SerpApi.
    const apiKey = "7f1699817cf329e1867eed7a01568da3a170c142cea1f639a56117a435084af3";

    // Se a chave não for alterada, a função não será executada.
    if (apiKey === "7f1699817cf329e1867eed7a01568da3a170c142cea1f639a56117a435084af3") {
        console.warn("A chave da API da SerpApi não foi definida. A busca de imagens online será ignorada.");
        return null;
    }

    const url = `https://serpapi.com/search.json?engine=google_images&q=${encodeURIComponent(query + " game cover")}&api_key=${apiKey}`;

    try {
        const response = await fetch(url);
        const data = await response.json();

        // Pega a imagem original de melhor qualidade do primeiro resultado.
        return data.images_results?.[0]?.original || null;

    } catch (err) {
        console.error("Erro ao buscar imagem na SerpApi:", err);
        return null;
    }
}

async function carregarImagemAutomatica(jogo) {
    const consulta = `${jogo.nome} game cover`;
    console.log(`Buscando imagem para: ${jogo.nome}`);
    jogo.imagem = await buscarImagemGoogle(consulta);

    if (!jogo.imagem) {
        // Se a busca falhar, usa uma imagem de placeholder.
        jogo.imagem = "https://placehold.co/300x370/202124/ce1a17?text=Imagem+N%C3%A3o+Encontrada";
    }
}

fetch('data.json')
    .then(response => response.json())
    .then(async (data) => { // Transforma a função em assíncrona para aguardar as imagens
        // Mapeia cada jogo para uma promessa de verificação de imagem
        const promessasDeImagem = data.map(async (jogo) => {
            if (!jogo.imagem) { // Se o jogo não tiver imagem no JSON
                await carregarImagemAutomatica(jogo);
            }
            return jogo;
        });

        // Aguarda todas as buscas de imagem terminarem
        todosOsJogos = await Promise.all(promessasDeImagem);
        renderizarJogos(todosOsJogos); // Renderiza os jogos com as imagens atualizadas
    }) 
    .catch(error => console.error('Erro ao carregar os dados:', error));

function renderizarJogos(jogos) {
    cardContainer.innerHTML = '';
    const ordem = filtroOrdem ? filtroOrdem.value : 'az'; // Usa 'az' como padrão

    if (ordem === 'az') {
        jogos.sort((a, b) => a.nome.localeCompare(b.nome));
    } else if (ordem === 'za') {
        jogos.sort((a, b) => b.nome.localeCompare(a.nome));
    } else { // Se o valor for 'relevancia' ou outro, ordena de A-Z por padrão
        jogos.sort((a, b) => a.nome.localeCompare(b.nome));
    }

    if (jogos.length === 0) {
        cardContainer.innerHTML = '<p>Nenhum jogo encontrado.</p>';
    } else {
        jogos.forEach(jogo => {
            const card = document.createElement('article');
            card.className = 'card';
            card.innerHTML = `
                <img class="card-imagem" src="${jogo.imagem || 'https://placehold.co/400/202124/ce1a17?text=Imagem+N%C3%A3o+Encontrada'}">
                <h2>${jogo.nome}</h2>
                <p>${jogo.data_criacao}</p>
                <p>${jogo.descricao}</p>
                <a href="${jogo.link || '#'}" target="_blank">Saiba mais</a>
                <p><strong>Tags:</strong> ${jogo.tags.join(', ')}</p>
            `;
            card.style.animation = `fadein 0.5s ease-out forwards`;
            cardContainer.appendChild(card);
        });
    }
}

function iniciarBusca() {
    const termoBusca = caixaBusca.value.toLowerCase();

    if (!termoBusca) {
        renderizarJogos(todosOsJogos); // Se a busca estiver vazia, mostra todos
        return;
    }

    const resultados = todosOsJogos.filter(jogo => {
        const nomeCorresponde = jogo.nome.toLowerCase().includes(termoBusca);
        const tagCorresponde = jogo.tags.some(tag => tag.toLowerCase().includes(termoBusca));
        return nomeCorresponde || tagCorresponde;
    });

    renderizarJogos(resultados);
}

botaoBusca.addEventListener('click', iniciarBusca);

caixaBusca.addEventListener('keyup', event => {
    if (event.key === 'Enter') {
        iniciarBusca();
    }
});

// Remove a opção "Relevância" do filtro e adiciona o evento de mudança
if (filtroOrdem) {
    const opcaoRelevancia = filtroOrdem.querySelector('option[value="relevancia"]');
    if (opcaoRelevancia) {
        opcaoRelevancia.remove();
    }
    // Adiciona um evento para buscar novamente quando a ordem do filtro mudar
    filtroOrdem.addEventListener('change', iniciarBusca);
}
