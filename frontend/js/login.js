document.getElementById('form-login').addEventListener('submit', async (e) => {
    e.preventDefault();
    const dados = {
        email: document.getElementById('login-email').value,
        password: document.getElementById('login-pass').value
    };

    try {
        const res = await fetch('http://localhost:3000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dados)
        });
        const data = await res.json();

        if(res.ok) {
            localStorage.setItem('user', JSON.stringify(data.user));
            window.location.href = 'index.html';
        } else {
            alert(data.error);
        }
    } catch (err) {
        alert("Erro ao conectar ao servidor.");
    }
});