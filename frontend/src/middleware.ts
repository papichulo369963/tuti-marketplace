import { NextResponse, type NextRequest } from "next/server";

// The landing page (served at /conoce/ in the hosted build) loads its files by
// relative path, so it must be opened with the final slash.
export function middleware(request: NextRequest) {
  if (request.nextUrl.pathname === "/conoce") {
    return NextResponse.redirect(new URL("/conoce/", request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/conoce"] };
