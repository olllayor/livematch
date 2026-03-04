import { ZodError } from "zod";

export type ApiErrorCode =
  | "NOT_FOUND"
  | "UPSTREAM_UNAVAILABLE"
  | "UPSTREAM_INVALID"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR";

export class AppError extends Error {
  code: ApiErrorCode;
  status: number;
  details?: unknown;

  constructor(
    code: ApiErrorCode,
    message: string,
    status = 500,
    details?: unknown,
  ) {
    super(message);
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export function fromUpstreamStatus(status: number, message?: string) {
  if (status === 404) {
    return new AppError(
      "NOT_FOUND",
      message || "The requested upstream resource was not found.",
      404,
    );
  }

  if (status === 429) {
    return new AppError(
      "RATE_LIMITED",
      message || "Upstream rate limit exceeded.",
      429,
    );
  }

  if ([502, 503, 504].includes(status)) {
    return new AppError(
      "UPSTREAM_UNAVAILABLE",
      message || "The upstream provider is temporarily unavailable.",
      503,
    );
  }

  return new AppError(
    "INTERNAL_ERROR",
    message || "Unexpected upstream failure.",
    status,
  );
}

export function toAppError(error: unknown) {
  if (error instanceof AppError) {
    return error;
  }

  if (error instanceof ZodError) {
    return new AppError(
      "UPSTREAM_INVALID",
      "Upstream response did not match the expected contract.",
      502,
      error.flatten(),
    );
  }

  if (error instanceof Error) {
    return new AppError("INTERNAL_ERROR", error.message, 500);
  }

  return new AppError("INTERNAL_ERROR", "Unknown error", 500);
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}
