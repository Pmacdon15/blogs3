import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/actions/pipeline-test", () => ({
  sendPipelineTestError: vi.fn(),
}));

import PipelineTestPage, {
  metadata,
} from "@/app/(admin)/admin/pipeline-test/page";

describe("pipeline test page", () => {
  it("explains the test and offers the button", () => {
    render(<PipelineTestPage />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Auto-fix pipeline test" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Send test error" }),
    ).toBeInTheDocument();
    expect(metadata.title).toBe("Pipeline test");
  });
});
