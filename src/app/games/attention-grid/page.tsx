"use client";
import { useEffect, useMemo, useState } from "react";
import { saveScore } from "@/lib/scoring";
import { useGameAuth } from "@/hooks/useGameAuth";
import { useDailyRandom } from "@/hooks/useDailyRandom";
import GlassCard from "@/components/GlassCard";

export const dynamic = "force-dynamic";

export default function AttentionGridPage() {
	const { userId, isLoading, error } = useGameAuth();
	const rand = useDailyRandom(userId);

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

	async function onClickCell(i: number) {
		if (targets.includes(i) && !found.includes(i)) {
			const next = [...found, i];
			setFound(next);
			if (next.length === targets.length) {
				// Save score when game is completed
				const success = await saveScore({
					gameType: "attention-grid" as const,
					score: targets.length, // Score is number of targets found
					timestamp: new Date().toISOString(),
					userId: userId || undefined,
				});
				setMessage(
					`Great focus! ${
						success
							? "Score gespeichert."
							: "Score lokal – Sync später."
					} Come back tomorrow for a new pattern.`
				);
			}
		}
	}

	if (isLoading) {
		return (
			<div className="min-h-screen flex items-center justify-center">
				<div className="text-white text-xl">Lade...</div>
			</div>
		);
	}

	if (error) {
		return (
			<div className="min-h-screen flex items-center justify-center">
				<GlassCard className="p-6 text-center">
					<h1 className="text-2xl font-bold text-white mb-2">
						{error.type === "auth"
							? "Auth-Fehler"
							: "Netzwerk-Fehler"}
					</h1>
					<p className="text-white/80">{error.message}</p>
					<p className="text-white/60 mt-2">Spiele offline</p>
				</GlassCard>
			</div>
		);
	}

	return (
		<div className="min-h-screen p-6">
			<GlassCard className="max-w-2xl mx-auto p-6">
				<header className="flex items-center justify-between mb-6">
					<h1 className="text-3xl font-bold text-white">
						Attention Grid
					</h1>
					<a
						href="/dashboard"
						className="px-4 py-2 bg-white/20 text-white rounded-xl hover:bg-white/30 transition-colors"
					>
						← Back to Dashboard
					</a>
				</header>

				<div className="flex items-center justify-between mb-6">
					<p className="text-white/70">
						Found:{" "}
						<span className="text-white font-semibold">
							{found.length}/{targets.length}
						</span>
					</p>
					<p className="text-white/70">
						Score:{" "}
						<span className="text-white font-semibold">
							{found.length}
						</span>
					</p>
				</div>

				<div className="text-center mb-6">
					<p className="text-white text-lg">{message}</p>
				</div>

				<div
					className="grid gap-3 mx-auto"
					style={{
						gridTemplateColumns: `repeat(${size}, minmax(0,1fr))`,
						maxWidth: `${size * 60}px`,
					}}
				>
					{Array.from({ length: size * size }).map((_, i) => {
						const isTarget = targets.includes(i);
						const isFound = found.includes(i);
						return (
							<button
								key={i}
								onClick={async () => await onClickCell(i)}
								className={`
									aspect-square rounded-xl transition-all duration-300 hover:scale-105
									${
										isFound
											? "bg-green-400 shadow-lg"
											: isTarget
											? "bg-yellow-300 shadow-lg"
											: "bg-white/20 hover:bg-white/30"
									}
								`}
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

				{found.length === targets.length && (
					<GlassCard className="mt-6 p-6 bg-green-500/20 border-green-500/30">
						<div className="text-center">
							<div className="text-6xl mb-4">🎯</div>
							<h2 className="text-2xl font-bold text-white mb-2">
								Perfect Focus!
							</h2>
							<p className="text-white/80 mb-4">
								You found all {targets.length} targets!
							</p>
							<p className="text-white/60 text-sm">
								Come back tomorrow for a new pattern.
							</p>
						</div>
					</GlassCard>
				)}
			</GlassCard>
		</div>
	);
}
