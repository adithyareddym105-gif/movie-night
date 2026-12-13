import { revalidatePath } from "next/cache";
import { apiError, readJson, serverError } from "@/lib/api";
import { createWord, getLanguage, getWordsByLanguage } from "@/lib/data";

function getPrismaCode(error: unknown): string | undefined {
  if (
    error instanceof Error &&
    "code" in error &&
    typeof error.code === "string"
  ) {
    return error.code;
  }

  return undefined;
}

export async function GET(
  _request: Request,
  context: RouteContext<"/api/languages/[slug]/words">
) {
  try {
    const { slug } = await context.params;
    const language = await getLanguage(slug);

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
    const language = await getLanguage(slug);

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
    const errors: Record<string, string> = {};

    if (typeof body.term !== "string" || body.term.trim().length === 0) {
      errors.term = "Term is required.";
    } else if (body.term.trim().length > 100) {
      errors.term = "Term must be 100 characters or fewer.";
    }

    if (
      typeof body.translation !== "string" ||
      body.translation.trim().length === 0
    ) {
      errors.translation = "Translation is required.";
    } else if (body.translation.trim().length > 200) {
      errors.translation = "Translation must be 200 characters or fewer.";
    }

    if (body.exampleSentence !== undefined) {
      if (typeof body.exampleSentence !== "string") {
        errors.exampleSentence = "Example sentence must be text.";
      } else if (body.exampleSentence.trim().length > 500) {
        errors.exampleSentence = "Example sentence must be 500 characters or fewer.";
      }
    }

    if (Object.keys(errors).length > 0) {
      return Response.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Please correct the highlighted fields.",
            fields: errors,
          },
        },
        { status: 422 }
      );
    }

    const word = await createWord({
      term: (body.term as string).trim(),
      translation: (body.translation as string).trim(),
      exampleSentence:
        typeof body.exampleSentence === "string"
          ? body.exampleSentence.trim()
          : "",
      languageId: language.id,
    });

    revalidatePath(`/languages/${language.slug}`);
    revalidatePath("/");
    revalidatePath("/languages");

    return Response.json({ data: word }, { status: 201 });
  } catch (error) {
    const code = getPrismaCode(error);

    if (code === "P2002") {
      return apiError(409, "WORD_ALREADY_EXISTS", "This word already exists in this language.");
    }

    if (code === "P2003") {
      return apiError(404, "LANGUAGE_NOT_FOUND", "The language no longer exists.");
    }

    return serverError();
  }
}