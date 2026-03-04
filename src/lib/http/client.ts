import type { ApiResponse } from "@/lib/http/api-response";

export async function fetchApi<T>(input: string): Promise<ApiResponse<T>> {
  const response = await fetch(input, {
    headers: {
      Accept: "application/json",
    },
  });

  const json = (await response.json()) as ApiResponse<T>;
  return json;
}

export function unwrapApiResponse<T>(response: ApiResponse<T>) {
  if (!response.success) {
    throw new Error(response.error.message);
  }

  return {
    data: response.data,
    meta: response.meta,
  };
}
