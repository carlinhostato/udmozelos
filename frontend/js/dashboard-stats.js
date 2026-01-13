// js/dashboard-stats.js

async function carregarStatsDashboard() {
    try {
        const res = await fetch('http://localhost:3000/api/stats');
        if (!res.ok) throw new Error("Erro ao ligar ao servidor");
        
        const data = await res.json();
        
        // Atualiza os números no HTML
        document.getElementById('stat-socios').innerText = data.socios || 0;
        document.getElementById('stat-stock').innerText = data.stock || 0;
        document.getElementById('stat-reservas').innerText = data.ativos || 0;
        
    } catch (err) {
        console.error("Erro ao carregar estatísticas:", err);
    }
}

// Inicializa ao carregar a página
document.addEventListener('DOMContentLoaded', carregarStatsDashboard);

