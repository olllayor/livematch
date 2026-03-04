import { getFootballLeaguesPayload } from "@/lib/football/service";
import { jsonError, jsonSuccess } from "@/lib/http/api-response";

export async function GET() {
  try {
    const payload = await getFootballLeaguesPayload();
    return jsonSuccess(payload.data, {
      cacheControl: "public, s-maxage=21600, stale-while-revalidate=21600",
      meta: payload.meta,
    });
  } catch (error) {
    return jsonError(error, {
      cacheControl: "public, s-maxage=300, stale-while-revalidate=300",
    });
  }
}
