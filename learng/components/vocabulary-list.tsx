"use client";

import { useEffect, useState } from "react";

type Word = {
  id: number;
  term: string;
  translation: string;
  exampleSentence: string;
  createdAt: string;
  languageId: number;
};

type Props = {
  slug: string;
};

export default function VocabularyList({ slug }: Props) {
  const [words, setWords] = useState<Word[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadWords() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`/api/languages/${slug}/words`);

        if (!response.ok) {
          const result = await response.json().catch(() => null);
          throw new Error(
            result?.error?.message || "Could not load vocabulary."
          );
        }

        const result = await response.json();

        if (!ignore) {
          setWords(result.data);
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err instanceof Error ? err.message : "Something went wrong."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadWords();

    return () => {
      ignore = true;
    };
  }, [slug]);

  if (loading) {
    return (
      <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500">
        Loading your vocabulary...
      </p>
    );
  }

  if (error) {
    return (
      <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
        {error}
      </p>
    );
  }

  if (words.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
        No words yet. Add your first word to get started.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-slate-600">
        {words.length} {words.length === 1 ? "word" : "words"} in your collection
      </p>

      {words.map((word) => (
        <article
          key={word.id}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                {word.term}
              </h3>
              <p className="mt-1 font-medium text-indigo-700">
                {word.translation}
              </p>
            </div>
            <time dateTime={word.createdAt} className="text-xs text-slate-400">
              Added {new Date(word.createdAt).toLocaleDateString()}
            </time>
          </div>

          {word.exampleSentence && (
            <p className="mt-4 rounded-xl bg-slate-50 p-3 text-sm italic text-slate-600">
              “{word.exampleSentence}”
            </p>
          )}
        </article>
      ))}
    </div>
  );
}