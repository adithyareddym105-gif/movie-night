import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLanguages, getLanguage } from "@/lib/data";
import VocabularyList from "@/components/vocabulary-list";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const languages = await getLanguages();

  return languages.map((language) => ({
    slug: language.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const language = await getLanguage(slug);

  if (!language) {
    return { title: "Language not found" };
  }

  return {
    title: language.name,
    description: `Explore your ${language.name} vocabulary collection.`,
  };
}

export default async function LanguagePage({ params }: Props) {
  const { slug } = await params;
  const language = await getLanguage(slug);

  if (!language) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <Link
        href="/languages"
        className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
      >
        ← Back to languages
      </Link>

      <section className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
              Language collection
            </p>
            <h1 className="mt-2 text-4xl font-bold text-slate-900">
              {language.name}
            </h1>
            <p className="mt-3 text-slate-500">{language.description}</p>
          </div>
          <span className="rounded-full bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700">
            Level {language.level}
          </span>
        </div>
      </section>

      <section>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">My vocabulary</h2>
          <Link
            href={`/languages/${language.slug}/words/new`}
            className="rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            + Add a word
          </Link>
        </div>

        <VocabularyList slug={language.slug} />
      </section>
    </div>
  );
}