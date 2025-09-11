"use client";
import { createBrowserClient } from "@supabase/ssr";

export function getBrowserSupabase() {
	if (typeof window === "undefined") {
		// Avoid instantiating during prerender
		return null as unknown as ReturnType<typeof createBrowserClient>;
	}
	return createBrowserClient(
		process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
		process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ""
	);
}
