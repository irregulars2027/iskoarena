import { Suspense } from "react";
import MatchesPage from "@/features/matches/MatchesPage";
import { PageLoader } from "@/components/dashboard/PageKit";

// Suspense is required because MatchesPage reads the URL's search params.
export default function Page() {
  return (
    <Suspense fallback={<PageLoader text="Loading matches" />}>
      <MatchesPage />
    </Suspense>
  );
}
