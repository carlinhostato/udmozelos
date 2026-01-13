/**
 * Faz a gestão dos indicadores estatísticos e renderiza o gráfico de atividade
 */
async function carregarDashboard() {
    try {
        /**
         * Consome o endpoint de estatísticas consolidadas do servidor
         */
        const res = await fetch('http://localhost:3000/api/stats');
        const data = await res.json();

        /**
         * Atualização dos contadores rápidos (KPIs) no topo da página
         */
        document.getElementById('count-socios').innerText = data.socios;
        document.getElementById('count-stock').innerText = data.stock;
        document.getElementById('count-reservas').innerText = data.ativos;

        /**
         * Alimenta a lista de atividade recente com os nomes dos últimos sócios
         */
        const lista = document.getElementById('lista-recente');
        lista.innerHTML = data.recentes.map(s => `<li>👤 ${s.nome}</li>`).join('');

        /**
         * Configuração e renderização do gráfico de barras usando Chart.js
         */
        const ctx = document.getElementById('myChart').getContext('2d');
        new Chart(ctx, {
            type: 'bar',
            data: {
                // Mapeia os nomes dos equipamentos para o eixo X
                labels: data.grafico.map(g => g.nome),
                datasets: [{
                    label: 'Número de Requisições',
                    // Mapeia os totais de requisições para o eixo Y
                    data: data.grafico.map(g => g.total),
                    backgroundColor: '#c5a040', // Identidade visual (Dourado)
                    borderColor: '#222',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                scales: { 
                    y: { beginAtZero: true } // Garante que o gráfico comece no zero
                }
            }
        });
    } catch (err) {
        console.error("Falha ao processar as métricas do dashboard:", err);
    }
}

// Inicializa a carga de estatísticas ao abrir o painel
carregarDashboard();