"use client";
import { useEffect, useMemo, useState } from "react";
import { createDailyRandom } from "@/lib/prng";
import { getBrowserSupabase } from "@/lib/supabase/client";

export default function AttentionGridPage() {
	const supabase = getBrowserSupabase();
	const [userId, setUserId] = useState<string | null>(null);
	useEffect(() => {
		supabase.auth
			.getUser()
			.then(({ data }) => setUserId(data.user?.id ?? null));
	}, [supabase]);
	const rand = useMemo(() => createDailyRandom(userId), [userId]);

	const [size] = useState(5); // 5x5 grid
	const [targets, setTargets] = useState<number[]>([]);
	const [found, setFound] = useState<number[]>([]);
	const [message, setMessage] = useState("Find all highlighted squares");

	useEffect(() => {
		const total = size * size;
		const count = 5; // number of targets
		const set = new Set<number>();
		while (set.size < count) {
			set.add(Math.floor(rand() * total));
		}
		setTargets(Array.from(set));
		setFound([]);
		setMessage("Find all highlighted squares");
	}, [rand, size]);

	function onClickCell(i: number) {
		if (targets.includes(i) && !found.includes(i)) {
			const next = [...found, i];
			setFound(next);
			if (next.length === targets.length) {
				setMessage(
					"Great focus! Come back tomorrow for a new pattern."
				);
			}
		}
	}

	return (
		<main className="max-w-xl mx-auto p-6 space-y-4">
			<header className="flex items-center justify-between">
				<h1 className="text-2xl font-semibold">Attention Grid</h1>
				<a className="underline" href="/dashboard">
					Back
				</a>
			</header>
			<p>{message}</p>
			<div
				className="grid gap-2"
				style={{
					gridTemplateColumns: `repeat(${size}, minmax(0,1fr))`,
				}}
			>
				{Array.from({ length: size * size }).map((_, i) => {
					const isTarget = targets.includes(i);
					const isFound = found.includes(i);
					return (
						<button
							key={i}
							onClick={() => onClickCell(i)}
							className={`aspect-square rounded border ${
								isFound
									? "bg-green-400"
									: isTarget
									? "bg-yellow-300"
									: "bg-gray-100"
							}`}
							aria-label={
								isTarget
									? isFound
										? "Found"
										: "Target"
									: "Cell"
							}
						/>
					);
				})}
			</div>
		</main>
	);
}
