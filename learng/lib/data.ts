import "server-only";

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import languagesData from "@/data/languages.json";

export type Language = {
  id: string;
  name: string;
  slug: string;
  description: string;
  level: string;
};

export type Word = {
  id: string;
  term: string;
  translation: string;
  exampleSentence: string;
  createdAt: string;
  languageId: string;
};

export const languages = languagesData as Language[];

const wordsFilePath = path.join(process.cwd(), "data", "words.json");

export function getLanguage(slug: string) {
  return languages.find((language) => language.slug === slug);
}

export async function getAllWords(): Promise<Word[]> {
  const content = await readFile(wordsFilePath, "utf8");
  return JSON.parse(content) as Word[];
}

export async function getWordsByLanguage(languageId: string): Promise<Word[]> {
  const allWords = await getAllWords();
  return allWords.filter((word) => word.languageId === languageId);
}

export async function createWord(input: {
  term: string;
  translation: string;
  exampleSentence: string;
  languageId: string;
}): Promise<Word> {
  const allWords = await getAllWords();

  const highestId = allWords.reduce((highest, word) => {
    const numericId = Number(word.id);
    return Number.isInteger(numericId) ? Math.max(highest, numericId) : highest;
  }, 0);

  const newWord: Word = {
    id: String(highestId + 1),
    term: input.term,
    translation: input.translation,
    exampleSentence: input.exampleSentence,
    createdAt: new Date().toISOString().slice(0, 10),
    languageId: input.languageId,
  };

  await writeFile(
    wordsFilePath,
    `${JSON.stringify([...allWords, newWord], null, 2)}\n`,
    "utf8"
  );

  return newWord;
}
