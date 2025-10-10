"use client";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import GlassCard from "@/components/GlassCard";
import { sanitizeHtml, isValidEmail, validatePassword } from "@/lib/security";

export const dynamic = "force-dynamic";

export default function SignUpPage() {
	const supabase = useMemo(() => getBrowserSupabase(), []);
	const router = useRouter();
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	// Use centralized sanitization
	const sanitizeErrorMessage = sanitizeHtml;

	async function handleSubmit(e: React.FormEvent) {
		e.preventDefault();
		setLoading(true);
		setError(null);

		// Enhanced client-side validation
		if (!isValidEmail(email)) {
			setError("Please enter a valid email address");
			setLoading(false);
			return;
		}

		const passwordValidation = validatePassword(password);
		if (!passwordValidation.isValid) {
			setError(passwordValidation.errors[0]);
			setLoading(false);
			return;
		}

		const { error } = await supabase.auth.signUp({ email, password });
		setLoading(false);
		if (error) {
			// Provide more user-friendly error messages
			let errorMessage = error.message;
			if (error.message.includes("Email address") && error.message.includes("invalid")) {
				errorMessage = "Please enter a valid email address (e.g., user@example.com)";
			} else if (error.message.includes("Password")) {
				errorMessage = "Password must be at least 8 characters and include uppercase, lowercase, and numbers";
			} else if (error.message.includes("already registered")) {
				errorMessage = "An account with this email already exists. Please sign in instead.";
			}
			setError(sanitizeErrorMessage(errorMessage));
		} else {
			router.push("/dashboard");
		}
	}

	return (
		<div className="min-h-screen flex items-center justify-center p-6">
			<GlassCard className="w-full max-w-md p-8">
				<form onSubmit={handleSubmit} className="space-y-6">
					<div className="text-center">
						<div className="text-4xl mb-4">🚀</div>
						<h1 className="text-3xl font-bold text-white mb-2">
							Join MindMender
						</h1>
						<p className="text-white/70">
							Start your brain training journey today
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
							placeholder="Password (min. 8 characters)"
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							required
							minLength={8}
							autoComplete="new-password"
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
						{loading ? "Creating..." : "Sign Up"}
					</button>

					<p className="text-center text-white/70">
						Have an account?{" "}
						<a
							href="/signin"
							className="text-white hover:underline"
						>
							Sign in
						</a>
					</p>
				</form>
			</GlassCard>
		</div>
	);
}
