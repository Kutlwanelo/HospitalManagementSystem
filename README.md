# 🏥 Hospital Management System

A full-stack web application for managing hospital operations, appointments, and patient records. This system features Role-Based Access Control (RBAC) for Administrators, Doctors, and Patients, ensuring secure and streamlined workflows. (Updated version, transitioning from PHP to C#)

## 🚀 Features

* **🔐 Secure Authentication:** JWT (JSON Web Tokens) with secure login and registration.
* **👤 Role-Based Access:**
    * **Admins:** View master logs, search/filter all records, manage system users.
    * **Doctors:** View personal schedule, mark appointments as "Completed".
    * **Patients:** Book appointments, view history, cancel upcoming visits.
* **🛡️ Smart Conflict Detection:** Prevents double-booking of doctors for the same time slot.
* **🎨 Modern UI:** Responsive design built with React 18 and Tailwind CSS.
* **📊 Real-Time Updates:** Instant status changes (Scheduled → Completed/Cancelled).

## 🛠️ Tech Stack

**Frontend:**
* React 18 (Vite)
* Tailwind CSS
* React Router DOM
* Axios & Context API

**Backend:**
* .NET 8 Web API
* Entity Framework Core (Code-First)
* PostgreSQL (Database)

## ⚙️ Getting Started

Follow these steps to run the project locally.

### Prerequisites
* Node.js & npm
* .NET 8 SDK
* PostgreSQL Database

### 1. Database Setup
Ensure PostgreSQL is running. Update the connection string in `Backend/appsettings.json` if your password differs from the default.

### 2. Backend Setup
```bash
cd Backend
dotnet restore
dotnet ef database update  # Creates the DB and tables
dotnet run
The API will start at http://localhost:5293 (or similar).
3. Frontend Setup

Open a new terminal:
Bash

cd Frontend
npm install
npm run dev

The App will start at http://localhost:5173.
🧪 Test Credentials

You can use these accounts to test the different roles:
Role	Email	Password
Admin	admin@hospital.com	admin123
Doctor	house@hospital.com	doctor123
Patient	mary@test.com	123456


Built as a portfolio project.
