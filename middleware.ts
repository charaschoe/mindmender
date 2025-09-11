import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
	// Add simple cache control and could extend with Supabase refresh if needed
	const response = NextResponse.next();
	response.headers.set("Cache-Control", "no-store");
	return response;
}

export const config = {
	matcher: ["/dashboard/:path*", "/games/:path*"],
};
