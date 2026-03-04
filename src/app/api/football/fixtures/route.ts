import { getFootballFixturesPayload } from "@/lib/football/service";
import { jsonError, jsonSuccess } from "@/lib/http/api-response";

export async function GET() {
  try {
    const payload = await getFootballFixturesPayload();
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
