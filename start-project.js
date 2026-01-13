const { exec } = require('child_process');
const path = require('path');

// 1. Configurações
const PORT_BACKEND = 3000;
const URL_FRONTEND = 'http://localhost/projeto-clube/frontend/login.html'; // Caminho no XAMPP

console.log('--- Iniciando Sistema de Gestão UD Mozelos ---');

// 2. Comando para iniciar o Backend
const backendProcess = exec('node server.js', { cwd: path.join(__dirname, 'backend') });

backendProcess.stdout.on('data', (data) => {
    console.log(`[Backend]: ${data}`);
    
    // 3. Assim que o backend confirmar que está rodando, abrimos o navegador
    if (data.includes(PORT_BACKEND)) {
        console.log(`[Sistema]: Abrindo o Front-end em ${URL_FRONTEND}`);
        
        // Comando para abrir o browser padrão (Windows)
        exec(`start ${URL_FRONTEND}`);
    }
});

backendProcess.stderr.on('data', (data) => {
    console.error(`[Erro Backend]: ${data}`);
});