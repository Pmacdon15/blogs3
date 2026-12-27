import type { Metadata } from "next";
import { PipelineTestButton } from "@/components/admin/pipeline-test-button";

export const metadata: Metadata = { title: "Pipeline test" };

/*
 * Sends a fake production error to test the Sentry → GitHub → Claude
 * auto-fix pipeline (docs/auto-fix-pipeline.md). Fully static; the server
 * action checks that the caller is an admin.
 */
export default function PipelineTestPage() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <header>
        <h1 className="font-semibold text-2xl text-ink tracking-tight">
          Auto-fix pipeline test
        </h1>
        <p className="mt-1 max-w-2xl text-muted text-sm">
          Each click sends a new error to Sentry. On production it should become
          a GitHub issue with the <code>claude</code> label, then a draft PR
          that adds the error&apos;s ID to{" "}
          <code>docs/pipeline-test-log.md</code>. Close or merge that PR, then
          resolve the issue in Sentry.
        </p>
      </header>
      <PipelineTestButton />
    </div>
  );
}
