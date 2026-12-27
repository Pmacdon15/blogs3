"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { sendPipelineTestError } from "@/lib/actions/pipeline-test";

type Outcome = Awaited<ReturnType<typeof sendPipelineTestError>>;

/** Sends one test error to Sentry per click. See /admin/pipeline-test. */
export function PipelineTestButton() {
  const [isPending, startTransition] = useTransition();
  const [outcome, setOutcome] = useState<Outcome | null>(null);

  return (
    <div className="flex flex-col gap-4">
      <Button
        className="w-fit"
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            setOutcome(await sendPipelineTestError());
          })
        }
        variant="danger"
      >
        {isPending ? "Sending…" : "Send test error"}
      </Button>
      {outcome?.ok && (
        <output className="block text-ink text-sm">
          Sent test error <strong>{outcome.data.id}</strong>. Watch Sentry, then
          GitHub issues and Actions for it.
        </output>
      )}
      {outcome && !outcome.ok && (
        <p className="text-red-700 text-sm" role="alert">
          {outcome.error}
        </p>
      )}
    </div>
  );
}
