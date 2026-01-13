const db = require('../config/db');

/**
 * LÓGICA DE NEGÓCIO: CRIAÇÃO DE EMPRÉSTIMOS
 * Gere o processo de reserva e a atualização automática de inventário.
 */
exports.createLoan = async (req, res) => {
    // Extração dos dados enviados pelo corpo da requisição (JSON)
    const { socio_id, equipamento_id } = req.body;

    try {
        /**
         * PASSO 1: VALIDAÇÃO DE DISPONIBILIDADE
         * Consulta a base de dados para garantir que o equipamento existe e tem unidades livres.
         */
        const [equip] = await db.query(
            'SELECT quantidade_disponivel FROM equipamentos WHERE id = ?', 
            [equipamento_id]
        );

        // Verifica se o equipamento foi encontrado e se o stock é superior a zero
        if (equip.length > 0 && equip[0].quantidade_disponivel > 0) {
            
            /**
             * PASSO 2: REGISTO DA TRANSAÇÃO
             * Cria o vínculo oficial entre o sócio e o material com o status 'Ativo'.
             */
            await db.query(
                'INSERT INTO reservas (socio_id, equipamento_id, status) VALUES (?, ?, "Ativo")', 
                [socio_id, equipamento_id]
            );

            /**
             * PASSO 3: ATUALIZAÇÃO DE INVENTÁRIO (STOCK)
             * Decrementa uma unidade no stock físico para refletir a saída do material.
             */
            await db.query(
                'UPDATE equipamentos SET quantidade_disponivel = quantidade_disponivel - 1 WHERE id = ?', 
                [equipamento_id]
            );

            // Resposta de sucesso (HTTP 201: Created)
            res.status(201).json({ message: "Reserva efetuada e stock atualizado!" });
        } else {
            // Resposta de erro de negócio (HTTP 400: Bad Request)
            res.status(400).json({ error: "Equipamento sem unidades disponíveis." });
        }
    } catch (error) {
        /**
         * TRATAMENTO DE EXCEÇÕES
         * Captura falhas de conexão ou erros de sintaxe SQL.
         */
        res.status(500).json({ error: error.message });
    }
};