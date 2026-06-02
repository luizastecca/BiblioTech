// Cadastro de Clientes
function salvarCliente() {
    const cliente = {
        nome: document.getElementById('nome').value,
        cpf: document.getElementById('cpf').value,
        email: document.getElementById('email').value
    }

    console.log(cliente);
    if (!cliente.nome || !cliente.cpf || !cliente.email) {
        alert("Por favor, preencha todos os campos!");
        return;
    }

    const listaClientes = JSON.parse(localStorage.getItem('meusClientes')) || [];
    listaClientes.push(cliente);
    localStorage.setItem('meusClientes', JSON.stringify(listaClientes));
    alert("Leitor cadastrado com sucesso!");
    document.getElementById('nome').value = "";
    document.getElementById('cpf').value = "";
    document.getElementById('email').value = "";

    renderizarClientes();
}

function renderizarClientes() {
    const listaClientes = JSON.parse(localStorage.getItem('meusClientes')) || [];
    const container = document.getElementById('container-clientes');
    if (!container) return;
    container.innerHTML = "";
    if (listaClientes.length === 0) {
        container.innerHTML = "<p style='color: gray; text-align: center;'>Nenhum leitor registrado ainda.</p>";
        return;
    }
    listaClientes.forEach((cliente) => {
        const card = `
            <div class="card-cliente" style="border: 2px solid #AEB3E3; margin: 10px 0; padding: 15px; border-radius: 8px; background-color: #ffffff;">
                <p><strong>Nome:</strong> ${cliente.nome}</p>
                <p><strong>CPF:</strong> ${cliente.cpf}</p>
                <p><strong>E-mail:</strong> ${cliente.email}</p>
            </div>
        `;
        container.innerHTML += card;
    });
}

document.addEventListener("DOMContentLoaded", () => {
    renderizarClientes();
});

// Busca de Livros:
const inputLivro = document.querySelector('#nome-livro');
const btnBuscar = document.querySelector('#btn-buscar');
const listaLivrosUI = document.querySelector('#lista-livros');
const statusLivroTxt = document.querySelector('#status');

if (inputLivro) {
    async function buscarDadosLivro(termo) {
        try {
            const resposta = await fetch(`https://openlibrary.org/search.json?title=${encodeURIComponent(termo)}`);
            if (!resposta.ok) return null;
            const dados = await resposta.json();
            return dados.docs.slice(0, 3);
        } catch (erro) {
            console.error("Erro na requisição da API de livros", erro);
            return null;
        }
    }

    btnBuscar.addEventListener('click', async () => {
        const termo = inputLivro.value.trim();

        if (termo === "") {
            alert("Digite o título de um livro!");
            return;
        }

        statusLivroTxt.innerText = "Consultando acervo da Open Library...";
        btnBuscar.disabled = true;
        listaLivrosUI.innerHTML = "";

        const livrosEncontrados = await buscarDadosLivro(termo);

        if (livrosEncontrados && livrosEncontrados.length > 0) {
            statusLivroTxt.innerText = ""; 

           
            listaLivrosUI.innerHTML = livrosEncontrados.map(livro => {
                const titulo = livro.title;
                const autor = livro.author_name ? livro.author_name[0] : "Autor Desconhecido";
                
                const fotoUrl = livro.cover_i 
                    ? `https://covers.openlibrary.org/b/id/${livro.cover_i}-M.jpg` 
                    : `https://via.placeholder.com/120x180?text=Sem+Capa`;

                return `
                <div class="card-livro" style="border: 2px solid #AEB3E3; padding: 15px; border-radius: 8px; background-color: #ffffff; width: 200px; text-align: center; display: flex; flex-direction: column; justify-content: space-between;">
                    <div>
                        <img src="${fotoUrl}" style="width: 110px; height: 160px; object-fit: cover; border-radius: 4px; margin-bottom: 10px;">
                        <h4 style="margin: 5px 0; color: #02005C; font-size: 15px;">${titulo}</h4>
                        <p style="margin: 5px 0; color: gray; font-size: 13px;"><strong>Autor:</strong> ${autor}</p>
                    </div>
                    <button onclick="guardarSelecaoLivro('${titulo.replace(/'/g, "\\'")}', '${autor.replace(/'/g, "\\'")}', '${fotoUrl}')" style="margin-top: 10px; background-color: #2e38a4; font-size: 11px; padding: 6px;">
                        SELECIONAR LIVRO
                    </button>
                </div>
                `;
            }).join('');

        } else {
            statusLivroTxt.innerHTML = "Nenhum livro encontrado com esse título!";
        }

        btnBuscar.disabled = false;
    });
}

// Para ajudar para a próxima página
function guardarSelecaoLivro(titulo, autor, capa) {
    const livroSelecionado = { titulo, autor, capa };
    localStorage.setItem('livroSelecionado', JSON.stringify(livroSelecionado));
    alert(`Livro "${titulo}" selecionado! Vá para a página PAINEL para finalizar o empréstimo.`);
}


// Painel de Empréstimos:
const selectCliente = document.querySelector('#select-cliente');
const divLivroInfo = document.querySelector('#livro-selecionado-info');
const btnEmprestar = document.querySelector('#btn-emprestar');
const listaEmprestimosUI = document.querySelector('#lista-emprestimos');
const btnLimparEmprestimos = document.querySelector('#btn-limpar-emprestimos');

//
if (selectCliente) {
    //Carrega os dados iniciais na tela
    function inicializarPainel() {
        // Pega os clientes cadastrados
        const clientes = JSON.parse(localStorage.getItem('meusClientes') || '[]');
        if (clientes.length === 0) {
            selectCliente.innerHTML = '<option value="">Nenhum cliente cadastrado ainda!</option>';
        } else {
            selectCliente.innerHTML = '<option value="">Escolha um Leitor Cadastrado...</option>' + 
                clientes.map(c => `<option value="${c.nome}">${c.nome} (CPF: ${c.cpf})</option>`).join('');
        }

        // Pega o livro que foi selecionado na página de busca
        const livro = JSON.parse(localStorage.getItem('livroSelecionado'));
        if (!livro) {
            divLivroInfo.innerHTML = "<p style='color:red;'>Nenhum livro selecionado! Vá na página 'BUSCAR LIVROS' primeiro.</p>";
            btnEmprestar.disabled = true;
        } else {
            divLivroInfo.innerHTML = `
                <div style="display: flex; align-items: center; gap: 15px; background: #f0f0f0; padding: 10px; border-radius: 5px;">
                    <img src="${livro.capa}" style="width: 50px; height: 70px; object-fit: cover; border-radius: 4px;">
                    <div>
                        <strong>${livro.titulo}</strong><br>
                        <small style="color:gray;">Autor: ${livro.autor}</small>
                    </div>
                </div>
            `;
            btnEmprestar.disabled = false;
        }

        // Pega a lista de empréstimos que já existem
        renderizarEmprestimos();
    }

    // Pega esses empréstimos -> cards
    function renderizarEmprestimos() {
        const emprestimos = JSON.parse(localStorage.getItem('meusEmprestimos') || '[]');
        if (emprestimos.length === 0) {
            listaEmprestimosUI.innerHTML = "<p style='color: gray;'>Nenhum empréstimo ativo no momento.</p>";
            return;
        }
        listaEmprestimosUI.innerHTML = emprestimos.map(item => `
            <div class="card-emprestimo" style="border: 2px solid #AEB3E3; padding: 15px; border-radius: 8px; background-color: #ffffff; width: 250px; text-align: center; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
                <img src="${item.livroCapa}" style="width: 100px; height: 140px; object-fit: cover; border-radius: 4px; margin-bottom: 10px;">
                <h4 style="margin: 5px 0; color: #02005C;">${item.livroTitulo}</h4>
                <p style="margin: 5px 0; font-size: 14px;"><strong>Leitor:</strong> ${item.clienteNome}</p>
                <p style="margin: 5px 0; font-size: 12px; color: #0019CF;"><strong>Devolução:</strong> ${item.dataDevolucao}</p>
            </div>
        `).join('');
    }

    // 
    btnEmprestar.addEventListener('click', () => {
        const clienteSelecionado = selectCliente.value;
        const livro = JSON.parse(localStorage.getItem('livroSelecionado'));

        if (!clienteSelecionado || !livro) {
            alert("Por favor, selecione um leitor cadastrado!");
            return;
        }

        // Para calcular a data de devolução + 7 dias
        const hoje = new Date();
        const dataDevolucaoObjeto = new Date(hoje);
        dataDevolucaoObjeto.setDate(hoje.getDate() + 7);
        const dataFormatada = dataDevolucaoObjeto.toLocaleDateString('pt-BR');

        // 
        const novoEmprestimo = {
            clienteNome: clienteSelecionado,
            livroTitulo: livro.titulo,
            livroCapa: livro.capa,
            dataDevolucao: dataFormatada
        };

        // Salva no localStorage
        const emprestimosAtuais = JSON.parse(localStorage.getItem('meusEmprestimos') || '[]');
        emprestimosAtuais.unshift(novoEmprestimo); // Adiciona no topo da lista
        localStorage.setItem('meusEmprestimos', JSON.stringify(emprestimosAtuais));
        localStorage.removeItem('livroSelecionado');
        alert("Empréstimo registrado com sucesso!");
        // Recarrega a tela para atualizar os dados
        inicializarPainel();
    });

    // Limpa o histórico de empréstimos
    btnLimparEmprestimos.addEventListener('click', () => {
        if(confirm("Deseja apagar todos os empréstimos ativos?")) {
            localStorage.removeItem('meusEmprestimos');
            inicializarPainel();
        }
    });

    // Executa as configurações assim que abre a página
    inicializarPainel();
}