"use client";
import { useEffect, useMemo, useState } from "react";
import { createDailyRandom, shuffleInPlace } from "@/lib/prng";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { saveScore } from "@/lib/scoring";
import { trackComponentLoad, trackGamePerformance } from "@/lib/performance";
import GlassCard from "@/components/GlassCard";

export const dynamic = "force-dynamic";

type Card = { id: number; symbol: string; flipped: boolean; matched: boolean };

const symbols = [
	"🍎",
	"🍌",
	"🍇",
	"🍐",
	"🍓",
	"🍒",
	"🥝",
	"🍊",
	"🥕",
	"🥦",
	"🥔",
	"🌽",
]; // friendly, high-contrast emojis

export default function MemoryMatchPage() {
	const supabase = useMemo(() => getBrowserSupabase(), []);
	const [userId, setUserId] = useState<string | null>(null);

	// Performance tracking
	const endComponentLoad = trackComponentLoad("MemoryMatchGame");
	const trackGameStart = trackGamePerformance("memory-match", "game_start");
	const trackGameEnd = trackGamePerformance("memory-match", "game_complete");

	useEffect(() => {
		supabase.auth
			.getUser()
			.then((res: { data: { user: { id: string } | null } }) => {
				setUserId(res.data.user?.id ?? null);
				endComponentLoad?.();
			});
	}, [supabase, endComponentLoad]);

	const rand = useMemo(() => createDailyRandom(userId), [userId]);

	const deck = useMemo(() => {
		const pairCount = 8; // 4x4 grid for accessibility
		const chosen = symbols.slice(0);
		shuffleInPlace(chosen, rand);
		const selected = chosen.slice(0, pairCount);
		const cards: Card[] = [];
		selected.forEach((s, idx) => {
			cards.push({
				id: idx * 2,
				symbol: s,
				flipped: false,
				matched: false,
			});
			cards.push({
				id: idx * 2 + 1,
				symbol: s,
				flipped: false,
				matched: false,
			});
		});
		return shuffleInPlace(cards, rand).map((c, i) => ({ ...c, id: i }));
	}, [rand]);

	const [cards, setCards] = useState<Card[]>(deck);
	const [selectedIds, setSelectedIds] = useState<number[]>([]);
	const [moves, setMoves] = useState(0);

	useEffect(() => setCards(deck), [deck]);

	function onFlip(index: number) {
		if (
			cards[index].flipped ||
			cards[index].matched ||
			selectedIds.length === 2
		)
			return;
		const next = cards.slice();
		next[index] = { ...next[index], flipped: true };
		const nextSelected = [...selectedIds, index];
		setCards(next);
		setSelectedIds(nextSelected);
		if (nextSelected.length === 2) {
			setMoves((m) => m + 1);
			const [a, b] = nextSelected;
			if (next[a].symbol === next[b].symbol) {
				setTimeout(() => {
					setCards((cur) => {
						const copy = cur.slice();
						copy[a] = { ...copy[a], matched: true };
						copy[b] = { ...copy[b], matched: true };
						return copy;
					});
					setSelectedIds([]);
				}, 400);
			} else {
				setTimeout(() => {
					setCards((cur) => {
						const copy = cur.slice();
						copy[a] = { ...copy[a], flipped: false };
						copy[b] = { ...copy[b], flipped: false };
						return copy;
					});
					setSelectedIds([]);
				}, 700);
			}
		}
	}

	const allMatched = cards.every((c) => c.matched);

	// Track game start
	useEffect(() => {
		if (moves === 0 && cards.length > 0) {
			trackGameStart?.();
		}
	}, [moves, cards.length, trackGameStart]);

	// Save score when game is completed
	useEffect(() => {
		if (allMatched && moves > 0) {
			const score = 16 - moves; // Higher score for fewer moves
			trackGameEnd?.(score);

			saveScore({
				gameType: "memory-match",
				score: score,
				moves: moves,
				timestamp: new Date().toISOString(),
				userId: userId || undefined,
			});
		}
	}, [allMatched, moves, userId, trackGameEnd]);

	return (
		<div className="min-h-screen p-6">
			<GlassCard className="max-w-4xl mx-auto p-6">
				<header className="flex items-center justify-between mb-6">
					<h1 className="text-3xl font-bold text-white">
						Memory Match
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
						Moves:{" "}
						<span className="text-white font-semibold">
							{moves}
						</span>
					</p>
					<p className="text-white/70">
						Score:{" "}
						<span className="text-white font-semibold">
							{Math.max(0, 16 - moves)}
						</span>
					</p>
				</div>

				<div className="grid grid-cols-4 gap-4 mb-6">
					{cards.map((card, i) => (
						<button
							key={card.id}
							onClick={() => onFlip(i)}
							className={`
								aspect-square rounded-xl text-4xl flex items-center justify-center select-none
								transition-all duration-300 hover:scale-105
								${
									card.flipped || card.matched
										? "bg-white/90 shadow-lg"
										: "bg-white/20 hover:bg-white/30"
								}
							`}
							aria-label={
								card.flipped || card.matched
									? card.symbol
									: "Hidden card"
							}
						>
							{card.flipped || card.matched ? card.symbol : ""}
						</button>
					))}
				</div>

				{allMatched && (
					<GlassCard className="p-6 bg-green-500/20 border-green-500/30">
						<div className="text-center">
							<div className="text-6xl mb-4">🎉</div>
							<h2 className="text-2xl font-bold text-white mb-2">
								Excellent Work!
							</h2>
							<p className="text-white/80 mb-4">
								You completed the game in {moves} moves! Your
								score: {16 - moves} points.
							</p>
							<p className="text-white/60 text-sm">
								Come back tomorrow for a new layout.
							</p>
						</div>
					</GlassCard>
				)}
			</GlassCard>
		</div>
	);
}
