"use client";
import { createBrowserClient } from "@supabase/ssr";

export function getBrowserSupabase() {
	if (typeof window === "undefined") {
		// Avoid instantiating during prerender
		return null as unknown as ReturnType<typeof createBrowserClient>;
	}
	
	// Use validated environment variables
	const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
	const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
	
	if (!supabaseUrl || !anonKey) {
		throw new Error("Supabase configuration is missing. Please check your environment variables.");
	}
	
	return createBrowserClient(supabaseUrl, anonKey);
}
