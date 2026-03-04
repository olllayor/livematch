import { z } from "zod";

import { fromUpstreamStatus, toAppError } from "@/lib/http/errors";

describe("error mapping", () => {
  it("maps not found upstream errors", () => {
    const error = fromUpstreamStatus(404, "missing");

    expect(error.code).toBe("NOT_FOUND");
    expect(error.status).toBe(404);
  });

  it("maps upstream unavailability", () => {
    const error = fromUpstreamStatus(503, "down");

    expect(error.code).toBe("UPSTREAM_UNAVAILABLE");
    expect(error.status).toBe(503);
  });

  it("maps zod errors to upstream invalid", () => {
    const result = z.object({ id: z.string() }).safeParse({ id: 42 });

    if (result.success) {
      throw new Error("Expected parse to fail");
    }

    const error = toAppError(result.error);
    expect(error.code).toBe("UPSTREAM_INVALID");
    expect(error.status).toBe(502);
  });
});
