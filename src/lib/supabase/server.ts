import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

export async function getServerSupabase() {
	const cookieStore = await cookies();
	const supabase = createServerClient(
		process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
		process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
		{
			cookies: {
				async get(name: string) {
					return cookieStore.get(name)?.value;
				},
				async set(
					name: string,
					value: string,
					options: Record<string, unknown>
				) {
					cookieStore.set({ 
						name, 
						value, 
						...options,
						httpOnly: true,
						secure: process.env.NODE_ENV === 'production',
						sameSite: 'lax'
					});
				},
				async remove(name: string, options: Record<string, unknown>) {
					cookieStore.set({ 
						name, 
						value: "", 
						...options, 
						maxAge: 0,
						httpOnly: true,
						secure: process.env.NODE_ENV === 'production',
						sameSite: 'lax'
					});
				},
			},
		}
	);
	return supabase;
}
