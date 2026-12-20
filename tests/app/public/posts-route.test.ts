import { describe, expect, it, vi } from "vitest";
import { makeSummary } from "./fixtures";

const mocks = vi.hoisted(() => ({
  dbListPublishedPosts: vi.fn(),
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
}));

vi.mock("@/db/posts", () => ({
  dbListPublishedPosts: mocks.dbListPublishedPosts,
  PAGE_SIZE: 12,
}));
vi.mock("next/cache", () => ({
  cacheLife: mocks.cacheLife,
  cacheTag: mocks.cacheTag,
}));

import { GET, PAGES_RATE_LIMIT } from "@/app/api/posts/route";

const get = (query: string) =>
  GET(new Request(`http://localhost/api/posts${query}`));

const cursor = {
  before: "2026-11-19T10:00:00.000Z",
  beforeId: "00000000-0000-4000-8000-000000000000",
};

describe("GET /api/posts", () => {
  it("returns the cached page after the cursor", async () => {
    const page = { posts: [makeSummary()], nextCursor: null };
    mocks.dbListPublishedPosts.mockResolvedValue(page);
    const response = await get(`?${new URLSearchParams(cursor)}`);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(page);
    expect(response.headers.get("Cache-Control")).toContain("s-maxage=300");
    expect(mocks.dbListPublishedPosts).toHaveBeenCalledWith(12, cursor);
    expect(mocks.cacheLife).toHaveBeenCalledWith("minutes");
    expect(mocks.cacheTag).toHaveBeenCalledWith("posts:published");
  });

  it.each([
    "",
    `?before=${cursor.before}`,
    `?before=yesterday&beforeId=${cursor.beforeId}`,
    `?before=${cursor.before}&beforeId=p1`,
  ])("rejects a missing or malformed cursor (%s)", async (query) => {
    const response = await get(query);
    expect(response.status).toBe(400);
    expect(mocks.dbListPublishedPosts).not.toHaveBeenCalled();
  });

  it("limits each client IP to 120 pages a minute", async () => {
    mocks.dbListPublishedPosts.mockResolvedValue({
      posts: [],
      nextCursor: null,
    });
    const url = `http://localhost/api/posts?${new URLSearchParams(cursor)}`;
    const from = (ip: string) =>
      GET(new Request(url, { headers: { "x-real-ip": ip } }));
    for (let i = 0; i < 120; i++) {
      expect((await from("9.9.9.9")).status).toBe(200);
    }
    const limited = await from("9.9.9.9");
    expect(limited.status).toBe(429);
    expect(limited.headers.get("Cache-Control")).toBe("no-store");
    expect(Number(limited.headers.get("Retry-After"))).toBeGreaterThan(0);
    expect(await limited.json()).toEqual({
      error: "Too many requests. Try again in a minute.",
    });
    expect((await from("8.8.8.8")).status).toBe(200);
    expect(PAGES_RATE_LIMIT.peek("9.9.9.9").allowed).toBe(false);
  });
});
