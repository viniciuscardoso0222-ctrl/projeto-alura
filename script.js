let cardContainer = document.querySelector(".card-container");
let dados= [];

async function carregarDados() {
    let resposta = await fetch("data.json");
    dados = await resposta.json();

   const caixaBusca = document.getElementById("caixa-busca");
   caixaBusca.addEventListener("input", buscar);
}

function renderizarCards(dados) {
    cardContainer.innerHTML = ""; // Limpa o container antes de renderizar
    for (let dado of dados) {
        let article = document.createElement("article");
        article.classList.add("card");
        article.innerHTML = `
        <h2>${dado.nome}</h2>
        <p>${dado.data_criacao}</p>
        <p class="descricao">${dado.descricao}</p>
        <a href="${dado.link}" target="_blank">saiba mais</a>
        `
        cardContainer.appendChild(article);
    }
}

function buscar() {
    const termoBusca = document.getElementById("caixa-busca").value.toLowerCase();
    
    if (termoBusca.trim() === "") {
        renderizarCards([]); // Limpa os resultados se a busca estiver vazia
        return;
    }

    const dadosFiltrados = dados.filter(dado => 
        dado.nome.toLowerCase().includes(termoBusca) ||
        dado.descricao.toLowerCase().includes(termoBusca) ||
        dado.tags.some(tag => tag.toLowerCase().includes(termoBusca))
    );

    renderizarCards(dadosFiltrados);
}

carregarDados();
