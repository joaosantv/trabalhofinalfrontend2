// Lista onde vou guardar todos os usuários (API + os que eu adicionar)
let listaUsuarios = [];

// Pegando os elementos direto do DOM
const formUser = document.getElementById("formUser");
const usersList = document.getElementById("usersList");

// Pegando os spans de erro
const errFirstName = document.getElementById("errFirstName");
const errLastName = document.getElementById("errLastName");
const errEmail = document.getElementById("errEmail");
const errAge = document.getElementById("errAge");
const errPhoto = document.getElementById("errPhoto");

// Validações
function validaTexto(t) {
    return t && t.trim().length >= 3 && t.trim().length <= 50;
}

function validaEmail(email) {
    const regex = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return regex.test(email);
}

function validaIdade(n) {
    return n > 0 && n < 120;
}

function validaFoto(url) {
    if (!url) return true; // opcional
    try {
        new URL(url);
        return true;
    } catch {
        return false;
    }
}

// Renderizando o cartão do usuário
function renderUser(user, index) {
    const div = document.createElement("div");
    div.classList.add("card");

    div.innerHTML = `
        <img src="${user.photo}">
        <div>
            <p><strong>${user.firstName} ${user.lastName}</strong></p>
            <p>${user.email}</p>
            <p>Idade: ${user.age}</p>
        </div>
        <button class="btn-remove" onclick="removeUser(${index})">Remover</button>
    `;

    usersList.appendChild(div);
}

// Atualiza a lista completa
function atualizarLista() {
    usersList.innerHTML = "";
    listaUsuarios.forEach((usuario, i) => renderUser(usuario, i));
}

// Remover usuário
function removeUser(index) {
    listaUsuarios.splice(index, 1);
    atualizarLista();
}

// Carregar usuários da API
async function carregarAPI() {
    try {
        const req = await fetch("https://dummyjson.com/users");
        const data = await req.json();

        listaUsuarios = data.users.map(u => ({
            firstName: u.firstName,
            lastName: u.lastName,
            email: u.email,
            age: u.age,
            photo: u.image
        }));

        atualizarLista();

    } catch (err) {
        console.error("Erro ao carregar API:", err);
    }
}

carregarAPI();

// Evento do formulário
formUser.addEventListener("submit", (e) => {
    e.preventDefault();

    // Pegando valores dos inputs
    const firstName = document.getElementById("firstName").value.trim();
    const lastName = document.getElementById("lastName").value.trim();
    const email = document.getElementById("email").value.trim();
    const age = Number(document.getElementById("age").value);
    const photo = document.getElementById("photo").value.trim();

    // Limpando erros
    errFirstName.innerText = "";
    errLastName.innerText = "";
    errEmail.innerText = "";
    errAge.innerText = "";
    errPhoto.innerText = "";

    let ok = true;

    // Validações
    if (!validaTexto(firstName)) {
        errFirstName.innerText = "Nome inválido (3 a 50 caracteres).";
        ok = false;
    }

    if (!validaTexto(lastName)) {
        errLastName.innerText = "Sobrenome inválido.";
        ok = false;
    }

    if (!validaEmail(email)) {
        errEmail.innerText = "Email inválido.";
        ok = false;
    }

    if (!validaIdade(age)) {
        errAge.innerText = "Idade deve ser entre 1 e 119.";
        ok = false;
    }

    if (!validaFoto(photo)) {
        errPhoto.innerText = "URL de foto inválida.";
        ok = false;
    }

    if (!ok) return;

    // adicionando coisas
    listaUsuarios.push({
        firstName,
        lastName,
        email,
        age,
        photo: photo || "https://via.placeholder.com/80"
    });

    atualizarLista();
    formUser.reset();
});
