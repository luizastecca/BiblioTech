
// Recupera o nome salvo ou define um valor padrão caso não encontre nada (ex: 'Visitante')
const USUARIO_LOGADO = localStorage.getItem('usuarioLogadoNome') || 'Visitante';

// Exemplo de uso posterior:
console.log(`Seja bem-vindo, ${USUARIO_LOGADO}!`);0

function fazerLogin() {
    const usuario = document.getElementById('user').value.trim();
    const senha = document.getElementById('pass').value;
    
    // LOGIN DO ADMINISTRADOR
    if (usuario === 'adm' && senha === '678') {
       localStorage.setItem('clienteLogado', JSON.stringify({ nome: 'Administrador', funcao: 'admin' })); // Adicionado para controle
    window.location.href = "inicioAdm.html";
    return;
    }

    const clientes = JSON.parse(localStorage.getItem('meusClientes')) || [];
    const clienteEncontrado = clientes.find(cliente =>
        cliente.nome.toLowerCase() === usuario.toLowerCase()
    );

    // LOGIN DO CLIENTE
    if (clienteEncontrado && senha === '123') {
        localStorage.setItem('clienteLogado', JSON.stringify(clienteEncontrado));
        // SALVA O NOME DO CLIENTE AQUI:
        localStorage.setItem('usuarioLogadoNome', clienteEncontrado.nome); 
        window.location.href = "inicio.html";
        return;
    }
    
    alert("Usuário não cadastrado ou senha incorreta!");
}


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
    alert(`Livro "${titulo}" selecionado! Vá para a página EMPRÉSTIMO para finaliza-lo.`);
}

// Função chamada ao clicar em "SELECIONAR LIVRO"
function guardarSelecaoLivroLeitor(titulo, autor, capa) {
    // 1. Pega o usuário que está logado no sistema
    const usuarioLogado = JSON.parse(localStorage.getItem('clienteLogado'));

    // Se não houver usuário logado, impede o empréstimo
    if (!usuarioLogado) {
        alert("Erro: Você precisa estar logado para pegar um livro emprestado!");
        window.location.href = "login.html"; // Altere para a sua página de login real
        return;
    }

    // Calcula a data de devolução (Hoje + 7 dias)
    const hoje = new Date();
    const dataDevolucaoObjeto = new Date(hoje);
    dataDevolucaoObjeto.setDate(hoje.getDate() + 7);
    const dataFormatada = dataDevolucaoObjeto.toLocaleDateString('pt-BR');

    // Cria o objeto do novo empréstimo vinculando ao nome do usuário logado
    const novoEmprestimo = {
        clienteNome: usuarioLogado.nome, // Vincula o livro ao usuário atual
        livroTitulo: titulo,
        livroCapa: capa,
        dataDevolucao: dataFormatada
    };

    // Salva no array de empréstimos do LocalStorage
    const emprestimosAtuais = JSON.parse(localStorage.getItem('meusEmprestimos') || '[]');
    emprestimosAtuais.unshift(novoEmprestimo); // Adiciona o mais recente no topo
    localStorage.setItem('meusEmprestimos', JSON.stringify(emprestimosAtuais));

    alert(`Sucesso! O livro "${titulo}" foi adicionado aos seus empréstimos.`);
}
function renderizarEmprestimosDoUsuario() {
    const listaEmprestimosUI = document.querySelector('#lista-emprestimos');
    if (!listaEmprestimosUI) return; // Segurança caso não esteja na página correta

    // Busca os dados cruciais do LocalStorage
    const todosEmprestimos = JSON.parse(localStorage.getItem('meusEmprestimos') || '[]');
    const usuarioLogado = JSON.parse(localStorage.getItem('clienteLogado'));

    if (!usuarioLogado) {
        listaEmprestimosUI.innerHTML = "<p style='color: red;'>Faça login para ver seus empréstimos.</p>";
        return;
    }

    // 2. CONSTANTE FILTRADA: Guarda apenas os livros que batem com o nome do usuário logado
    const meusLivrosEmprestados = todosEmprestimos.filter(
        item => item.clienteNome.toLowerCase() === usuarioLogado.nome.toLowerCase()
    );

    // 3. Se a constante filtrada estiver vazia
    if (meusLivrosEmprestados.length === 0) {
        listaEmprestimosUI.innerHTML = "<p style='color: gray; text-align: center;'>Você não possui nenhum livro emprestado.</p>";
        return;
    }

    // 4. Renderiza apenas a lista filtrada do usuário
    listaEmprestimosUI.innerHTML = meusLivrosEmprestados.map(item => `
        <div class="card-emprestimo" style="border: 2px solid #AEB3E3; padding: 15px; border-radius: 8px; background-color: #ffffff; width: 200px; text-align: center; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
            <img src="${item.livroCapa}" style="width: 100px; height: 140px; object-fit: cover; border-radius: 4px; margin-bottom: 10px;">
            <h4 style="margin: 5px 0; color: #02005C; font-size: 15px;">${item.livroTitulo}</h4>
            <p style="margin: 5px 0; font-size: 12px; color: #0019CF;"><strong>Devolução:</strong> ${item.dataDevolucao}</p>
        </div>
    `).join('');
}

// Garante que a renderização rode ao carregar a página de empréstimos
document.addEventListener("DOMContentLoaded", () => {
    renderizarEmprestimosDoUsuarioLeitor();
});

const selectCliente = document.querySelector('#select-cliente'); 
const divLivroInfo = document.querySelector('#livro-selecionado-info');
const btnEmprestar = document.querySelector('#btn-emprestar');
const listaEmprestimosUI = document.querySelector('#lista-emprestimos');
const btnLimparEmprestimos = document.querySelector('#btn-limpar-emprestimos');

if (divLivroInfo) {
    
    function inicializarPainel() {
        if (selectCliente) {
            const clientes = JSON.parse(localStorage.getItem('meusClientes') || '[]');
            if (clientes.length === 0) {
                selectCliente.innerHTML = '<option value="">Nenhum cliente cadastrado ainda!</option>';
            } else {
                selectCliente.innerHTML = '<option value="">Escolha um Leitor Cadastrado...</option>' + 
                    clientes.map(c => `<option value="${c.nome}">${c.nome} (CPF: ${c.cpf})</option>`).join('');
            }
        }

        // Pega o livro que foi selecionado na página de busca
        const livro = JSON.parse(localStorage.getItem('livroSelecionado'));
        if (!livro) {
            divLivroInfo.innerHTML = "<p style='color:red;'>Nenhum livro selecionado!</p>";
            if (btnEmprestar) btnEmprestar.disabled = true;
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
            if (btnEmprestar) btnEmprestar.disabled = false;
        }

        renderizarEmprestimos();
    }


    function renderizarEmprestimos() {
        if (!listaEmprestimosUI) return;

        const todosEmprestimos = JSON.parse(localStorage.getItem('meusEmprestimos') || '[]');
        const usuarioLogado = JSON.parse(localStorage.getItem('clienteLogado'));

        if (!usuarioLogado) {
            listaEmprestimosUI.innerHTML = "<p style='color: red;'>Faça login para visualizar seus empréstimos.</p>";
            return;
        }

        // Se for admin mostra TODOS os empréstimos. Se for cliente, filtra apenas os dele.
        const emprestimosExibidos = usuarioLogado.funcao === 'admin'
            ? todosEmprestimos
            : todosEmprestimos.filter(item => item.clienteNome.toLowerCase() === usuarioLogado.nome.toLowerCase());

        if (emprestimosExibidos.length === 0) {
            listaEmprestimosUI.innerHTML = "<p style='color: gray;'>Nenhum empréstimo ativo registrado.</p>";
            return;
        }

        listaEmprestimosUI.innerHTML = emprestimosExibidos.map(item => `
            <div class="card-emprestimo" style="border: 2px solid #AEB3E3; padding: 15px; border-radius: 8px; background-color: #ffffff; width: 200px; text-align: center; box-shadow: 0 4px 6px rgba(0,0,0,0.05); display: flex; flex-direction: column; align-items: center;">
                <img src="${item.livroCapa}" style="width: 100px; height: 140px; object-fit: cover; border-radius: 4px; margin-bottom: 10px;">
                <h4 style="margin: 5px 0; color: #02005C; font-size: 15px;">${item.livroTitulo}</h4>
                <p style="margin: 5px 0; font-size: 13px; color: gray;"><strong>Leitor:</strong> ${item.clienteNome}</p>
                <p style="margin: 5px 0; font-size: 12px; color: #0019CF;"><strong>Devolução:</strong> ${item.dataDevolucao}</p>
            </div>
        `).join('');
    }

    if (btnEmprestar) {
        btnEmprestar.addEventListener('click', () => {
            const livro = JSON.parse(localStorage.getItem('livroSelecionado'));
            const usuarioLogado = JSON.parse(localStorage.getItem('clienteLogado'));

            if (!usuarioLogado) {
                alert("Você precisa estar logado para realizar um empréstimo!");
                return;
            }

            if (!livro) {
                alert("Por favor, selecione um livro primeiro!");
                return;
            }

            // Define quem é o dono do empréstimo (pega do select se o adm escolheu, se não pega o usuário logado)
            let donoDoEmprestimo = usuarioLogado.nome;
            if (usuarioLogado.funcao === 'admin' && selectCliente && selectCliente.value !== "") {
                donoDoEmprestimo = selectCliente.value;
            }

            // Calcula a data de devolução (+ 7 dias)
            const hoje = new Date();
            const dataDevolucaoObjeto = new Date(hoje);
            dataDevolucaoObjeto.setDate(hoje.getDate() + 7);
            const dataFormatada = dataDevolucaoObjeto.toLocaleDateString('pt-BR');

            // Cria o objeto do empréstimo
            const novoEmprestimo = {
                clienteNome: donoDoEmprestimo, 
                livroTitulo: livro.titulo,
                livroCapa: livro.capa,
                dataDevolucao: dataFormatada
            };

            // Salva no localStorage
            const emprestimosAtuais = JSON.parse(localStorage.getItem('meusEmprestimos') || '[]');
            emprestimosAtuais.unshift(novoEmprestimo);
            localStorage.setItem('meusEmprestimos', JSON.stringify(emprestimosAtuais));
            
            // Limpa o livro selecionado
            localStorage.removeItem('livroSelecionado');
            
            alert("Empréstimo registrado com sucesso!");
            inicializarPainel();
        });
    }

    if (btnLimparEmprestimos) {
        btnLimparEmprestimos.addEventListener('click', () => {
            if(confirm("Deseja apagar todos os empréstimos ativos?")) {
                localStorage.removeItem('meusEmprestimos');
                inicializarPainel();
            }
        });
    }

    inicializarPainel();
}


// // Painel de Empréstimos ANTIGO -
// const selectCliente = document.querySelector('#select-cliente');
// const divLivroInfo = document.querySelector('#livro-selecionado-info');
// const btnEmprestar = document.querySelector('#btn-emprestar');
// const listaEmprestimosUI = document.querySelector('#lista-emprestimos');
// const btnLimparEmprestimos = document.querySelector('#btn-limpar-emprestimos');

// //
// if (selectCliente) {
//     //Carrega os dados iniciais na tela
//     function inicializarPainel() {
//         // Pega os clientes cadastrados
//         const clientes = JSON.parse(localStorage.getItem('meusClientes') || '[]');
//         if (clientes.length === 0) {
//             selectCliente.innerHTML = '<option value="">Nenhum cliente cadastrado ainda!</option>';
//         } else {
//             selectCliente.innerHTML = '<option value="">Escolha um Leitor Cadastrado...</option>' + 
//                 clientes.map(c => `<option value="${c.nome}">${c.nome} (CPF: ${c.cpf})</option>`).join('');
//         }

//         // Pega o livro que foi selecionado na página de busca
//         const livro = JSON.parse(localStorage.getItem('livroSelecionado'));
//         if (!livro) {
//             divLivroInfo.innerHTML = "<p style='color:red;'>Nenhum livro selecionado! Vá na página 'BUSCAR LIVROS' primeiro.</p>";
//             btnEmprestar.disabled = true;
//         } else {
//             divLivroInfo.innerHTML = `
//                 <div style="display: flex; align-items: center; gap: 15px; background: #f0f0f0; padding: 10px; border-radius: 5px;">
//                     <img src="${livro.capa}" style="width: 50px; height: 70px; object-fit: cover; border-radius: 4px;">
//                     <div>
//                         <strong>${livro.titulo}</strong><br>
//                         <small style="color:gray;">Autor: ${livro.autor}</small>
//                     </div>
//                 </div>
//             `;
//             btnEmprestar.disabled = false;
//         }

//         // Pega a lista de empréstimos que já existem
//         renderizarEmprestimos();
//     }

//     // Pega esses empréstimos -> cards
//    // Pega esses empréstimos -> cards (Filtrados por Usuário)
//     function renderizarEmprestimos() {
//         // 1. Busca todos os empréstimos do LocalStorage
//         const todosEmprestimos = JSON.parse(localStorage.getItem('meusEmprestimos') || '[]');
        
//         // 2. SALVA O USUÁRIO LOGADO EM UMA CONSTANTE
//         const usuarioLogado = JSON.parse(localStorage.getItem('clienteLogado'));

//         // Se não houver ninguém logado, por segurança não mostra nada ou mostra vazio
//         if (!usuarioLogado) {
//             listaEmprestimosUI.innerHTML = "<p style='color: gray;'>Nenhum usuário logado detectado.</p>";
//             return;
//         }

//         // 3. Filtra a lista: Se for Administrador, mostra tudo. Se for cliente, filtra pelo nome.
//         const emprestimosFiltrados = usuarioLogado.funcao === 'admin' 
//             ? todosEmprestimos 
//             : todosEmprestimos.filter(item => item.clienteNome.toLowerCase() === usuarioLogado.nome.toLowerCase());

//         // 4. Se após o filtro a lista estiver vazia
//         if (emprestimosFiltrados.length === 0) {
//             listaEmprestimosUI.innerHTML = "<p style='color: gray;'>Você não possui nenhum empréstimo ativo no momento.</p>";
//             return;
//         }

//         // 5. Renderiza apenas os livros filtrados do usuário constante
//         listaEmprestimosUI.innerHTML = emprestimosFiltrados.map(item => `
//             <div class="card-emprestimo" style="border: 2px solid #AEB3E3; padding: 15px; border-radius: 8px; background-color: #ffffff; width: 250px; text-align: center; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
//                 <img src="${item.livroCapa}" style="width: 100px; height: 140px; object-fit: cover; border-radius: 4px; margin-bottom: 10px;">
//                 <h4 style="margin: 5px 0; color: #02005C;">${item.livroTitulo}</h4>
//                 <p style="margin: 5px 0; font-size: 14px;"><strong>Leitor:</strong> ${item.clienteNome}</p>
//                 <p style="margin: 5px 0; font-size: 12px; color: #0019CF;"><strong>Devolução:</strong> ${item.dataDevolucao}</p>
//             </div>
//         `).join('');
//     }

//     // 
//     btnEmprestar.addEventListener('click', () => {
//         const clienteSelecionado = selectCliente.value;
//         const livro = JSON.parse(localStorage.getItem('livroSelecionado'));

//         if (!clienteSelecionado || !livro) {
//             alert("Por favor, selecione um leitor cadastrado!");
//             return;
//         }

//         // Para calcular a data de devolução + 7 dias
//         const hoje = new Date();
//         const dataDevolucaoObjeto = new Date(hoje);
//         dataDevolucaoObjeto.setDate(hoje.getDate() + 7);
//         const dataFormatada = dataDevolucaoObjeto.toLocaleDateString('pt-BR');

//         // 
//         const novoEmprestimo = {
//             clienteNome: clienteSelecionado,
//             livroTitulo: livro.titulo,
//             livroCapa: livro.capa,
//             dataDevolucao: dataFormatada
//         };

//         // Salva no localStorage
//         const emprestimosAtuais = JSON.parse(localStorage.getItem('meusEmprestimos') || '[]');
//         emprestimosAtuais.unshift(novoEmprestimo); // Adiciona no topo da lista
//         localStorage.setItem('meusEmprestimos', JSON.stringify(emprestimosAtuais));
//         localStorage.removeItem('livroSelecionado');
//         alert("Empréstimo registrado com sucesso!");
//         // Recarrega a tela para atualizar os dados
//         inicializarPainel();
//     });

//     // Limpa o histórico de empréstimos
//     btnLimparEmprestimos.addEventListener('click', () => {
//         if(confirm("Deseja apagar todos os empréstimos ativos?")) {
//             localStorage.removeItem('meusEmprestimos');
//             inicializarPainel();
//         }
//     });

//     // Executa as configurações assim que abre a página
//     inicializarPainel();
// }
