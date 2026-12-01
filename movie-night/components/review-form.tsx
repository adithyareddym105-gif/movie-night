"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type FieldErrors = Record<string, string>;

export function ReviewForm({ movieId }: { movieId: number }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [fields, setFields] = useState<FieldErrors>({});

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    setFields({});

    const formData = new FormData(event.currentTarget);

    const body = {
      author: formData.get("author"),
      rating: Number(formData.get("rating")),
      text: formData.get("text"),
    };

    try {
      const response = await fetch(`/api/movies/${movieId}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.error ?? "Could not submit review.");
        setFields(data.fields ?? {});
        return;
      }

      event.currentTarget.reset();
      setMessage("Review submitted successfully!");
      router.refresh();
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
      <h3 className="text-xl font-semibold">Write a review</h3>

      <div>
        <label htmlFor="author" className="block text-sm font-medium">
          Your name
        </label>
        <input
          id="author"
          name="author"
          type="text"
          required
          minLength={2}
          maxLength={40}
          className="mt-1 w-full rounded-md border border-zinc-300 p-2 text-black"
        />
        {fields.author && <p className="text-sm text-red-600">{fields.author}</p>}
      </div>

      <div>
        <label htmlFor="rating" className="block text-sm font-medium">
          Rating
        </label>
        <select
          id="rating"
          name="rating"
          required
          defaultValue="5"
          className="mt-1 rounded-md border border-zinc-300 p-2 text-black"
        >
          <option value="1">1 - Poor</option>
          <option value="2">2 - Fair</option>
          <option value="3">3 - Good</option>
          <option value="4">4 - Very good</option>
          <option value="5">5 - Excellent</option>
        </select>
        {fields.rating && <p className="text-sm text-red-600">{fields.rating}</p>}
      </div>

      <div>
        <label htmlFor="text" className="block text-sm font-medium">
          Your review
        </label>
        <textarea
          id="text"
          name="text"
          required
          minLength={10}
          maxLength={500}
          rows={4}
          className="mt-1 w-full rounded-md border border-zinc-300 p-2 text-black"
        />
        {fields.text && <p className="text-sm text-red-600">{fields.text}</p>}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
      >
        {pending ? "Sending..." : "Submit review"}
      </button>

      {message && <p className="text-sm">{message}</p>}
    </form>
  );
}
