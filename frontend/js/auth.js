// js/auth.js

/**
 * 1. Proteção de Rota: Executa automaticamente ao carregar qualquer página
 * Se não houver utilizador logado, expulsa para o login.
 */
(function verificarAcesso() {
    const userData = localStorage.getItem('user');
    const path = window.location.pathname;

    // Se não estiver logado e NÃO estiver nas páginas de login/registo, redireciona
    if (!userData && !path.includes('login.html') && !path.includes('registo.html')) {
        window.location.href = 'login.html';
    }
})();

/**
 * 2. Inicialização da Interface
 */
document.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) return;

    // Exibe o nome do utilizador se houver um elemento com id "nome-utilizador"
    const elementoNome = document.getElementById('nome-utilizador');
    if (elementoNome) {
        elementoNome.innerText = `${user.nome} (${user.cargo})`;
    }

    // Aplica restrições de Admin
    aplicarRestricoes(user);
});

/**
 * 3. Esconder elementos que apenas o Admin pode ver
 */
function aplicarRestricoes(user) {
    if (user.cargo !== 'admin') {
        // Seleciona todos os elementos com a classe 'admin-only' e esconde-os
        const elementosAdmin = document.querySelectorAll('.admin-only');
        elementosAdmin.forEach(el => el.style.display = 'none');
    }
}

/**
 * 4. Função de Logout
 */
function logout() {
    if (confirm("Desejas mesmo sair do sistema?")) {
        localStorage.removeItem('user');
        window.location.href = 'login.html';
    }
}

/**
 * 5. Editar Perfil (Lógica para o teu Modal)
 */
async function atualizarPerfil(novoNome, novaPass) {
    const user = JSON.parse(localStorage.getItem('user'));
    
    // O corpo do pedido deve bater com o que definimos no server.js
    const dados = { nome: novoNome };
    if (novaPass) dados.password = novaPass;

    try {
        const res = await fetch(`http://localhost:3000/api/utilizadores/perfil/${user.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dados)
        });

        if (res.ok) {
            // Atualiza o nome no localStorage também para refletir no Dashboard
            user.nome = novoNome;
            localStorage.setItem('user', JSON.stringify(user));
            alert("✅ Perfil atualizado com sucesso!");
            location.reload(); // Recarrega para mostrar o novo nome
        } else {
            alert("❌ Erro ao atualizar perfil.");
        }
    } catch (err) {
        console.error("Erro:", err);
    }
}

// Funções para abrir/fechar o modal
function abrirModalPerfil() {
    const user = JSON.parse(localStorage.getItem('user'));
    document.getElementById('perfil-nome').value = user.nome;
    document.getElementById('modal-perfil').classList.add('active');
}

function fecharModalPerfil() {
    document.getElementById('modal-perfil').classList.remove('active');
}

// Submeter as alterações
document.getElementById('form-perfil').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const novoNome = document.getElementById('perfil-nome').value;
    const novaPass = document.getElementById('perfil-pass').value;

    // Chama a função que já temos no auth.js
    await atualizarPerfil(novoNome, novaPass);
    fecharModalPerfil();
});

/**
 * Verifica se o utilizador acabou de ser promovido a Admin via Link de Email
 */
function verificarRetornoAdmin() {
    const urlParams = new URLSearchParams(window.location.search);
    
    if (urlParams.get('admin_ativado') === 'true') {
        // 1. Vai buscar o objeto do utilizador guardado no login
        let user = JSON.parse(localStorage.getItem('user'));

        if (user) {
            // 2. Atualiza o cargo localmente
            user.cargo = 'admin';
            localStorage.setItem('user', JSON.stringify(user));

            // 3. Mostra uma mensagem de sucesso bonita
            alert("🚀 Parabéns! A tua conta foi elevada para Administrador com sucesso.");
            
            // 4. Limpa o URL para não repetir o alerta se fizer F5
            window.history.replaceState({}, document.title, window.location.pathname);

            // 5. Recarrega a página para libertar os botões de Admin
            window.location.reload();
        }
    }
}

// Executa a função assim que a página carrega
document.addEventListener('DOMContentLoaded', verificarRetornoAdmin);

// 1. Verifica o cargo assim que a página carrega
document.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(localStorage.getItem('user'));
    
    // Se fores o fundador, mostramos o painel secreto
    if (user && user.cargo === 'fundador') {
        const painel = document.getElementById('area-fundador');
        if (painel) painel.style.display = 'block';
    }
});

// 2. Função para disparar o email de convite
async function enviarConviteAdmin() {
    const emailInput = document.getElementById('email-promover');
    const email = emailInput.value;
    const user = JSON.parse(localStorage.getItem('user'));

    if (!email) return alert("Por favor, insere um email válido.");

    try {
        const res = await fetch('http://localhost:3000/api/auth/fundador/promover', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'x-user-role': user.cargo 
            },
            body: JSON.stringify({ email_destino: email })
        });

        const data = await res.json();

        if (res.ok) {
            alert("✅ Sucesso: " + data.message);
            emailInput.value = ""; // Limpa o campo
        } else {
            alert("❌ Erro: " + data.error);
        }
    } catch (err) {
        alert("Erro ao ligar ao servidor. Verifica se o Node.js está a correr.");
    }
}