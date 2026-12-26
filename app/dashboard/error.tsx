"use client";

import { useEffect } from "react";
import { ErrorState } from "@/components/dashboard/PageKit";

export default function DashboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="mx-auto max-w-xl px-4 py-24">
      <ErrorState title="Something went wrong" description="This page hit an unexpected error." onRetry={reset} />
    </div>
  );
}
