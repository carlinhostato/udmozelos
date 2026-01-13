const API_URL = 'http://localhost:3000/api/equipamentos';
const userData = JSON.parse(localStorage.getItem('user'));

// 1. CARREGAR EQUIPAMENTOS
async function carregarEquipamentos() {
    try {
        const res = await fetch(API_URL);
        const dados = await res.json();
        const corpoTabela = document.querySelector('#tabela-equipamentos tbody');
        if (!corpoTabela) return;

        corpoTabela.innerHTML = dados.map(item => {
            const temPermissao = userData && (userData.cargo === 'admin' || userData.cargo === 'fundador');
            const botoesAdmin = temPermissao ? `
                <button class="btn-action btn-edit" onclick="prepararEdicao(${item.id}, '${item.nome.replace(/'/g, "\\'")}', ${item.quantidade_estoque}, '${item.categoria}')">✏️</button>
                <button class="btn-action btn-delete" onclick="removerItem(${item.id})">🗑️</button>
            ` : `<span>-</span>`;

            return `
                <tr>
                    <td>${item.nome}</td>
                    <td>${item.quantidade_estoque}</td>
                    <td>${item.categoria}</td>
                    <td>${botoesAdmin}</td>
                </tr>
            `;
        }).join('');
    } catch (err) { console.error("Erro ao listar:", err); }
}

// 2. CRIAR EQUIPAMENTO (ESTA É A PARTE QUE FALTA NO SEU)
const formCriar = document.getElementById('form-equipamento');
if (formCriar) {
    formCriar.addEventListener('submit', async (e) => {
        e.preventDefault();

        // AQUI ESTAVA O ERRO: AJUSTADO PARA OS IDs DO SEU HTML (-eq)
        const dados = {
            nome: document.getElementById('nome-eq').value,
            quantidade_estoque: parseInt(document.getElementById('qtd-eq').value),
            categoria: document.getElementById('cat-eq').value
        };

        try {
            const res = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(dados)
            });

            if (res.ok) {
                alert("✅ Equipamento guardado!");
                formCriar.reset();
                carregarEquipamentos();
            } else {
                alert("❌ Erro ao guardar.");
            }
        } catch (err) { alert("Erro de conexão."); }
    });
}

// 3. REMOVER ITEM
async function removerItem(id) {
    if (!confirm("Deseja eliminar este item?")) return;
    try {
        const res = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE',
            headers: { 'x-user-role': userData ? userData.cargo : '' }
        });
        if (res.ok) carregarEquipamentos();
        else alert("Sem permissão.");
    } catch (err) { console.error(err); }
}

// Funções de Modal (Edição)
function prepararEdicao(id, nome, qtd, cat) {
    document.getElementById('edit-id').value = id;
    document.getElementById('edit-nome').value = nome;
    document.getElementById('edit-qtd').value = qtd;
    document.getElementById('edit-cat').value = cat;
    document.getElementById('modal-edicao').classList.add('active');
}

function fecharModal() {
    document.getElementById('modal-edicao').classList.remove('active');
}

// 4. GUARDAR EDIÇÃO
document.getElementById('form-editar-equipamento').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('edit-id').value;
    const dados = {
        nome: document.getElementById('edit-nome').value,
        quantidade_estoque: parseInt(document.getElementById('edit-qtd').value),
        categoria: document.getElementById('edit-cat').value
    };

    try {
        const res = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json',
                'x-user-role': userData ? userData.cargo : '' 
            },
            body: JSON.stringify(dados)
        });
        if (res.ok) { fecharModal(); carregarEquipamentos(); }
    } catch (err) { console.error(err); }
});

carregarEquipamentos();