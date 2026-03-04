import { getUpstreamHealthPayload } from "@/lib/football/service";
import { jsonSuccess } from "@/lib/http/api-response";

export async function GET() {
  const payload = await getUpstreamHealthPayload();

  return jsonSuccess(payload, {
    status: payload.healthy ? 200 : 503,
    cacheControl: "no-store",
  });
}
