/**
 * Inicializa os indicadores e tabelas informativas do painel principal
 */
async function carregarDashboard() {
    try {
        /**
         * Requisição para obter o volume total de sócios cadastrados
         */
        const resSocios = await fetch('http://localhost:3000/api/socios');
        const socios = await resSocios.json();
        
        // Atualiza o contador de destaque no topo da página
        document.getElementById('total-socios').innerText = socios.length + "+";

        /**
         * Renderiza uma prévia dos dados na tabela do Dashboard
         * Nota: Atualmente mapeando a lista de sócios para preencher a estrutura
         */
        const tabela = document.querySelector('#tabela-equipamentos tbody');
        
        if (tabela) {
            tabela.innerHTML = socios.map(s => `
                <tr>
                    <td>${s.id}</td>
                    <td>${s.nome}</td>
                    <td>${s.telefone || 'N/A'}</td>
                    <td>Sócio</td>
                </tr>
            `).join('');
        }
        
    } catch (error) {
        console.error("Erro ao carregar os dados do Dashboard:", error);
    }
}

// Aciona a construção do Dashboard assim que o script é carregado
carregarDashboard();