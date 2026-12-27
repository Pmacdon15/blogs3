import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

const send = vi.hoisted(() => vi.fn());
vi.mock("@/lib/actions/pipeline-test", () => ({
  sendPipelineTestError: send,
}));

import { PipelineTestButton } from "@/components/admin/pipeline-test-button";

describe("PipelineTestButton", () => {
  it("shows the test error's ID once it's sent", async () => {
    send.mockResolvedValueOnce({ ok: true, data: { id: "abcd1234" } });
    render(<PipelineTestButton />);
    await userEvent.click(
      screen.getByRole("button", { name: "Send test error" }),
    );
    expect(await screen.findByRole("status")).toHaveTextContent("abcd1234");
    expect(send).toHaveBeenCalledOnce();
  });

  it("shows why nothing was sent", async () => {
    send.mockResolvedValueOnce({ ok: false, error: "Not allowed." });
    render(<PipelineTestButton />);
    await userEvent.click(
      screen.getByRole("button", { name: "Send test error" }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent("Not allowed.");
  });
});
