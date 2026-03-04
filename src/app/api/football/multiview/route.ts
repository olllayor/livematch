import { getFootballMultiviewPayload } from "@/lib/football/service";
import { parseMultiviewMatchesParam } from "@/lib/football/multiview";
import { jsonError, jsonSuccess } from "@/lib/http/api-response";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const matchIds = parseMultiviewMatchesParam(url.searchParams.get("matches"));

  try {
    const payload = await getFootballMultiviewPayload(matchIds);
    return jsonSuccess(payload.data, {
      cacheControl: "public, s-maxage=60, stale-while-revalidate=240",
      meta: payload.meta,
    });
  } catch (error) {
    return jsonError(error, {
      cacheControl: "public, s-maxage=60, stale-while-revalidate=240",
    });
  }
}
