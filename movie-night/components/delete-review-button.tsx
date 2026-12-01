"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function DeleteReviewButton({
  movieId,
  reviewId,
}: {
  movieId: number;
  reviewId: number;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function handleDelete() {
    setPending(true);
    setMessage("");

    try {
      const response = await fetch(
        `/api/movies/${movieId}/reviews/${reviewId}`,
        { method: "DELETE" },
      );

      if (response.status === 204) {
        router.refresh();
      } else {
        const data = await response.json();
        setMessage(data.error ?? "Could not delete review.");
      }
    } catch {
      setMessage("Something went wrong.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mt-2">
      <button
        type="button"
        onClick={handleDelete}
        disabled={pending}
        className="text-sm text-red-600 underline disabled:opacity-50"
      >
        {pending ? "Deleting..." : "Delete review"}
      </button>
      {message && <p className="text-sm text-red-600">{message}</p>}
    </div>
  );
}
