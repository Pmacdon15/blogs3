"use server";

import * as Sentry from "@sentry/nextjs";
import { NotAuthorizedError, requireAdminAction } from "@/lib/dal/auth";
import type { Result } from "@/lib/types";

/**
 * Sends a fake error to Sentry to test the auto-fix pipeline
 * (docs/auto-fix-pipeline.md). Admins only, because each test error starts a
 * Claude Code run. Every call gets its own ID and Sentry fingerprint, so it
 * is a new Sentry issue: Sentry → GitHub issue → Claude → draft PR.
 */
export async function sendPipelineTestError(): Promise<Result<{ id: string }>> {
  try {
    await requireAdminAction();
  } catch (error) {
    if (error instanceof NotAuthorizedError) {
      return { ok: false, error: error.message };
    }
    throw error;
  }

  const id = crypto.randomUUID().slice(0, 8);
  Sentry.captureException(
    new Error(
      `Pipeline test ${id}: sent on purpose from /admin/pipeline-test. To finish the test, add the line "- ${id}" to docs/pipeline-test-log.md.`,
    ),
    { fingerprint: ["pipeline-test", id], tags: { pipeline_test: id } },
  );
  // Serverless functions can stop once the response is sent; send it now.
  const sent = await Sentry.flush(5000);
  if (!sent) {
    return {
      ok: false,
      error: "Sentry didn't confirm the error. Is NEXT_PUBLIC_SENTRY_DSN set?",
    };
  }
  return { ok: true, data: { id } };
}
