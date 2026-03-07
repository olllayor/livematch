import { NextResponse } from "next/server";

import { AppError, toAppError } from "@/lib/http/errors";

export type ApiMeta = {
  generatedAt: string;
  stale: boolean;
  degraded: boolean;
  upstreamLastUpdated?: string;
  filteredFixtures?: number;
  warnings?: string[];
};

export type ApiResponse<T> =
  | {
      success: true;
      data: T;
      meta: ApiMeta;
    }
  | {
      success: false;
      error: {
        code: AppError["code"];
        message: string;
      };
      meta: ApiMeta;
    };

export type ServiceResult<T> = {
  data: T;
  meta: ApiMeta;
};

export function buildMeta(meta?: Partial<ApiMeta>): ApiMeta {
  return {
    generatedAt: new Date().toISOString(),
    stale: false,
    degraded: false,
    ...meta,
  };
}

export function successEnvelope<T>(
  data: T,
  meta?: Partial<ApiMeta>,
): ApiResponse<T> {
  return {
    success: true,
    data,
    meta: buildMeta(meta),
  };
}

export function errorEnvelope(
  error: unknown,
  meta?: Partial<ApiMeta>,
): ApiResponse<never> {
  const appError = toAppError(error);

  return {
    success: false,
    error: {
      code: appError.code,
      message: appError.message,
    },
    meta: buildMeta(meta),
  };
}

export function jsonSuccess<T>(
  data: T,
  options?: {
    status?: number;
    cacheControl?: string;
    meta?: Partial<ApiMeta>;
  },
) {
  const response = NextResponse.json(successEnvelope(data, options?.meta), {
    status: options?.status ?? 200,
  });

  if (options?.cacheControl) {
    response.headers.set("Cache-Control", options.cacheControl);
  }

  return response;
}

export function jsonError(
  error: unknown,
  options?: {
    status?: number;
    cacheControl?: string;
    meta?: Partial<ApiMeta>;
  },
) {
  const appError = toAppError(error);
  const response = NextResponse.json(errorEnvelope(appError, options?.meta), {
    status: options?.status ?? appError.status,
  });

  if (options?.cacheControl) {
    response.headers.set("Cache-Control", options.cacheControl);
  }

  return response;
}
