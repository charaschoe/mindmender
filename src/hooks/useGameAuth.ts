"use client";

import { useState, useEffect } from "react";
import { getBrowserSupabase } from "@/lib/supabase/client";

export const useGameAuth = () => {
	const [userId, setUserId] = useState<string | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<{
		type: "auth" | "network";
		message: string;
	} | null>(null);

	useEffect(() => {
		const fetchUser = async () => {
			try {
				setIsLoading(true);
				setError(null);
				const supabase = getBrowserSupabase();
				const { data, error: authError } =
					await supabase.auth.getUser();
				if (authError) throw authError;
				setUserId(data.user?.id ?? null);
			} catch (err) {
				const message =
					err instanceof Error ? err.message : "An error occurred";
				const type = message.toLowerCase().includes("auth")
					? "auth"
					: "network";
				setError({ type, message });
				setUserId(null);
			} finally {
				setIsLoading(false);
			}
		};

		fetchUser();
	}, []);

	return { userId, isLoading, error };
};
