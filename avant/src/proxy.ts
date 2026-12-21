import { NextResponse, type NextRequest } from "next/server";

/**
 * Campaign links may use uppercase or underscore variants (/ACTIVE_JOBS, /Client-Brief).
 * Redirect them permanently to the canonical lowercase, hyphenated routes.
 */
const CANONICAL = new Set(["/active-jobs", "/client-brief", "/archive", "/readme"]);

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const normalized = pathname.toLowerCase().replace(/_/g, "-").replace(/\/+$/, "") || "/";
  if (normalized !== pathname && CANONICAL.has(normalized)) {
    const url = req.nextUrl.clone();
    url.pathname = normalized;
    return NextResponse.redirect(url, 308);
  }
  return NextResponse.next();
}

export const config = {
  // Skip API, Next internals and files with an extension.
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
