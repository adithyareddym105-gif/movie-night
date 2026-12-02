"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type Props = {
  slug: string;
};

export default function NewWordForm({ slug }: Props) {
  const router = useRouter();

  const [term, setTerm] = useState("");
  const [translation, setTranslation] = useState("");
  const [exampleSentence, setExampleSentence] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");

    try {
      const response = await fetch(`/api/languages/${slug}/words`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ term, translation, exampleSentence }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result?.error?.message || "Could not save your word.");
      }

      router.push(`/languages/${slug}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div>
        <label htmlFor="term" className="mb-2 block text-sm font-semibold text-slate-700">
          Word or expression
        </label>
        <input
          id="term"
          name="term"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          required
          maxLength={100}
          placeholder="Enter the word"
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none focus:border-indigo-500"
        />
      </div>

      <div>
        <label htmlFor="translation" className="mb-2 block text-sm font-semibold text-slate-700">
          Translation
        </label>
        <input
          id="translation"
          name="translation"
          value={translation}
          onChange={(event) => setTranslation(event.target.value)}
          required
          maxLength={200}
          placeholder="Enter the meaning"
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none focus:border-indigo-500"
        />
      </div>

      <div>
        <label htmlFor="example" className="mb-2 block text-sm font-semibold text-slate-700">
          Example sentence
        </label>
        <textarea
          id="example"
          name="example"
          value={exampleSentence}
          onChange={(event) => setExampleSentence(event.target.value)}
          rows={3}
          maxLength={500}
          placeholder="Use the word in a sentence"
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none focus:border-indigo-500"
        />
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-300"
      >
        {pending ? "Saving word..." : "Save word"}
      </button>
    </form>
  );
}
