const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const path = require('path');
const crypto = require('crypto');

const app = express();
app.use(cors());

const JWT_SECRET = 'ud_mozelos_secreto_2026';

/**
 * CONFIGURAÇÕES INICIAIS
 */
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));
app.use(express.static(path.join(__dirname, '../frontend')));

/**
 * CONEXÃO BASE DE DADOS
 */
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'nova_senha', 
    database: 'clube_gestao',
    multipleStatements: true
});

db.connect(err => {
    if (err) {
        console.error('❌ ERRO NA CONEXÃO MYSQL:', err.message);
        return;
    }
    console.log('✅ CONECTADO AO MYSQL COM SUCESSO!');
});

/**
 * CONFIGURAÇÃO NODEMAILER
 */
const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
        user: 'carlinhosantoniotato@gmail.com',
        pass: 'jgbe lbnm khia xdey' 
    }
});

/**
 * MIDDLEWARES DE SEGURANÇA
 */
const verificarAdmin = (req, res, next) => {
    const cargo = req.headers['x-user-role']; 
    if (cargo === 'admin' || cargo === 'fundador') {
        next();
    } else {
        res.status(403).json({ error: "Acesso negado. Apenas Administradores podem realizar esta ação." });
    }
};

const verificarFundador = (req, res, next) => {
    const cargo = req.headers['x-user-role']; 
    if (cargo === 'fundador') {
        next();
    } else {
        res.status(403).json({ error: "Acesso negado. Apenas o Fundador pode autorizar novos Admins." });
    }
};

// ==========================================================================
// MÓDULO: SISTEMA DE PROMOÇÃO ADMIN (FUNDADOR)
// ==========================================================================

app.post('/api/auth/fundador/promover', verificarFundador, (req, res) => {
    const { email_destino } = req.body;
    const tokenAdmin = crypto.randomBytes(32).toString('hex');

    const sql = "UPDATE utilizadores SET token_validacao = ? WHERE email = ?";
    db.query(sql, [tokenAdmin, email_destino], (err, result) => {
        if (err || result.affectedRows === 0) return res.status(404).json({ error: "Utilizador não encontrado." });

        const linkValidacao = `http://localhost:3000/api/auth/confirmar-admin/${tokenAdmin}`;

        const mailOptions = {
            from: '"UD Mozelos - Fundador" <carlinhosantoniotato@gmail.com>',
            to: email_destino,
            subject: 'CONVITE: ACESSO ADMINISTRATIVO CONCEDIDO',
            html: `<h3>Olá!</h3>
                   <p>O Fundador da UD Mozelos concedeu-te acesso de <strong>Administrador</strong>.</p>
                   <p>Clica no botão abaixo para ativar os teus novos privilégios:</p>
                   <a href="${linkValidacao}" style="padding: 15px 25px; background: #b8860b; color: white; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">ATIVAR ACESSO ADMIN</a>`
        };

        transporter.sendMail(mailOptions, (error) => {
            if (error) return res.status(500).json({ error: "Erro ao enviar email." });
            res.json({ message: "Link de ativação enviado com sucesso para o funcionário!" });
        });
    });
});

app.get('/api/auth/confirmar-admin/:token', (req, res) => {
    const { token } = req.params;
    const sql = "UPDATE utilizadores SET cargo = 'admin', token_validacao = NULL WHERE token_validacao = ?";
    db.query(sql, [token], (err, result) => {
        if (err || result.affectedRows === 0) return res.send("<h1>Link inválido ou já expirado.</h1>");
        res.redirect('http://localhost:3000/index.html?admin_ativado=true');
    });
});

// ==========================================================================
// MÓDULO: AUTENTICAÇÃO E PERFIL
// ==========================================================================

app.post('/api/auth/registo', async (req, res) => {
    const { nome, email, password } = req.body;
    try {
        const hashedPass = await bcrypt.hash(password, 10);
        const tokenValidação = jwt.sign({ email }, JWT_SECRET, { expiresIn: '24h' });

        const sql = 'INSERT INTO utilizadores (nome, email, password, cargo, token_validacao, validado) VALUES (?, ?, ?, "funcionario", ?, 0)';
        db.query(sql, [nome, email, hashedPass, tokenValidação], (err) => {
            if (err) return res.status(500).json({ error: "Erro ao registar ou email já existe." });

            const link = `http://localhost:3000/api/auth/validar/${tokenValidação}`;
            transporter.sendMail({
                from: '"UD Mozelos" <carlinhosantoniotato@gmail.com>',
                to: email,
                subject: 'Ativação de Conta - UD Mozelos',
                html: `<p>Clica no link abaixo para validar o teu acesso:</p><a href="${link}">Validar Minha Conta</a>`
            }, (error) => {
                if (error) return res.status(500).json({ error: "Erro ao enviar email." });
                res.json({ message: "Utilizador registado! Verifica o teu email." });
            });
        });
    } catch (e) { res.status(500).json({ error: "Erro no servidor" }); }
});

app.get('/api/auth/validar/:token', (req, res) => {
    const { token } = req.params;
    db.query('UPDATE utilizadores SET validado = 1, token_validacao = NULL WHERE token_validacao = ?', [token], (err, result) => {
        if (err || result.affectedRows === 0) return res.send("<h1>Link Inválido</h1>");
        res.send("<h1>Conta Ativada!</h1><a href='/login.html'>Ir para Login</a>");
    });
});

app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    db.query('SELECT * FROM utilizadores WHERE email = ?', [email], async (err, results) => {
        if (err || results.length === 0) return res.status(401).json({ error: "Utilizador não encontrado" });
        const user = results[0];
        if (!user.validado) return res.status(403).json({ error: "Valida o teu email primeiro!" });
        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(401).json({ error: "Password incorreta" });
        res.json({ message: "Bem-vindo!", user: { id: user.id, nome: user.nome, cargo: user.cargo, email: user.email } });
    });
});

app.put('/api/utilizadores/perfil/:id', async (req, res) => {
    const { id } = req.params;
    const { nome, password } = req.body;
    let sql, params;
    if (password) {
        const hashed = await bcrypt.hash(password, 10);
        sql = 'UPDATE utilizadores SET nome = ?, password = ? WHERE id = ?';
        params = [nome, hashed, id];
    } else {
        sql = 'UPDATE utilizadores SET nome = ? WHERE id = ?';
        params = [nome, id];
    }
    db.query(sql, params, (err) => {
        if (err) return res.status(500).json({ error: "Erro ao atualizar perfil" });
        res.json({ message: "Perfil atualizado com sucesso!" });
    });
});

// ==========================================================================
// MÓDULO: SÓCIOS E EQUIPAMENTOS
// ==========================================================================

app.get('/api/socios', (req, res) => {
    db.query('SELECT * FROM socios ORDER BY nome ASC', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/socios', (req, res) => {
    const { nome, email, telefone, data_adesao, foto } = req.body;
    db.query('INSERT INTO socios (nome, email, telefone, data_adesao, foto) VALUES (?, ?, ?, ?, ?)', [nome, email, telefone, data_adesao, foto], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Sócio cadastrado!", id: result.insertId });
    });
});

app.put('/api/socios/:id', (req, res) => {
    const { id } = req.params;
    const { nome, email, telefone, data_adesao, foto } = req.body;
    db.query('UPDATE socios SET nome=?, email=?, telefone=?, data_adesao=?, foto=? WHERE id=?', [nome, email, telefone, data_adesao, foto, id], (err) => {
        if (err) return res.status(500).json({ error: "Erro ao atualizar sócio" });
        res.json({ message: "Dados do sócio atualizados!" });
    });
});

app.delete('/api/socios/:id', verificarAdmin, (req, res) => {
    const { id } = req.params;
    db.query('DELETE FROM socios WHERE id = ?', [id], (err) => {
        if (err) return res.status(500).json({ error: "Erro ao eliminar sócio" });
        res.json({ message: "Sócio removido com sucesso!" });
    });
});

app.get('/api/equipamentos', (req, res) => {
    db.query('SELECT * FROM equipamentos ORDER BY nome ASC', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// ROTA ADICIONADA: CRIAR EQUIPAMENTO
app.post('/api/equipamentos', (req, res) => {
    const { nome, quantidade_estoque, categoria } = req.body;
    db.query('INSERT INTO equipamentos (nome, quantidade_estoque, categoria) VALUES (?, ?, ?)', [nome, quantidade_estoque, categoria], (err, result) => {
        if (err) return res.status(500).json({ error: "Erro ao criar equipamento" });
        res.json({ message: "Equipamento criado!", id: result.insertId });
    });
});

app.put('/api/equipamentos/:id', verificarAdmin, (req, res) => {
    const { id } = req.params;
    const { nome, quantidade_estoque, categoria } = req.body;
    db.query('UPDATE equipamentos SET nome=?, quantidade_estoque=?, categoria=? WHERE id=?', [nome, quantidade_estoque, categoria, id], (err) => {
        if (err) return res.status(500).json({ error: "Erro ao atualizar" });
        res.json({ message: "Equipamento atualizado!" });
    });
});

// ROTA ADICIONADA: ELIMINAR EQUIPAMENTO
app.delete('/api/equipamentos/:id', verificarAdmin, (req, res) => {
    const { id } = req.params;
    db.query('DELETE FROM equipamentos WHERE id = ?', [id], (err) => {
        if (err) return res.status(500).json({ error: "Erro ao eliminar equipamento" });
        res.json({ message: "Equipamento removido!" });
    });
});

// ==========================================================================
// MÓDULO: RESERVAS (COM STOCK E STATUS)
// ==========================================================================

app.get('/api/reservas', (req, res) => {
    const sql = `SELECT r.*, s.nome AS nome_socio, e.nome AS nome_equipamento FROM reservas r
                 JOIN socios s ON r.socio_id = s.id JOIN equipamentos e ON r.equipamento_id = e.id`;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/reservas', (req, res) => {
    const { socio_id, equipamento_id, quantidade } = req.body;
    db.query("SELECT nome, quantidade_estoque FROM equipamentos WHERE id = ?", [equipamento_id], (err, results) => {
        if (err || results.length === 0) return res.status(404).json({ error: "Equipamento não encontrado." });
        if (results[0].quantidade_estoque < quantidade) return res.status(400).json({ error: `Stock insuficiente (${results[0].quantidade_estoque} disponíveis).` });

        db.query("INSERT INTO reservas (socio_id, equipamento_id, quantidade, status, data_reserva) VALUES (?, ?, ?, 'Ativo', NOW())", [socio_id, equipamento_id, quantidade], (errRes, result) => {
            if (errRes) return res.status(500).json({ error: errRes.message });
            db.query("UPDATE equipamentos SET quantidade_estoque = quantidade_estoque - ? WHERE id = ?", [quantidade, equipamento_id], () => {
                res.json({ message: "Reserva efetuada!", id: result.insertId });
            });
        });
    });
});

// ROTA PARA ATUALIZAR STATUS DA RESERVA
app.put('/api/reservas/:id', (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    db.query("UPDATE reservas SET status = ? WHERE id = ?", [status, id], (err) => {
        if (err) return res.status(500).json({ error: "Erro ao atualizar status." });
        res.json({ message: "Status atualizado!" });
    });
});

app.delete('/api/reservas/:id', (req, res) => {
    const { id } = req.params;
    db.query('SELECT equipamento_id, quantidade FROM reservas WHERE id = ?', [id], (err, result) => {
        if (err || !result[0]) return res.status(404).json({ error: "Reserva não encontrada" });
        const { equipamento_id, quantidade } = result[0];
        db.query('DELETE FROM reservas WHERE id = ?', [id], (err) => {
            if (err) return res.status(500).json({ error: "Erro ao eliminar" });
            db.query('UPDATE equipamentos SET quantidade_estoque = quantidade_estoque + ? WHERE id = ?', [quantidade, equipamento_id], () => {
                res.json({ message: "Eliminado e stock reposto." });
            });
        });
    });
});

// STATS
app.get('/api/stats', (req, res) => {
    const sql = "SELECT COUNT(*) as total FROM socios; SELECT COALESCE(SUM(quantidade_estoque), 0) as total FROM equipamentos; SELECT COUNT(*) as total FROM reservas WHERE status = 'Ativo';";
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ socios: results[0][0].total, stock: results[1][0].total, ativos: results[2][0].total });
    });
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`\n=========================================\n SERVIDOR UD MOZELOS ONLINE\n Porta: ${PORT}\n=========================================\n`);
});