# Learng – Language Learning App

A language-learning application built with Next.js, React, and TypeScript. Users can explore languages, view vocabulary, and add words with translations and example sentences.

## Getting Started

Install dependencies:

    npm install

Start the development server:

    npm run dev

Open http://localhost:3000.

Build the project:

    npm run build

## Data Layer

Application data is stored in JSON files inside `data/`. The server-only data layer in `lib/data.ts` reads and writes vocabulary data. Server Components use the data layer directly instead of calling their own API.

## API Documentation

All errors use this JSON structure:

    {
      "error": {
        "code": "ERROR_CODE",
        "message": "A helpful error message."
      }
    }

### Available Routes

| Method | URL | Body | Success | Errors |
|---|---|---|---|---|
| GET | `/api/languages/[slug]/words` | None | 200 | 404, 500 |
| POST | `/api/languages/[slug]/words` | JSON word object | 201 | 400, 404, 422, 500 |

`[slug]` represents a language such as `french`, `spanish`, or `japanese`.

### GET – Retrieve vocabulary

Returns all words belonging to the selected language.

Example:

    curl.exe -i http://localhost:3000/api/languages/french/words

### POST – Create a vocabulary word

Request body:

    {
      "term": "Bonjour",
      "translation": "Hello",
      "exampleSentence": "Bonjour !"
    }

Example:

    curl.exe -i -X POST http://localhost:3000/api/languages/french/words -H "Content-Type: application/json" -d "{\"term\":\"Bonjour\",\"translation\":\"Hello\",\"exampleSentence\":\"Bonjour !\"}"

### HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | Vocabulary retrieved |
| 201 | Word created |
| 400 | Invalid JSON |
| 404 | Language not found |
| 422 | Validation failed |
| 500 | Internal server error |

## Client Components

- `components/vocabulary-list.tsx`: Calls the GET route and handles loading, errors, and empty states.
- `components/new-word-form.tsx`: Calls the POST route, handles errors, and refreshes the collection after saving.

## Technologies

- Next.js
- React
- TypeScript
- Tailwind CSS
- JSON file-based storage
