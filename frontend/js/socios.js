const API_URL = 'http://localhost:3000/api/socios';
// Opção 2: Imagem padrão caso o sócio não tenha foto
const IMG_DEFAULT = 'https://cdn-icons-png.flaticon.com/512/149/149071.png';

// Variável global para armazenar a foto que já existe (evita que seja apagada ao editar)
let fotoAtualSocio = ""; 

/**
 * Redimensiona e comprime a imagem para garantir que o MySQL a aceite
 */
const processarImagem = file => new Promise((resolve) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (e) => {
        const img = new Image();
        img.src = e.target.result;
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const MAX_WIDTH = 400; 
            const scaleSize = MAX_WIDTH / img.width;
            canvas.width = MAX_WIDTH;
            canvas.height = img.height * scaleSize;
            
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            
            resolve(canvas.toDataURL('image/jpeg', 0.8));
        };
    };
});

/**
 * LISTAR SÓCIOS NA TABELA
 */
async function listarSocios() {
    try {
        const res = await fetch(API_URL);
        const socios = await res.json();
        const tbody = document.querySelector('#tabela-socios tbody');
        
        if (!tbody) return;

        tbody.innerHTML = socios.map(s => {
            const fotoExibir = (s.foto && s.foto.length > 100) ? s.foto : IMG_DEFAULT;
            const dataFormatada = s.data_adesao ? new Date(s.data_adesao).toLocaleDateString('pt-PT') : '---';
            const dataInput = s.data_adesao ? s.data_adesao.split('T')[0] : '';

            // Escapar plicas no nome e passar a foto para a função de edição
            const nomeEscapado = s.nome.replace(/'/g, "\\'");
            const fotoString = s.foto ? s.foto : "";

            return `
                <tr>
                    <td>${s.id}</td>
                    <td><img src="${fotoExibir}" style="width:45px;height:45px;border-radius:50%;object-fit:cover;border:1px solid #ddd;"></td>
                    <td>${s.nome}</td>
                    <td>${s.email}</td>
                    <td>${s.telefone || '---'}</td>
                    <td>${dataFormatada}</td>
                    <td class="td-acoes">
                        <button class="btn-edit" onclick="prepararEdicao(${s.id}, '${nomeEscapado}', '${s.email}', '${s.telefone || ''}', '${dataInput}', '${fotoString}')">✏️</button>
                        <button class="btn-delete" onclick="eliminarSocio(${s.id})">🗑️</button>
                    </td>
                </tr>
            `;
        }).join('');
    } catch (error) {
        console.error("Erro ao carregar lista:", error);
    }
}

/**
 * ADICIONAR NOVO SÓCIO
 */
const formSocio = document.getElementById('form-socio');
if (formSocio) {
    formSocio.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fotoFile = document.getElementById('foto').files[0];
        
        const dados = {
            nome: document.getElementById('nome').value,
            email: document.getElementById('email').value,
            telefone: document.getElementById('telefone').value,
            data_adesao: document.getElementById('data_adesao').value,
            foto: fotoFile ? await processarImagem(fotoFile) : null
        };

        const res = await fetch(API_URL, { 
            method: 'POST', 
            headers: {'Content-Type': 'application/json'}, 
            body: JSON.stringify(dados) 
        });

        if (res.ok) {
            alert("Sócio registado!");
            listarSocios();
            formSocio.reset();
        }
    });
}

/**
 * EDITAR SÓCIO EXISTENTE
 */
const formEditar = document.getElementById('form-editar');
if (formEditar) {
    formEditar.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('edit-id').value;
        const fotoFile = document.getElementById('edit-foto').files[0];
        
        // Se houver ficheiro novo, processa. Se não, usa a fotoAtualSocio (que veio do banco)
        let fotoParaEnviar = fotoAtualSocio; 

        if (fotoFile) {
            fotoParaEnviar = await processarImagem(fotoFile);
        }

        const dados = {
            nome: document.getElementById('edit-nome').value,
            email: document.getElementById('edit-email').value,
            telefone: document.getElementById('edit-telefone').value,
            data_adesao: document.getElementById('edit-data').value,
            foto: fotoParaEnviar 
        };

        const res = await fetch(`${API_URL}/${id}`, { 
            method: 'PUT', 
            headers: {'Content-Type': 'application/json'}, 
            body: JSON.stringify(dados) 
        });

        if (res.ok) {
            alert("Sócio atualizado com sucesso!");
            fecharModal();
            listarSocios();
        } else {
            alert("Erro ao atualizar sócio.");
        }
    });
}

/**
 * ELIMINAR SÓCIO
 */
async function eliminarSocio(id) {
    if(confirm('Tem a certeza que deseja eliminar este sócio?')) {
        const userData = JSON.parse(localStorage.getItem('user'));
        const cargo = userData ? userData.cargo : '';

        try {
            const res = await fetch(`${API_URL}/${id}`, { 
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'x-user-role': cargo 
                }
            });

            if (res.ok) {
                alert("🗑️ Sócio eliminado!");
                listarSocios();
            } else {
                const erro = await res.json();
                alert("❌ Erro: " + (erro.error || "Acesso negado."));
            }
        } catch (err) {
            alert("Erro ao conectar com o servidor.");
        }
    }
}

/**
 * FUNÇÕES DE INTERFACE (MODAL)
 */
function prepararEdicao(id, nome, email, tel, data, foto) {
    document.getElementById('edit-id').value = id;
    document.getElementById('edit-nome').value = nome;
    document.getElementById('edit-email').value = email;
    document.getElementById('edit-telefone').value = tel;
    document.getElementById('edit-data').value = data;
    
    // Guarda a foto atual na variável global para não a perder no submit
    fotoAtualSocio = foto; 

    // Limpa o campo de ficheiro do modal
    const inputFoto = document.getElementById('edit-foto');
    if (inputFoto) inputFoto.value = '';

    document.getElementById('modal-edicao').style.display = 'flex';
}

function fecharModal() { 
    const modal = document.getElementById('modal-edicao');
    if (modal) modal.style.display = 'none'; 
}

// Inicia a tabela
document.addEventListener('DOMContentLoaded', listarSocios);