import { Suspense } from "react";
import TeamsPage from "@/features/teams/TeamsPage";
import { PageLoader } from "@/components/dashboard/PageKit";

// Suspense is required because TeamsPage reads the URL's search params.
export default function Page() {
  return (
    <Suspense fallback={<PageLoader text="Loading colleges" />}>
      <TeamsPage />
    </Suspense>
  );
}
