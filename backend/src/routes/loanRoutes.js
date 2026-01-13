const express = require('express');
const router = express.Router();
const loanController = require('/controllers/loanController');

/**
 * DEFINIÇÃO DE ROTAS DE EMPRÉSTIMOS (LOANS)
 * Este router organiza os caminhos específicos para a gestão de recursos.
 */

/**
 * Rota: POST /
 * Função: Recebe os dados de um novo empréstimo enviados pelo Frontend.
 * Fluxo: O fetch() envia os dados -> Esta rota interseta -> O Controller processa.
 */
router.post('/', loanController.createLoan);

/**
 * Exporta o módulo de rotas para ser montado (mounted) 
 * no ficheiro principal do servidor (geralmente o app.js ou server.js).
 */
module.exports = router;