import "server-only";

import { prisma } from "@/lib/prisma";

export type Language = {
  id: number;
  name: string;
  slug: string;
  description: string;
  level: string;
};

export type Word = {
  id: number;
  term: string;
  translation: string;
  exampleSentence: string;
  createdAt: Date;
  languageId: number;
};

export async function getLanguages(): Promise<Language[]> {
  return prisma.language.findMany({
    orderBy: { id: "asc" },
  });
}

export async function getLanguage(
  slug: string
): Promise<Language | null> {
  return prisma.language.findUnique({
    where: { slug },
  });
}

export async function getAllWords(): Promise<Word[]> {
  return prisma.word.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export async function getWordsByLanguage(
  languageId: number
): Promise<Word[]> {
  return prisma.word.findMany({
    where: { languageId },
    orderBy: { createdAt: "desc" },
  });
}

export async function getWordById(
  id: number,
  languageId: number
): Promise<Word | null> {
  return prisma.word.findFirst({
    where: { id, languageId },
  });
}

export async function createWord(input: {
  term: string;
  translation: string;
  exampleSentence: string;
  languageId: number;
}): Promise<Word> {
  return prisma.word.create({
    data: input,
  });
}

export async function updateWord(
  id: number,
  languageId: number,
  input: {
    term: string;
    translation: string;
    exampleSentence: string;
  }
): Promise<Word | null> {
  try {
    return await prisma.word.update({
      where: { id, languageId },
      data: input,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "P2025"
    ) {
      return null;
    }

    throw error;
  }
}

export async function deleteWord(
  id: number,
  languageId: number
): Promise<boolean> {
  try {
    await prisma.word.delete({
      where: { id, languageId },
    });

    return true;
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "P2025"
    ) {
      return false;
    }

    throw error;
  }
}