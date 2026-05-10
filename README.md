# 🏨 Hotel Management System

A full-stack web application developed as part of **Software Re-Engineering Assignment 3**.  
Re-engineered from an old monolithic Java Swing desktop application into a modern, 
scalable, and secure web system.

## 🔧 Tech Stack
- **Frontend:** React.js
- **Backend:** Node.js + Express.js
- **Database:** MySQL
- **Authentication:** JWT (JSON Web Tokens)
- **Password Security:** bcrypt hashing

## ✅ Key Features
- Secure login with JWT authentication
- Role-based access control (Admin / Staff)
- Manage Rooms, Guests, Reservations, and Users
- Full CRUD operations on all modules
- Relational database with foreign key constraints
- Layered architecture (Routes → Controllers → Models → DB)

## 🚀 How to Run

### Backend
cd backend
npm install
node src/index.js

### Frontend
cd frontend
npm install
npm start

## 🔐 Environment Variables
Create a `.env` file in the `backend/` folder:
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=hotel_management
JWT_SECRET=yoursecretkey

## 📌 Original System
Based on: github.com/muhammadumair99/java_hotel_managment_system
