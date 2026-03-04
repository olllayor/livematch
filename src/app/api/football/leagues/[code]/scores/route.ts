import { getFootballLeagueScoresPayload } from "@/lib/football/service";
import { jsonError, jsonSuccess } from "@/lib/http/api-response";

type RouteContext = {
  params: Promise<{
    code: string;
  }>;
};

export async function GET(_request: Request, { params }: RouteContext) {
  const { code } = await params;

  try {
    const payload = await getFootballLeagueScoresPayload(code);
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
