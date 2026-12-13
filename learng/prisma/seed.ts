import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const adapter = new PrismaPg(process.env.DATABASE_URL!);
const prisma = new PrismaClient({ adapter });

async function main() {
  const languages = [
    {
      id: 1,
      name: "French",
      slug: "french",
      description: "Build confidence in everyday French.",
      level: "B2",
    },
    {
      id: 2,
      name: "Spanish",
      slug: "spanish",
      description: "Learn useful Spanish words and expressions.",
      level: "A1",
    },
    {
      id: 3,
      name: "Japanese",
      slug: "japanese",
      description: "Start learning Japanese vocabulary.",
      level: "Beginner",
    },
  ];

  for (const language of languages) {
    await prisma.language.upsert({
      where: { id: language.id },
      update: language,
      create: language,
    });
  }

  const words = [
    {
      id: 1,
      term: "Bonjour",
      translation: "Hello",
      exampleSentence: "Bonjour, comment allez-vous ?",
      createdAt: new Date("2026-11-01"),
      languageId: 1,
    },
    {
      id: 2,
      term: "Merci",
      translation: "Thank you",
      exampleSentence: "Merci beaucoup pour votre aide.",
      createdAt: new Date("2026-11-02"),
      languageId: 1,
    },
    {
      id: 3,
      term: "Maison",
      translation: "House",
      exampleSentence: "Ma maison est près de l'école.",
      createdAt: new Date("2026-11-03"),
      languageId: 1,
    },
    {
      id: 4,
      term: "Hola",
      translation: "Hello",
      exampleSentence: "Hola, ¿cómo estás?",
      createdAt: new Date("2026-11-01"),
      languageId: 2,
    },
    {
      id: 5,
      term: "Gracias",
      translation: "Thank you",
      exampleSentence: "Muchas gracias por todo.",
      createdAt: new Date("2026-11-02"),
      languageId: 2,
    },
    {
      id: 6,
      term: "こんにちは",
      translation: "Hello",
      exampleSentence: "こんにちは、元気ですか？",
      createdAt: new Date("2026-11-01"),
      languageId: 3,
    },
  ];

  for (const word of words) {
    await prisma.word.upsert({
      where: { id: word.id },
      update: word,
      create: word,
    });
  }

  await prisma.$executeRaw`SELECT setval(pg_get_serial_sequence('"Language"', 'id'), (SELECT MAX(id) FROM "Language"))`;
  await prisma.$executeRaw`SELECT setval(pg_get_serial_sequence('"Word"', 'id'), (SELECT MAX(id) FROM "Word"))`;

  console.log("Seeded 3 languages and 6 words.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });