# Learng – Language Learning App

A language-learning application built with Next.js, React, TypeScript, PostgreSQL, and Prisma.

## Requirements

- Node.js
- npm
- Docker Desktop with Docker Compose

## Getting Started

### 1. Start PostgreSQL

    docker compose up -d

### 2. Configure environment variables

    Copy-Item .env.example .env

### 3. Install dependencies

    npm ci

Prisma Client is generated automatically during installation.

### 4. Apply database migrations

    npx prisma migrate deploy

### 5. Seed the database

    npm run db:seed

This inserts 3 languages and 6 example vocabulary words.

### 6. Build and start the application

    npm run build
    npm start

Open http://localhost:3000.

## Development

    npm run dev
    npm run build
    npm run lint

## Database and Data Layer

The application uses PostgreSQL 17 and Prisma ORM 7.

- `compose.yaml`: PostgreSQL Docker configuration.
- `.env.example`: Example database connection configuration.
- `prisma/schema.prisma`: Language and Word models.
- `prisma/migrations/`: Database migration history.
- `prisma/seed.ts`: Initial language and vocabulary data.
- `prisma7.config.ts`: Prisma configuration.
- `lib/prisma.ts`: Server-only Prisma Client singleton.
- `lib/data.ts`: Database queries and vocabulary operations.

Language and Word have a one-to-many relationship. Deleting a language also deletes its associated words.

Each language has a unique slug. A word term must be unique within its language.

## API Documentation

Errors use this structure:

    {
      "error": {
        "code": "ERROR_CODE",
        "message": "A helpful error message."
      }
    }

Validation errors can also include a `fields` object with individual field messages.

`[slug]` represents a language such as `french`, `spanish`, or `japanese`. `[id]` represents a word ID.

### Available Routes

| Method | URL | Success | Errors |
|---|---|---|---|
| GET | `/api/languages/[slug]/words` | 200 | 404, 500 |
| POST | `/api/languages/[slug]/words` | 201 | 400, 404, 409, 422, 500 |
| GET | `/api/languages/[slug]/words/[id]` | 200 | 404, 500 |
| PUT | `/api/languages/[slug]/words/[id]` | 200 | 400, 404, 409, 422, 500 |
| DELETE | `/api/languages/[slug]/words/[id]` | 204 | 404, 500 |

### GET – Retrieve vocabulary

    curl.exe -i http://localhost:3000/api/languages/french/words

Retrieve one word:

    curl.exe -i http://localhost:3000/api/languages/french/words/1

### POST – Create a word

Request body:

    {
      "term": "Bonjour",
      "translation": "Hello",
      "exampleSentence": "Bonjour !"
    }

### PUT – Update a word

Request body:

    {
      "term": "Bonjour",
      "translation": "Good morning",
      "exampleSentence": "Bonjour, comment allez-vous ?"
    }

### DELETE – Remove a word

    curl.exe -i -X DELETE http://localhost:3000/api/languages/french/words/1

### HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | Successful retrieval or update |
| 201 | Word created |
| 204 | Word deleted |
| 400 | Invalid JSON |
| 404 | Language or word not found |
| 409 | Duplicate word |
| 422 | Validation failed |
| 500 | Internal server error |

## Client Components

- `components/vocabulary-list.tsx`: Fetches vocabulary and handles loading, errors, and empty states.
- `components/new-word-form.tsx`: Creates vocabulary words, displays validation errors, handles pending state, and refreshes the language page after saving.

## Technologies

- Next.js 16
- React
- TypeScript
- Tailwind CSS
- PostgreSQL 17
- Prisma ORM 7
- Docker Compose