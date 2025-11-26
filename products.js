/* products.js
   Versão corrigida e mais robusta.
   Comentários como se fosse você explicando o que eu fiz.
*/

(() => {
  // Lista de produtos carregados da API + criados manualmente
  let listaProdutos = [];

  // Pegando elementos do DOM de forma explícita (sem depender de variáveis globais)
  const formProduct = document.getElementById("formProduct");
  const productsList = document.getElementById("productsList");

  // Spans de erro
  const errTitle = document.getElementById("errTitle");
  const errDesc = document.getElementById("errDesc");
  const errPrice = document.getElementById("errPrice");
  const errBrand = document.getElementById("errBrand");
  const errCategory = document.getElementById("errCategory");
  const errThumb = document.getElementById("errThumb");

  // Funções de validação
  function validaTexto(t) {
    return typeof t === "string" && t.trim().length >= 3 && t.trim().length <= 50;
  }

  function validaPreco(n) {
    return typeof n === "number" && !isNaN(n) && n > 0 && n < 120;
  }

  function validaFoto(u) {
    if (!u) return true; // campo opcional
    try {
      new URL(u);
      return true;
    } catch {
      return false;
    }
  }

  // Renderiza um produto na lista
  function renderProduct(prod, index) {
    const card = document.createElement("div");
    card.className = "card";

    card.innerHTML = `
      <img src="${prod.thumbnail}" alt="${escapeHTML(prod.title)}">
      <div style="flex:1">
        <p><strong>${escapeHTML(prod.title)}</strong></p>
        <p>${escapeHTML(prod.description)}</p>
        <p>Marca: ${escapeHTML(prod.brand)}</p>
        <p>Categoria: ${escapeHTML(prod.category)}</p>
        <p>Preço: R$ ${Number(prod.price).toFixed(2)}</p>
      </div>
      <button class="btn-remove" data-index="${index}">Remover</button>
    `;

    // Delego o clique do botão para evitar problemas com onclick inline
    productsList.appendChild(card);
  }

  // Função de escape simples para evitar quebrar o HTML com conteúdo do usuário
  function escapeHTML(str) {
    if (!str && str !== 0) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Atualiza a listagem
  function atualizar() {
    productsList.innerHTML = "";
    listaProdutos.forEach((p, i) => renderProduct(p, i));
  }

  // Remove produto pelo índice (usado na delegação abaixo)
  function removeProduct(index) {
    listaProdutos.splice(index, 1);
    atualizar();
  }

  // Delegação de clique para remover (mais confiável que onclick inline)
  productsList.addEventListener("click", (ev) => {
    const btn = ev.target.closest("button");
    if (!btn) return;
    if (btn.classList.contains("btn-remove")) {
      const idx = Number(btn.getAttribute("data-index"));
      if (!isNaN(idx)) removeProduct(idx);
    }
  });

  // Carrega produtos da API publicamente fornecida (dummyjson)
  async function carregarAPI() {
    try {
      const req = await fetch("https://dummyjson.com/products");
      if (!req.ok) throw new Error("Erro ao carregar produtos da API");
      const data = await req.json();

      listaProdutos = data.products.map(p => ({
        title: p.title || "Sem título",
        description: p.description || "",
        price: p.price || 0,
        brand: p.brand || "Não informada",
        category: p.category || "Sem categoria",
        thumbnail: p.thumbnail || "https://via.placeholder.com/80"
      }));

      atualizar();
    } catch (err) {
      console.error("Não foi possível carregar a API de produtos:", err);
      // exibe uma mensagem simples no lugar da lista
      productsList.innerHTML = "<p>Não foi possível carregar produtos da API.</p>";
    }
  }

  // Chamo a função para carregar ao abrir a página
  carregarAPI();

  // -----------------------
  // Handler do submit do formulário — versão corrigida
  // -----------------------
  if (formProduct) {
    formProduct.addEventListener("submit", (e) => {
      e.preventDefault();

      // Pego os valores com getElementById para não depender de variáveis globais
      const titleInput = document.getElementById("title");
      const descInput = document.getElementById("description");
      const priceInput = document.getElementById("price");
      const brandInput = document.getElementById("brand");
      const categoryInput = document.getElementById("category");
      const thumbInput = document.getElementById("thumbnail");

      const title = titleInput.value.trim();
      const description = descInput.value.trim();
      const price = Number(priceInput.value);
      const brand = brandInput.value.trim();
      const category = categoryInput.value.trim();
      const thumbnail = thumbInput.value.trim();

      // Limpo mensagens de erro anteriores
      [errTitle, errDesc, errPrice, errBrand, errCategory, errThumb].forEach(el => {
        if (el) el.innerText = "";
      });

      // Validação
      let ok = true;

      if (!validaTexto(title)) {
        ok = false;
        if (errTitle) errTitle.innerText = "Título inválido (3-50 caracteres).";
      }

      if (!validaTexto(description)) {
        ok = false;
        if (errDesc) errDesc.innerText = "Descrição inválida (3-50 caracteres).";
      }

      if (!validaPreco(price)) {
        ok = false;
        if (errPrice) errPrice.innerText = "Preço inválido (entre 1 e 119).";
      }

      if (!validaTexto(brand)) {
        ok = false;
        if (errBrand) errBrand.innerText = "Marca inválida (3-50 caracteres).";
      }

      if (!validaTexto(category)) {
        ok = false;
        if (errCategory) errCategory.innerText = "Categoria inválida (3-50 caracteres).";
      }

      if (!validaFoto(thumbnail)) {
        ok = false;
        if (errThumb) errThumb.innerText = "URL de imagem inválida.";
      }

      if (!ok) return; // sai se teve erro

      // Se passou, adiciono ao array
      listaProdutos.push({
        title,
        description,
        price,
        brand,
        category,
        thumbnail: thumbnail || "https://via.placeholder.com/80"
      });

      // Atualizo a tela e limpo o formulário
      atualizar();
      formProduct.reset();
    });
  } else {
    console.warn("formProduct não encontrado. Verifique se o id do form é 'formProduct'");
  }

})();
