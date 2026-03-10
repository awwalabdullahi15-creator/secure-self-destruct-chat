# Secure Self-Destruct Chat App

A secure messaging web application where messages automatically delete after being read.

## Features

- AES-256 encryption for message confidentiality
- HMAC-SHA256 integrity verification
- OTP authentication system
- Self-destructing messages after being read
- MongoDB database storage
- Secure password hashing using bcrypt

## Tech Stack

Frontend
- React
- Vite

Backend
- Node.js
- Express

Security
- AES-256 encryption
- HMAC integrity verification
- bcrypt password hashing
- OTP authentication

Database
- MongoDB Atlas

## Installation

### Backend
cd server
npm install
npm run dev


### Frontend
cd client
npm install
npm run dev


## Environment Variables

Create a `.env` file in the server folder:
PORT=5001
SECRET_KEY=your_aes_secret
HMAC_KEY=your_hmac_secret
MONGO_URI=your_mongodb_connection_string


## Future Improvements

- End-to-end encryption
- WebSocket real-time messaging
- Message expiration policies
- Secure key management
