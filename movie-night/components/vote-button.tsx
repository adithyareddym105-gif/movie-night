"use client";

import { useState } from "react";

export function VoteButton({ movieId }: { movieId: number }) {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function handleVote() {
    setPending(true);
    setMessage("");

    try {
      const response = await fetch("/api/votes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ movieId }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.error ?? "Could not submit vote.");
      } else {
        setMessage(`Thanks! ${data.count} votes now.`);
      }
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={handleVote}
        disabled={pending}
        className="rounded-md bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
      >
        {pending ? "Voting..." : "Vote for tonight"}
      </button>
      {message && <p className="mt-2 text-sm">{message}</p>}
    </div>
  );
}
