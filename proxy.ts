import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Refreshes the Supabase session cookie and gates /dashboard before any
// protected markup is served.
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // /auth/confirm must work without a session: it creates one from the
  // token in the email link.
  if (pathname.startsWith("/auth/confirm")) return NextResponse.next();

  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // getUser() validates the token with Supabase; getSession() would not.
  const { data: { user } } = await supabase.auth.getUser();

  if (!user && pathname.startsWith("/dashboard")) {
    const redirect = NextResponse.redirect(new URL("/", request.url));
    // Keep refreshed or cleared auth cookies on the redirect as well.
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  }

  return response;
}

export const config = {
  matcher: [
    // Everything except Next internals and static files from /public.
    "/((?!_next/static|_next/image|.*\\.(?:ico|png|jpe?g|webp|avif|gif|svg|woff2?|txt|xml|csv|mp4)$).*)",
  ],
};
