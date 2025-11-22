const caixaBusca = document.getElementById('caixa-busca');
const botaoBusca = document.getElementById('botao-busca');
const cardContainer = document.querySelector('.card-container');

let todosOsJogos = [];

fetch('data.json')
    .then(response => response.json())
    .then(data => {
        todosOsJogos = data;
    })
    .catch(error => console.error('Erro ao carregar os dados:', error));

function iniciarBusca() {
    const termoBusca = caixaBusca.value.toLowerCase();
    
    cardContainer.innerHTML = ''; 

    if (!termoBusca) {
        return;
    }

    const resultados = todosOsJogos.filter(jogo => {
        const nomeCorresponde = jogo.nome.toLowerCase().includes(termoBusca);
        const tagCorresponde = jogo.tags.some(tag => tag.toLowerCase().includes(termoBusca));
        
        return nomeCorresponde || tagCorresponde;
    }
    );

    if (resultados.length === 0) {
        cardContainer.innerHTML = '<p>Nenhum jogo encontrado.</p>';
    } else {
        resultados.forEach(jogo => {
            const card = document.createElement('article');
            card.className = 'card';
            card.innerHTML = `
                <h2>${jogo.nome}</h2>
                <p>${jogo.data_criacao}</p>
                <p>${jogo.descricao}</p>
                <a href="${jogo.link}" target="_blank">Saiba mais</a>
                <p><strong>Tags:</strong> ${jogo.tags.join(', ')}</p>
            `;
            card.style.animation = `fadein 0.5s ease-out forwards`;
            cardContainer.appendChild(card);
        });
    }
}

botaoBusca.addEventListener('click', iniciarBusca);

caixaBusca.addEventListener('keyup', event => {
    if (event.key === 'Enter') {
        iniciarBusca();
    }
});
