"use client";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SignUpPage() {
	const supabase = getBrowserSupabase();
	const router = useRouter();
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	async function handleSubmit(e: React.FormEvent) {
		e.preventDefault();
		setLoading(true);
		setError(null);
		const { error } = await supabase.auth.signUp({ email, password });
		setLoading(false);
		if (error) {
			setError(error.message);
		} else {
			router.push("/dashboard");
		}
	}

	return (
		<div className="min-h-screen flex items-center justify-center p-6">
			<form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4">
				<h1 className="text-2xl font-semibold text-center">
					Create account
				</h1>
				<input
					type="email"
					className="w-full border rounded px-3 py-2"
					placeholder="Email"
					value={email}
					onChange={(e) => setEmail(e.target.value)}
					required
				/>
				<input
					type="password"
					className="w-full border rounded px-3 py-2"
					placeholder="Password"
					value={password}
					onChange={(e) => setPassword(e.target.value)}
					required
				/>
				{error && <p className="text-red-600 text-sm">{error}</p>}
				<button
					type="submit"
					className="w-full bg-black text-white rounded px-4 py-2 disabled:opacity-50"
					disabled={loading}
				>
					{loading ? "Creating..." : "Sign Up"}
				</button>
				<p className="text-center text-sm">
					Have an account?{" "}
					<a href="/signin" className="underline">
						Sign in
					</a>
				</p>
			</form>
		</div>
	);
}
