"use client";
import { useEffect, useMemo, useState } from "react";
import { createDailyRandom, shuffleInPlace } from "@/lib/prng";
import { getBrowserSupabase } from "@/lib/supabase/client";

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
	const supabase = getBrowserSupabase();
	const [userId, setUserId] = useState<string | null>(null);
	useEffect(() => {
		supabase.auth
			.getUser()
			.then(({ data }) => setUserId(data.user?.id ?? null));
	}, [supabase]);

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

	return (
		<main className="max-w-xl mx-auto p-6 space-y-4">
			<header className="flex items-center justify-between">
				<h1 className="text-2xl font-semibold">Memory Match</h1>
				<a className="underline" href="/dashboard">
					Back
				</a>
			</header>
			<p className="text-sm text-gray-600">Moves: {moves}</p>
			<div className="grid grid-cols-4 gap-3">
				{cards.map((card, i) => (
					<button
						key={card.id}
						onClick={() => onFlip(i)}
						className={`aspect-square border rounded text-3xl flex items-center justify-center select-none ${
							card.flipped || card.matched
								? "bg-white"
								: "bg-gray-100"
						}`}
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
				<div className="p-4 border rounded bg-green-50">
					Great job! Come back tomorrow for a new layout.
				</div>
			)}
		</main>
	);
}
