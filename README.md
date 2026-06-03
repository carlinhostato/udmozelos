# 🏟️ UDM Management System – União Desportiva de Mozelos

This project is an internal management platform for UDM, providing centralized control of members, equipment inventory, and the complete loan and return workflow (reservations).

---

## 🚀 Main Features

### 📋 Reservation Management (Current Module)

#### New Loan

* Quick registration by linking a member to a piece of equipment with stock validation.

#### Stock Control

* The system deducts stock at the time of reservation and automatically restores it when the item is marked as **Returned**.

#### Real-Time History

* Dynamic table displaying all active and completed reservations.

#### Modal-Based Editing

* Modern interface for updating reservation status without reloading the page.

#### Smart Deletion

* Allows records to be removed with a security confirmation prompt.

---

## 👥 Members and Equipment

* Dynamic listings retrieved directly from the database.
* Updated stock quantities displayed in the equipment selection menu.

---

## 🛠️ Technologies Used

### Frontend

* HTML5 (Semantic Structure)
* CSS3 (Design System based on CSS Variables and Flexbox/Grid)
* Vanilla JavaScript (Fetch API for asynchronous communication)

### Backend

* Node.js with Express

### Database

* MySQL

### Architecture

* REST API (JSON)

---

## ⚙️ Installation and Setup

Follow the steps below to run the UDM Management System in your local environment.

### 1. Prerequisites

Before getting started, make sure you have the following installed:

* Node.js (Version 16 or later)
* MySQL (via XAMPP, WAMP, or Docker)
* Git (optional, for cloning the repository)

---

### 2. Database Configuration

1. Open your database management tool (e.g., phpMyAdmin or MySQL Workbench).
2. Create a new database named `udm_gestao`.
3. Import the provided SQL file or execute the database creation scripts:

* `socios` (members table)
* `equipamentos` (equipment table)
* `reservas` (reservations table with foreign key constraints)

---

### 3. Server Configuration (Backend)

Open a terminal in the project's root directory (where the `package.json` file is located).

Install the required dependencies:

```bash
npm install
```

---

## 🛠️ Maintenance and Support

To ensure the system operates correctly, periodically check the following:

### Server Logs

Monitor the terminal where Node.js is running to identify SQL errors or missing routes.

### Browser Console (F12)

Monitor network-related errors or form validation issues (such as the previously resolved `null` error).

### Stock Integrity

Whenever a reservation is manually deleted from the database, remember to adjust the corresponding equipment stock accordingly.

---

## 🤝 Contribution

This is an internal management project. To suggest improvements or report bugs:

1. Create an Issue in the repository.
2. Submit a Pull Request with the proposed changes.

---

## 📜 License

This project is licensed under the MIT License.

It may be used and modified for educational purposes and for the club's internal management needs.

---

### União Desportiva de Mozelos

**Training, Commitment, and Glory.**

📍 Mozelos, Portugal

