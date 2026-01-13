# 🏟️ Sistema de Gestão UDM - União Desportiva de Mozelos

Este projeto é uma plataforma de gestão interna para a **UDM**, permitindo o controlo centralizado de sócios, inventário de equipamentos e o fluxo completo de empréstimos e devoluções (reservas).

---

## 🚀 Funcionalidades Principais

### 📋 Gestão de Reservas (Módulo Atual)
* **Novo Empréstimo:** Registo rápido associando um sócio a um equipamento com validação de stock.
* **Controlo de Stock:** O sistema consome o stock no momento da reserva e repõe automaticamente ao marcar como "Devolvido".
* **Histórico em Tempo Real:** Tabela dinâmica que lista todas as reservas ativas e concluídas.
* **Edição via Modal:** Interface moderna para alteração de status sem recarregar a página.
* **Eliminação Inteligente:** Permite remover registos com confirmação de segurança.

### 👥 Sócios e Equipamentos
* Listagem dinâmica vinda da base de dados.
* Exibição do stock atualizado diretamente no menu de seleção.

---

## 🛠️ Tecnologias Utilizadas

* **Frontend:** * HTML5 (Estrutura semântica)
    * CSS3 (Design System baseado em variáveis e Flexbox/Grid)
    * JavaScript Vanilla (Fetch API para comunicação assíncrona)
* **Backend:** Node.js com Express
* **Base de Dados:** MySQL
* **Arquitetura:** REST API (JSON)

---

## ⚙️ Instalação e Configuração

Siga os passos abaixo para colocar o sistema de gestão UDM a funcionar no seu ambiente local.

### 1. Pré-requisitos
Antes de começar, certifique-se de que tem instalado:
* **Node.js** (Versão 16 ou superior)
* **MySQL** (via XAMPP, WAMP ou Docker)
* **Git** (opcional, para clonar o repositório)

---

### 2. Configuração da Base de Dados
1. Abra o seu gestor de base de dados (ex: **phpMyAdmin** ou MySQL Workbench).
2. Crie uma nova base de dados chamada `udm_gestao`.
3. Importe o ficheiro SQL fornecido ou execute as queries de criação:
   - Tabela `socios`
   - Tabela `equipamentos`
   - Tabela `reservas` (com as chaves estrangeiras configuradas).



---

### 3. Configuração do Servidor (Backend)
1. Abra o terminal na pasta raiz do projeto (onde se encontra o ficheiro `package.json`).
2. Instale as dependências necessárias:
   ```bash
   npm install

---

## 🛠️ Manutenção e Suporte

Para garantir o bom funcionamento do sistema, verifique periodicamente:
1. **Logs do Servidor:** Verifique o terminal onde o Node.js está a correr para capturar erros de SQL ou rotas inexistentes.
2. **Consola do Navegador (F12):** Monitorize erros de rede ou de preenchimento de campos (como o erro de `null` resolvido anteriormente).
3. **Integridade de Stock:** Sempre que eliminar uma reserva manualmente na base de dados, lembre-se de ajustar o stock do equipamento correspondente.

## 🤝 Contribuição

Este é um projeto de gestão interna. Para sugerir melhorias ou reportar bugs:
1. Crie um **Issue** no repositório.
2. Submeta um **Pull Request** com as alterações propostas.

## 📜 Licença

Este projeto está sob a licença MIT. Pode ser utilizado e modificado para fins educativos e de gestão interna do clube.

---

**União Desportiva de Mozelos** *Formação, Compromisso e Glória.* 📍 Mozelos, Portugal
