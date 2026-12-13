import { revalidatePath } from "next/cache";
import { apiError, readJson, serverError } from "@/lib/api";
import {
  deleteWord,
  getLanguage,
  getWordById,
  updateWord,
} from "@/lib/data";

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

function parseWordId(value: string): number | null {
  const id = Number(value);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return null;
  }

  return id;
}

export async function GET(
  _request: Request,
  context: RouteContext<"/api/languages/[slug]/words/[id]">
) {
  try {
    const { slug, id: rawId } = await context.params;
    const id = parseWordId(rawId);

    if (id === null) {
      return apiError(400, "INVALID_ID", "Word ID must be a positive integer.");
    }

    const language = await getLanguage(slug);

    if (!language) {
      return apiError(404, "LANGUAGE_NOT_FOUND", "Language not found.");
    }

    const word = await getWordById(id, language.id);

    if (!word) {
      return apiError(404, "WORD_NOT_FOUND", "Word not found.");
    }

    return Response.json({ data: word });
  } catch {
    return serverError();
  }
}

export async function PUT(
  request: Request,
  context: RouteContext<"/api/languages/[slug]/words/[id]">
) {
  try {
    const { slug, id: rawId } = await context.params;
    const id = parseWordId(rawId);

    if (id === null) {
      return apiError(400, "INVALID_ID", "Word ID must be a positive integer.");
    }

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

    const word = await updateWord(id, language.id, {
      term: (body.term as string).trim(),
      translation: (body.translation as string).trim(),
      exampleSentence:
        typeof body.exampleSentence === "string"
          ? body.exampleSentence.trim()
          : "",
    });

    if (!word) {
      return apiError(404, "WORD_NOT_FOUND", "Word not found.");
    }

    revalidatePath(`/languages/${language.slug}`);
    revalidatePath("/");
    revalidatePath("/languages");

    return Response.json({ data: word });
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

export async function DELETE(
  _request: Request,
  context: RouteContext<"/api/languages/[slug]/words/[id]">
) {
  try {
    const { slug, id: rawId } = await context.params;
    const id = parseWordId(rawId);

    if (id === null) {
      return apiError(400, "INVALID_ID", "Word ID must be a positive integer.");
    }

    const language = await getLanguage(slug);

    if (!language) {
      return apiError(404, "LANGUAGE_NOT_FOUND", "Language not found.");
    }

    const deleted = await deleteWord(id, language.id);

    if (!deleted) {
      return apiError(404, "WORD_NOT_FOUND", "Word not found.");
    }

    revalidatePath(`/languages/${language.slug}`);
    revalidatePath("/");
    revalidatePath("/languages");

    return new Response(null, { status: 204 });
  } catch (error) {
    if (getPrismaCode(error) === "P2003") {
      return apiError(404, "WORD_NOT_FOUND", "Word could not be deleted.");
    }

    return serverError();
  }
}