export function apiError(
  status: number,
  code: string,
  message: string
): Response {
  return Response.json(
    {
      error: {
        code,
        message,
      },
    },
    { status }
  );
}

export async function readJson(
  request: Request
): Promise<
  | { data: unknown; error: null }
  | { data: null; error: Response }
> {
  try {
    const data: unknown = await request.json();
    return { data, error: null };
  } catch {
    return {
      data: null,
      error: apiError(400, "INVALID_JSON", "Request body must be valid JSON."),
    };
  }
}

export function serverError(): Response {
  return apiError(
    500,
    "INTERNAL_SERVER_ERROR",
    "Something went wrong. Please try again."
  );
}
