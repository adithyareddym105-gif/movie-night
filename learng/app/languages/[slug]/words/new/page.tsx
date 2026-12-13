import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLanguage } from "@/lib/data";
import NewWordForm from "@/components/new-word-form";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const language = await getLanguage(slug);

  return {
    title: language ? `Add a ${language.name} word` : "Language not found",
  };
}

export default async function NewWordPage({ params }: Props) {
  const { slug } = await params;
  const language = await getLanguage(slug);

  if (!language) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <Link
          href={`/languages/${language.slug}`}
          className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
        >
          ← Back to {language.name}
        </Link>

        <h1 className="mt-5 text-3xl font-bold text-slate-900">
          Add a new word
        </h1>

        <p className="mt-2 text-slate-500">
          Add a word to your {language.name} vocabulary collection.
        </p>
      </div>

      <NewWordForm slug={language.slug} />
    </div>
  );
}