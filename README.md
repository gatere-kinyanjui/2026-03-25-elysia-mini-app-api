# ElysiaJS Mini API

A lightweight, fast REST API built with [ElysiaJS](https://elysiajs.com/) and [Bun](https://bun.sh/).

## Features

- **Fast**: Built on Bun's native HTTP server
- **TypeScript**: Full type safety with Bun's TypeScript support
- **Validation**: Request body validation using Elysia's built-in types
- **CORS**: Cross-Origin Resource Sharing enabled
- **RESTful**: Clean REST API design with standard HTTP methods
- **In-memory DB**: Simple in-memory data store for quick prototyping

## Quick Start

```bash
# Install dependencies
bun install

# Start the server3030
bun run src/index.ts
```

Server runs at: `http://localhost:3030`

## API Endpoints

### Authentication

| Method | Endpoint         | Description               |
| ------ | ---------------- | ------------------------- |
| POST   | `/auth/login`    | Login with email/password |
| POST   | `/auth/register` | Register a new user       |
| GET    | `/auth/me`       | Get current user info     |

**Login Example:**

```bash
curl -X POST http://localhost:3030/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"password123"}'
```

### Users

| Method | Endpoint     | Description                    |
| ------ | ------------ | ------------------------------ |
| GET    | `/users`     | List all users (auth required) |
| GET    | `/users/:id` | Get user by ID (auth required) |

### Notes

| Method | Endpoint     | Description                       |
| ------ | ------------ | --------------------------------- |
| GET    | `/notes`     | List user's notes (auth required) |
| POST   | `/notes`     | Create a new note (auth required) |
| PUT    | `/notes/:id` | Update a note (auth required)     |
| DELETE | `/notes/:id` | Delete a note (auth required)     |

## Authentication

All protected endpoints require a Bearer token in the Authorization header:

```bash
curl -X GET http://localhost:3030/notes \
  -H "Authorization: Bearer <token>"
```

Get a token by logging in or registering.

## Test Users

Pre-seeded users:

- **Admin**: `admin@test.com` / `password123` (role: admin)
- **User**: `user@test.com` / `password123` (role: user)

## Example Usage

```bash
# 1. Login
TOKEN=$(curl -s -X POST http://localhost:3030/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"password123"}' | \
  grep -o '"token":"[^"]*"' | cut -d'"' -f4)

# 2. Create a note
curl -X POST http://localhost:3030/notes \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"My Note","content":"Hello World!","tags":["test"]}'

# 3. Get all notes
curl -X GET http://localhost:3030/notes \
  -H "Authorization: Bearer $TOKEN"

# 4. Update a note
curl -X PUT http://localhost:3030/notes/1 \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Updated Title"}'

# 5. Delete a note
curl -X DELETE http://localhost:3030/notes/1 \
  -H "Authorization: Bearer $TOKEN"
```

## Project Structure

```
elysia-mini-app/
├── src/
│   └── index.ts        # Main application entry
├── package.json
├── tsconfig.json
└── README.md
```

## Extending the App

### Adding a Database

Install Prisma or Drizzle ORM:

```bash
bun add @prisma/client prisma
bunx prisma init
```

### Adding More Plugins

```bash
# Swagger/OpenAPI docs
bun add @elysiajs/swagger

# JWT authentication
bun add @elysiajs/jwt

# Static file serving
bun add @elysiajs/static
```

### Example: Adding JWT Auth

```typescript
import { jwt } from "@elysiajs/jwt";

const app = new Elysia()
  .use(
    jwt({
      name: "jwt",
      secret: "your-secret-key",
    }),
  )
  .post("/protected", ({ jwt, headers }) => {
    return jwt.verify(headers.authorization?.replace("Bearer ", ""));
  });
```

## Production Build

```bash
# Build for production (compiles to JavaScript)
bun build src/index.ts --outdir ./dist

# Run the compiled version
bun ./dist/index.js
```

## Resources

- [ElysiaJS Documentation](https://elysiajs.com/)
- [Bun Documentation](https://bun.sh/docs)
- [ElysiaJS GitHub](https://github.com/elysiajs/elysia)
