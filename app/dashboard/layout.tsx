"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { trpc } from "@/lib/trpc";
import { supabase } from "@/lib/supabase/client";
import { TopBar } from "@/components/topbar";
import { ErrorState, PageLoader } from "@/components/dashboard/PageKit";
import { RoleProvider } from "@/providers/RoleProvider";
import { NotificationProvider } from "@/features/notifications/NotificationProvider";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  // proxy.ts already turned signed-out visitors away; this covers a session
  // that ends while the app is open.
  const { data: auth, isLoading, isError, refetch } = trpc.auth.getSession.useQuery();
  const signedOut = !isLoading && !isError && !auth;

  useEffect(() => {
    if (signedOut) router.replace("/");
  }, [signedOut, router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace("/");
    queryClient.clear(); // don't show this account's data to the next one
  };

  if (isError) {
    return <div className="mx-auto max-w-xl px-4 py-24"><ErrorState title="Couldn't load your session" onRetry={() => refetch()} /></div>;
  }
  if (!auth) return <PageLoader />;

  return (
    <RoleProvider>
      <NotificationProvider>
        {/* clip, not hidden: hidden would create a scroll container and break sticky toolbars. */}
        <div className="flex min-h-screen flex-col overflow-x-clip bg-ia-bg">
          <TopBar onLogout={handleLogout} avatarUrl={auth.profile?.avatar_url} displayName={auth.profile?.full_name ?? ""} />
          <main className="w-full flex-1 pt-16">{children}</main>
        </div>
      </NotificationProvider>
    </RoleProvider>
  );
}
