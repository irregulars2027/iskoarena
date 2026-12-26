import { Suspense } from "react";
import MediaPage from "@/features/media/MediaPage";
import { PageLoader } from "@/components/dashboard/PageKit";

// Suspense is required because MediaPage reads the URL's search params.
export default function Page() {
  return (
    <Suspense fallback={<PageLoader text="Loading media" />}>
      <MediaPage />
    </Suspense>
  );
}
