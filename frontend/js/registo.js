document.getElementById('form-registo').addEventListener('submit', async (e) => {
    e.preventDefault();
    const dados = {
        nome: document.getElementById('reg-nome').value,
        email: document.getElementById('reg-email').value,
        password: document.getElementById('reg-pass').value,
        cargo: document.getElementById('reg-cargo').value
    };

    try {
        const res = await fetch('http://localhost:3000/api/auth/registo', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dados)
        });
        const data = await res.json();
        alert(data.message || data.error);
        if(res.ok) window.location.href = 'login.html';
    } catch (err) {
        alert("Erro ao conectar ao servidor.");
    }
});