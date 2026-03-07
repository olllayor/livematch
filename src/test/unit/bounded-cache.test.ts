import { BoundedTtlCache } from "@/lib/http/bounded-cache";

describe("BoundedTtlCache", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("evicts the oldest entry when the cache exceeds max size", () => {
    const cache = new BoundedTtlCache<string>(2, 1_000);

    cache.set("first", "a");
    cache.set("second", "b");
    cache.set("third", "c");

    expect(cache.get("first")).toBeNull();
    expect(cache.get("second")).toBe("b");
    expect(cache.get("third")).toBe("c");
  });

  it("expires stale entries after the TTL", () => {
    const cache = new BoundedTtlCache<string>(2, 1_000);

    cache.set("fixture", "payload");
    vi.advanceTimersByTime(1_001);

    expect(cache.get("fixture")).toBeNull();
  });
});
