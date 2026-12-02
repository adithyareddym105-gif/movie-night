import { revalidatePath } from "next/cache";
import { apiError, readJson, serverError } from "@/lib/api";
import { createWord, getLanguage, getWordsByLanguage } from "@/lib/data";

export async function GET(
  _request: Request,
  context: RouteContext<"/api/languages/[slug]/words">
) {
  try {
    const { slug } = await context.params;
    const language = getLanguage(slug);

    if (!language) {
      return apiError(404, "LANGUAGE_NOT_FOUND", "Language not found.");
    }

    const words = await getWordsByLanguage(language.id);

    return Response.json({ data: words });
  } catch {
    return serverError();
  }
}

export async function POST(
  request: Request,
  context: RouteContext<"/api/languages/[slug]/words">
) {
  try {
    const { slug } = await context.params;
    const language = getLanguage(slug);

    if (!language) {
      return apiError(404, "LANGUAGE_NOT_FOUND", "Language not found.");
    }

    const result = await readJson(request);

    if (result.error) {
      return result.error;
    }

    if (
      typeof result.data !== "object" ||
      result.data === null ||
      Array.isArray(result.data)
    ) {
      return apiError(422, "VALIDATION_ERROR", "A valid word object is required.");
    }

    const body = result.data as Record<string, unknown>;

    if (
      typeof body.term !== "string" ||
      typeof body.translation !== "string" ||
      (body.exampleSentence !== undefined &&
        typeof body.exampleSentence !== "string")
    ) {
      return apiError(
        422,
        "VALIDATION_ERROR",
        "Term, translation, and an optional example sentence must be text."
      );
    }

    const term = body.term.trim();
    const translation = body.translation.trim();
    const exampleSentence =
      typeof body.exampleSentence === "string"
        ? body.exampleSentence.trim()
        : "";

    if (
      term.length === 0 ||
      translation.length === 0 ||
      term.length > 100 ||
      translation.length > 200 ||
      exampleSentence.length > 500
    ) {
      return apiError(
        422,
        "VALIDATION_ERROR",
        "Term and translation are required. Please check the field lengths."
      );
    }

    const word = await createWord({
      term,
      translation,
      exampleSentence,
      languageId: language.id,
    });

    revalidatePath(`/languages/${language.slug}`);
    revalidatePath("/");
    revalidatePath("/languages");

    return Response.json({ data: word }, { status: 201 });
  } catch {
    return serverError();
  }
}
