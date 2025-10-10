"use client";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import GlassCard from "@/components/GlassCard";
import { sanitizeHtml, isValidEmail } from "@/lib/security";

export const dynamic = "force-dynamic";

export default function SignInPage() {
	const supabase = useMemo(() => getBrowserSupabase(), []);
	const router = useRouter();
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	// Get redirect URL from query params
	const redirectTo = typeof window !== 'undefined' 
		? new URLSearchParams(window.location.search).get('redirectTo') 
		: null;

	// Use centralized sanitization
	const sanitizeErrorMessage = sanitizeHtml;

	async function handleSubmit(e: React.FormEvent) {
		e.preventDefault();
		setLoading(true);
		setError(null);

		// Basic email validation
		if (!isValidEmail(email)) {
			setError("Please enter a valid email address");
			setLoading(false);
			return;
		}

		const { error } = await supabase.auth.signInWithPassword({
			email,
			password,
		});
		setLoading(false);
		if (error) {
			setError(sanitizeErrorMessage(error.message));
		} else {
			router.push(redirectTo || "/dashboard");
		}
	}

	return (
		<div className="min-h-screen flex items-center justify-center p-6">
			<GlassCard className="w-full max-w-md p-8">
				<form onSubmit={handleSubmit} className="space-y-6">
					<div className="text-center">
						<div className="text-4xl mb-4">🧠</div>
						<h1 className="text-3xl font-bold text-white mb-2">
							Welcome Back
						</h1>
						<p className="text-white/70">
							Sign in to continue your brain training
						</p>
					</div>

					<div className="space-y-4">
						<input
							type="email"
							className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/30"
							placeholder="Email"
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							required
							autoComplete="email"
						/>
						<input
							type="password"
							className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/30"
							placeholder="Password"
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							required
							autoComplete="current-password"
						/>
					</div>

					{error && (
						<div className="p-3 bg-red-500/20 border border-red-500/30 rounded-xl">
							<p className="text-red-300 text-sm">{error}</p>
						</div>
					)}

					<button
						type="submit"
						className="w-full bg-white/20 text-white rounded-xl px-4 py-3 font-semibold hover:bg-white/30 transition-colors disabled:opacity-50"
						disabled={loading}
					>
						{loading ? "Signing in..." : "Sign In"}
					</button>

					<p className="text-center text-white/70">
						No account?{" "}
						<a
							href="/signup"
							className="text-white hover:underline"
						>
							Sign up
						</a>
					</p>
				</form>
			</GlassCard>
		</div>
	);
}
