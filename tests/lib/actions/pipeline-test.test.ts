import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({
  requireAdminAction: vi.fn(),
  captureException: vi.fn(),
  flush: vi.fn(),
}));

vi.mock("@/lib/dal/auth", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/dal/auth")>()),
  requireAdminAction: m.requireAdminAction,
}));
vi.mock("@sentry/nextjs", () => ({
  captureException: m.captureException,
  flush: m.flush,
}));

import { sendPipelineTestError } from "@/lib/actions/pipeline-test";
import { NotAuthorizedError } from "@/lib/dal/auth";

beforeEach(() => {
  m.requireAdminAction.mockResolvedValue("user_1");
});

describe("sendPipelineTestError", () => {
  it("refuses anyone who isn't an admin", async () => {
    m.requireAdminAction.mockRejectedValueOnce(new NotAuthorizedError());
    await expect(sendPipelineTestError()).resolves.toEqual({
      ok: false,
      error: "You don't have permission to edit posts.",
    });
    expect(m.captureException).not.toHaveBeenCalled();
  });

  it("rethrows unexpected auth failures", async () => {
    m.requireAdminAction.mockRejectedValueOnce(new Error("clerk down"));
    await expect(sendPipelineTestError()).rejects.toThrow("clerk down");
    expect(m.captureException).not.toHaveBeenCalled();
  });

  it("sends a uniquely fingerprinted test error and returns its ID", async () => {
    m.flush.mockResolvedValueOnce(true);
    const result = await sendPipelineTestError();
    expect(result.ok).toBe(true);
    const id = result.ok ? result.data.id : "";
    expect(id).toMatch(/^[0-9a-f]{8}$/);
    const [error, hint] = m.captureException.mock.calls[0];
    expect(error.message).toMatch(new RegExp(`^Pipeline test ${id}:`));
    expect(error.message).toContain(`"- ${id}"`);
    expect(hint).toEqual({
      fingerprint: ["pipeline-test", id],
      tags: { pipeline_test: id },
    });
    expect(m.flush).toHaveBeenCalledWith(5000);
  });

  it("says so when Sentry doesn't confirm the error", async () => {
    m.flush.mockResolvedValueOnce(false);
    await expect(sendPipelineTestError()).resolves.toEqual({
      ok: false,
      error: expect.stringContaining("NEXT_PUBLIC_SENTRY_DSN"),
    });
  });
});
