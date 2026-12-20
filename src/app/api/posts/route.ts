import { cacheLife, cacheTag } from "next/cache";
import { dbListPublishedPosts, PAGE_SIZE } from "@/db/posts";
import { CACHE_TAGS } from "@/lib/cache/tags";
import { clientIp, createRateLimiter, tooManyRequests } from "@/lib/rate-limit";
import { type PostCursor, postCursorSchema } from "@/lib/schemas";
import type { PostPage } from "@/lib/types";

/** Browsers keep a page for a minute; the CDN serves it stale while it refreshes. */
const CACHE_CONTROL =
  "public, max-age=60, s-maxage=300, stale-while-revalidate=600";

/**
 * Pages per client IP per minute. A reader scrolling the home page loads a
 * page every few seconds at most; a script walking made-up cursors to skip
 * the CDN cache (each new cursor is a database call) does not.
 */
export const PAGES_RATE_LIMIT = createRateLimiter({
  limit: 120,
  windowMs: 60_000,
});

/** Cached per cursor; any post change clears every page. */
async function listPublishedPage(cursor: PostCursor): Promise<PostPage> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.publishedPosts);
  return dbListPublishedPosts(PAGE_SIZE, cursor);
}

/** GET /api/posts?before=<ISO date>&beforeId=<uuid> → the page after that post. */
export async function GET(request: Request) {
  const limit = PAGES_RATE_LIMIT.consume(clientIp(request));
  if (!limit.allowed) {
    return tooManyRequests(limit, {
      error: "Too many requests. Try again in a minute.",
    });
  }

  const params = new URL(request.url).searchParams;
  const parsed = postCursorSchema.safeParse({
    before: params.get("before") ?? undefined,
    beforeId: params.get("beforeId") ?? undefined,
  });
  if (!parsed.success) {
    return Response.json(
      { error: "Pass the cursor from the previous page." },
      { status: 400 },
    );
  }
  return Response.json(await listPublishedPage(parsed.data), {
    headers: { "Cache-Control": CACHE_CONTROL },
  });
}
