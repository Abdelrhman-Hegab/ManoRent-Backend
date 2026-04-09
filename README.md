 Rent Breaker System - Backend
A comprehensive management system for heavy machinery rentals built with the MERN Stack. This backend provides automated rental logic, financial tracking, and a secure multi-role authentication system.

✨ Key Features
Machine Management: Track machine status in real-time (Available, Rented, Maintenance).

Smart Rental Logic: Automatic calculation of total rent based on duration and daily rates.

Late Fee Engine: Automatically applies a 150% penalty rate if a machine is returned past the due date.

Financial Dashboard (The Vault): Summary of total revenue, advanced payments, and active vs. completed operations.

Role-Based Access Control (RBAC): Secure endpoints using JWT with specific permissions for Admin and Staff.

🛠️ Tech Stack
Runtime: Node.js

Framework: Express.js

Database: MongoDB Atlas (Mongoose ODM)

Security: JWT (JSON Web Tokens) & BcryptJS for password hashing.

Testing: Postman

📂 Project Structure
Plaintext
backend/
├── config/             # Database connection settings
├── controllers/        # Business logic for all modules
├── middleware/         # Auth & Role-based protection
├── models/             # Mongoose Schemas (User, Machine, Rental)
├── routes/             # API Endpoints
└── server.js           # Main entry point