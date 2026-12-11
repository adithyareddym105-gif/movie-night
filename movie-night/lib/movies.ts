import "server-only";
import { cache } from "react";
import { Prisma, type Review as ReviewRow } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export type Movie = {
  id: number;
  title: string;
  year: number;
  genre: string;
  minutes: number;
};

export type Vote = {
  movieId: number;
  count: number;
};

export type VoteResults = {
  votes: Vote[];
  countedAt: string;
};

export type Review = {
  id: number;
  movieId: number;
  author: string;
  rating: number;
  text: string;
  createdAt: string;
};

export type ReviewInput = Pick<Review, "author" | "rating" | "text">;

const LATENCY_MS = Number(process.env.DEMO_LATENCY_MS ?? 800);

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function toReview(row: ReviewRow): Review {
  return { ...row, createdAt: row.createdAt.toISOString() };
}

function hasCode(err: unknown, code: "P2025" | "P2003"): boolean {
  return err instanceof Prisma.PrismaClientKnownRequestError && err.code === code;
}

export async function getMovies(): Promise<Movie[]> {
  await wait(LATENCY_MS);
  return prisma.movie.findMany({ orderBy: { id: "asc" } });
}

export const getMovie = cache(async (id: number): Promise<Movie | undefined> => {
  await wait(LATENCY_MS);
  return (await prisma.movie.findUnique({ where: { id } })) ?? undefined;
});

export async function getVotes(): Promise<VoteResults> {
  await wait(LATENCY_MS);
  const votes = await prisma.vote.findMany({ orderBy: { movieId: "asc" } });
  return { votes, countedAt: new Date().toISOString() };
}

export function parseId(value: string): number | null {
  return /^[1-9]\d*$/.test(value) ? Number(value) : null;
}

export async function getReviews(movieId: number): Promise<Review[]> {
  const rows = await prisma.review.findMany({
    where: { movieId },
    orderBy: { createdAt: "asc" },
  });
  return rows.map(toReview);
}

export async function addVote(movieId: number): Promise<Vote | undefined> {
  try {
    return await prisma.vote.upsert({
      where: { movieId },
      create: { movieId, count: 1 },
      update: { count: { increment: 1 } },
    });
  } catch (err) {
    if (hasCode(err, "P2003")) return undefined;
    throw err;
  }
}

export async function createReview(
  movieId: number,
  input: ReviewInput,
): Promise<Review> {
  return toReview(await prisma.review.create({ data: { movieId, ...input } }));
}

export async function updateReview(
  movieId: number,
  reviewId: number,
  input: ReviewInput,
): Promise<Review | undefined> {
  try {
    return toReview(
      await prisma.review.update({
        where: { id: reviewId, movieId },
        data: input,
      }),
    );
  } catch (err) {
    if (hasCode(err, "P2025")) return undefined;
    throw err;
  }
}

export async function deleteReview(
  movieId: number,
  reviewId: number,
): Promise<boolean> {
  const { count } = await prisma.review.deleteMany({
    where: { id: reviewId, movieId },
  });
  return count === 1;
}
