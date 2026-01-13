const API_BASE = 'http://localhost:3000/api';

/**
 * Orquestra o carregamento sequencial de todos os recursos
 */
async function carregarDados() {
    console.log("A atualizar dados das reservas...");
    await carregarSocios();
    await carregarEquipamentos(); 
    await listarReservas();       
}

/**
 * Popula o select de sócios
 */
async function carregarSocios() {
    try {
        const res = await fetch(`${API_BASE}/socios`);
        if (!res.ok) throw new Error("Falha ao carregar sócios");
        const socios = await res.json();
        const s = document.getElementById('select-socio');
        if(s) {
            s.innerHTML = '<option value="">Selecionar Sócio</option>' + 
                socios.map(soc => `<option value="${soc.id}">${soc.nome}</option>`).join('');
        }
    } catch (err) { console.error("Erro ao carregar sócios:", err); }
}

/**
 * Popula o select de equipamentos
 */
async function carregarEquipamentos() {
    try {
        const res = await fetch(`${API_BASE}/equipamentos`);
        if (!res.ok) throw new Error("Falha ao carregar equipamentos");
        const itens = await res.json();
        const s = document.getElementById('select-equipamento');
        if(s) {
            s.innerHTML = '<option value="">Selecionar Equipamento</option>' + 
                itens.map(e => `<option value="${e.id}">${e.nome} (Stock: ${e.quantidade_estoque})</option>`).join('');
        }
    } catch (err) { console.error("Erro ao carregar equipamentos:", err); }
}

/**
 * Renderiza a tabela de reservas
 */
async function listarReservas() {
    try {
        const res = await fetch(`${API_BASE}/reservas`);
        const reservas = await res.json();
        const tbody = document.querySelector('#tabela-reservas tbody');
        if (!tbody) return;

        if (reservas.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">Nenhuma reserva encontrada.</td></tr>';
            return;
        }

        tbody.innerHTML = reservas.map(r => {
            const textoStatus = r.status || 'Ativo';
            const classeStatus = textoStatus.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, '-');
            const dataFmt = new Date(r.data_reserva).toLocaleDateString('pt-PT');
            const nomeSocio = r.nome_socio ? r.nome_socio.replace(/'/g, "\\'") : 'N/A';
            const nomeEquip = r.nome_equipamento ? r.nome_equipamento.replace(/'/g, "\\'") : 'N/A';

            return `
                <tr data-reserva-id="${r.id}">
                    <td>${nomeSocio}</td>
                    <td>${nomeEquip}</td>
                    <td><strong>${r.quantidade || 1}</strong></td>
                    <td>${dataFmt}</td>
                    <td class="status-cell"><span class="status-badge ${classeStatus}">${textoStatus}</span></td>
                    <td>
                        <button class="btn-edit" onclick="prepararEdicao(${r.id}, '${nomeSocio}', '${nomeEquip}', '${textoStatus}')">✏️</button>
                        <button class="btn-delete" onclick="eliminarReserva(${r.id})">🗑️</button>
                    </td>
                </tr>`;
        }).join('');
    } catch (err) { console.error("Erro ao listar reservas:", err); }
}

/**
 * CRIAR RESERVA (POST) - Esta parte faltava no seu código
 */
const formReserva = document.getElementById('form-reserva');
if (formReserva) {
    formReserva.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const socio_id = document.getElementById('select-socio').value;
        const equipamento_id = document.getElementById('select-equipamento').value;
        const quantidade = document.getElementById('quantidade-reserva').value;

        if (!socio_id || !equipamento_id) {
            alert("Selecione o sócio e o equipamento!");
            return;
        }

        const dados = {
            socio_id: parseInt(socio_id),
            equipamento_id: parseInt(equipamento_id),
            quantidade: parseInt(quantidade)
        };

        try {
            const res = await fetch(`${API_BASE}/reservas`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(dados)
            });

            if (res.ok) {
                alert("✅ Reserva criada!");
                formReserva.reset();
                await carregarDados(); // Atualiza a tabela e o stock nos selects
            } else {
                const erro = await res.json();
                alert("❌ Erro: " + (erro.error || "Falha ao criar"));
            }
        } catch (err) { alert("Erro de ligação ao servidor."); }
    });
}

/**
 * EDITAR STATUS (PUT)
 */
const formEditar = document.getElementById('form-editar-reserva');
if (formEditar) {
    formEditar.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('edit-reserva-id').value;
        const novoStatus = document.getElementById('edit-status').value;
        try {
            const res = await fetch(`${API_BASE}/reservas/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: novoStatus })
            });
            if (res.ok) {
                alert("✅ Status atualizado!");
                fecharModalReserva();
                await carregarDados();
            }
        } catch (err) { alert("Erro de conexão."); }
    });
}

/**
 * ELIMINAR (DELETE)
 */
async function eliminarReserva(id) {
    if (confirm('Deseja eliminar esta reserva? O stock será reposto.')) {
        try {
            const res = await fetch(`${API_BASE}/reservas/${id}`, { method: 'DELETE' });
            if (res.ok) { await carregarDados(); }
        } catch (err) { alert("Erro ao eliminar."); }
    }
}

/**
 * INTERFACE MODAL
 */
function prepararEdicao(id, nomeSocio, nomeEquip, status) {
    const modal = document.getElementById('modal-edicao-reserva');
    if (!modal) return;

    const fieldId = document.getElementById('edit-reserva-id');
    const fieldSocio = document.getElementById('edit-socio-nome');
    const fieldEquip = document.getElementById('edit-equip-nome');
    const fieldStatus = document.getElementById('edit-status');

    if (fieldId) fieldId.value = id;
    if (fieldSocio) fieldSocio.value = nomeSocio;
    if (fieldEquip) fieldEquip.value = nomeEquip;
    if (fieldStatus) fieldStatus.value = status;

    modal.classList.add('active');
}

function fecharModalReserva() {
    const modal = document.getElementById('modal-edicao-reserva');
    if (modal) modal.classList.remove('active');
}

document.addEventListener('DOMContentLoaded', carregarDados);