# Node.js REST API

A production-ready REST API built with **Node.js**, **Express**, and **TypeScript** — featuring JWT authentication, role-based authorization, input validation, and security best practices.

## Features

- **JWT Authentication** — secure register/login with token-based auth
- **Role-based Authorization** — admin vs user access control
- **Input Validation** — Zod schema validation on all endpoints
- **Security** — Helmet, CORS, rate limiting (100 req/15min)
- **Error Handling** — centralized error middleware with custom AppError class
- **TypeScript** — fully typed request/response interfaces
- **Clean Architecture** — controllers / routes / middleware separation

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Auth**: JSON Web Tokens (JWT)
- **Validation**: Zod
- **Security**: Helmet, express-rate-limit, bcryptjs

## Getting Started

```bash
npm install
cp .env.example .env
npm run dev
```

Server runs on `http://localhost:3001`

## API Endpoints

### Auth
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register new user |
| POST | `/api/auth/login` | Public | Login & get token |
| GET | `/api/auth/profile` | Private | Get current user |

### Products
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/products` | Public | Get all products (with pagination & filters) |
| GET | `/api/products/:id` | Public | Get product by ID |
| POST | `/api/products` | Admin | Create product |
| PUT | `/api/products/:id` | Admin | Update product |
| DELETE | `/api/products/:id` | Admin | Delete product |

## Example Requests

```bash
# Register
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Shaul","email":"shaul@example.com","password":"password123"}'

# Get products with filters
curl "http://localhost:3001/api/products?category=electronics&minPrice=100&page=1&limit=5"
```

## Project Structure

```
src/
├── controllers/
│   ├── authController.ts      # Register, login, profile
│   └── productController.ts   # CRUD operations
├── middleware/
│   ├── auth.ts                # JWT authentication & authorization
│   └── errorHandler.ts        # Centralized error handling
├── routes/
│   ├── auth.ts                # Auth routes
│   └── products.ts            # Product routes
├── types/
│   └── index.ts               # TypeScript interfaces
└── index.ts                   # App entry point
```

## Author

**Shaul Naim** — Senior Full-Stack Developer  
[LinkedIn](https://linkedin.com/in/shaul-naim-997a6654)
