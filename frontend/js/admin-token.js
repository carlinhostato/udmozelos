/**
 * admin-token.js
 * Fluxo de solicitação de privilégios via link de email
 */

document.getElementById('form-link-admin').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Captura o email do formulário
    const email = document.getElementById('email-solicitacao').value;
    const btnSubmit = e.target.querySelector('button');

    // Feedback visual de carregamento
    btnSubmit.innerText = "A enviar link...";
    btnSubmit.disabled = true;

    try {
        const res = await fetch('http://localhost:3000/api/auth/solicitar-admin', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json' 
            },
            body: JSON.stringify({ email })
        });

        const data = await res.json();

        if (res.ok) {
            // Sucesso: Informa o utilizador para ir ao email
            alert("✅ Link de confirmação enviado! Por favor, verifica a tua caixa de correio (e a pasta SPAM).");
            
            // Opcional: Redirecionar para o dashboard enquanto espera
            window.location.href = 'index.html';
        } else {
            // Erro vindo do servidor (ex: email não encontrado)
            alert("❌ Erro: " + (data.error || "Não foi possível processar o pedido."));
            btnSubmit.innerText = "Enviar Link de Confirmação";
            btnSubmit.disabled = false;
        }
    } catch (err) {
        // Erro de ligação (servidor desligado)
        console.error("Erro no fetch:", err);
        alert("Erro crítico: Não foi possível ligar ao servidor.");
        btnSubmit.innerText = "Enviar Link de Confirmação";
        btnSubmit.disabled = false;
    }
});

/**
 * DICA: Como o link no email abre uma rota GET no servidor, 
 * o servidor fará o redirect automático. Não precisas de código
 * extra aqui para a parte da confirmação.
 */