import { NextResponse, type NextRequest } from "next/server";
import { campaignRedirect } from "@/lib/campaign-path";

export function proxy(req: NextRequest) {
  const canonical = campaignRedirect(req.nextUrl.pathname);
  if (canonical) {
    const url = req.nextUrl.clone();
    url.pathname = canonical;
    return NextResponse.redirect(url, 308);
  }
  return NextResponse.next();
}

export const config = {
  // Skip API, Next internals and files with an extension.
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
