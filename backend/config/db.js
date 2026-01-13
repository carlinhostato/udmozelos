const mysql = require('mysql2');

/**
 * CONFIGURAÇÃO DA CONEXÃO COM A BASE DE DADOS
 * Este objeto contém as credenciais necessárias para autenticar o servidor no MySQL.
 */
const connection = mysql.createConnection({
    host: 'localhost',      // Endereço do servidor (neste caso, a própria máquina)
    user: 'root',         // Utilizador da base de dados com permissões de acesso
    password: 'nova_senha', // Palavra-passe definida para o utilizador
    database: 'clube_gestao'  // Nome da base de dados específica do projeto
});

/**
 * INICIALIZAÇÃO DA CONEXÃO
 * Tenta estabelecer o túnel de comunicação e reporta erros caso as 
 * credenciais ou o servidor MySQL estejam inacessíveis.
 */
connection.connect(err => {
    if (err) {
        console.error("Erro fatal ao tentar comunicar com o MySQL:", err.message);
        throw err;
    }
    console.log("Conectado ao MySQL com sucesso! Porta de dados aberta.");
});

/**
 * EXPORTAÇÃO DO MÓDULO
 * Permite que outros ficheiros do Backend utilizem esta conexão única 
 * para executar comandos SQL (SELECT, INSERT, UPDATE, DELETE).
 */
module.exports = connection;