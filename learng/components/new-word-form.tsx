"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type Props = {
  slug: string;
};

type FieldErrors = {
  term?: string;
  translation?: string;
  exampleSentence?: string;
};

export default function NewWordForm({ slug }: Props) {
  const router = useRouter();

  const [term, setTerm] = useState("");
  const [translation, setTranslation] = useState("");
  const [exampleSentence, setExampleSentence] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    setFieldErrors({});

    try {
      const response = await fetch(`/api/languages/${slug}/words`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ term, translation, exampleSentence }),
      });

      const result = await response.json();

      if (!response.ok) {
        if (result?.error?.fields) {
          setFieldErrors(result.error.fields);
          setError(result.error.message || "Please correct the highlighted fields.");
          return;
        }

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
          onChange={(event) => {
            setTerm(event.target.value);
            setFieldErrors((previous) => ({ ...previous, term: undefined }));
          }}
          required
          maxLength={100}
          aria-invalid={Boolean(fieldErrors.term)}
          placeholder="Enter the word"
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none focus:border-indigo-500"
        />
        {fieldErrors.term && <p className="mt-1 text-sm text-red-600">{fieldErrors.term}</p>}
      </div>

      <div>
        <label htmlFor="translation" className="mb-2 block text-sm font-semibold text-slate-700">
          Translation
        </label>
        <input
          id="translation"
          name="translation"
          value={translation}
          onChange={(event) => {
            setTranslation(event.target.value);
            setFieldErrors((previous) => ({ ...previous, translation: undefined }));
          }}
          required
          maxLength={200}
          aria-invalid={Boolean(fieldErrors.translation)}
          placeholder="Enter the meaning"
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none focus:border-indigo-500"
        />
        {fieldErrors.translation && <p className="mt-1 text-sm text-red-600">{fieldErrors.translation}</p>}
      </div>

      <div>
        <label htmlFor="example" className="mb-2 block text-sm font-semibold text-slate-700">
          Example sentence
        </label>
        <textarea
          id="example"
          name="example"
          value={exampleSentence}
          onChange={(event) => {
            setExampleSentence(event.target.value);
            setFieldErrors((previous) => ({ ...previous, exampleSentence: undefined }));
          }}
          rows={3}
          maxLength={500}
          aria-invalid={Boolean(fieldErrors.exampleSentence)}
          placeholder="Use the word in a sentence"
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none focus:border-indigo-500"
        />
        {fieldErrors.exampleSentence && <p className="mt-1 text-sm text-red-600">{fieldErrors.exampleSentence}</p>}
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