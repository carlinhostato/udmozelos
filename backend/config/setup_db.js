const mysql = require('mysql2');

// 1. Configuração da ligação (Usa as mesmas credenciais do teu server.js)
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'nova_senha',
    database: 'clube_gestao',
    multipleStatements: true // Necessário para executar todos os comandos de uma vez
});

// 2. Comandos SQL para criar todas as tabelas do sistema
const sql = `
CREATE TABLE IF NOT EXISTS utilizadores (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    cargo ENUM('fundador', 'admin', 'funcionario') DEFAULT 'funcionario',
    token_validacao VARCHAR(255),
    validado TINYINT(1) DEFAULT 0
);

CREATE TABLE IF NOT EXISTS socios (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE,
    telefone VARCHAR(20),
    data_adesao DATE DEFAULT (CURRENT_DATE),
    foto LONGTEXT
);

CREATE TABLE IF NOT EXISTS equipamentos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(100) NOT NULL,
    quantidade_estoque INT DEFAULT 0,
    categoria VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS reservas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    socio_id INT,
    equipamento_id INT,
    quantidade INT NOT NULL DEFAULT 1,
    data_reserva DATETIME DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(20) DEFAULT 'Ativo',
    FOREIGN KEY (socio_id) REFERENCES socios(id) ON DELETE CASCADE,
    FOREIGN KEY (equipamento_id) REFERENCES equipamentos(id) ON DELETE CASCADE
);
`;

// 3. Execução do script
connection.connect(err => {
    if (err) {
        console.error('❌ Erro ao ligar à base de dados:', err.message);
        return;
    }
    console.log('🚀 Ligação estabelecida. A criar estrutura da base de dados...');

    connection.query(sql, (error, results) => {
        if (error) {
            console.error('❌ Erro ao criar tabelas:', error.message);
        } else {
            console.log('✅ Todas as tabelas (utilizadores, socios, equipamentos, reservas) foram criadas ou já existem!');
        }
        connection.end();
        console.log('🔌 Ligação encerrada.');
    });
});