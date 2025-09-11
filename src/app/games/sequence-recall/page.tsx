"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { createDailyRandom } from "@/lib/prng";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { saveScore } from "@/lib/scoring";
import GlassCard from "@/components/GlassCard";

export const dynamic = "force-dynamic";

const colors = ["#EF4444", "#10B981", "#3B82F6", "#F59E0B"]; // red, green, blue, yellow

export default function SequenceRecallPage() {
	const supabase = useMemo(() => getBrowserSupabase(), []);
	const [userId, setUserId] = useState<string | null>(null);
	useEffect(() => {
		supabase.auth
			.getUser()
			.then((res: { data: { user: { id: string } | null } }) =>
				setUserId(res.data.user?.id ?? null)
			);
	}, [supabase]);
	const rand = useMemo(() => createDailyRandom(userId), [userId]);

	const [sequence, setSequence] = useState<number[]>([]);
	const [inputIndex, setInputIndex] = useState(0);
	const [isShowing, setIsShowing] = useState(true);
	const [level, setLevel] = useState(1);
	const [message, setMessage] = useState("Watch the sequence");
	const [active, setActive] = useState<number | null>(null);
	const showTimer = useRef<NodeJS.Timeout | null>(null);

	useEffect(() => {
		const baseLen = 3;
		const initial = Array.from({ length: baseLen }, () =>
			Math.floor(rand() * colors.length)
		);
		setSequence(initial);
		setIsShowing(true);
		setInputIndex(0);
		setMessage("Watch the sequence");
		playSequence(initial);
		return () => {
			if (showTimer.current) clearTimeout(showTimer.current);
		};
	}, [rand]);

	function playSequence(seq: number[]) {
		let i = 0;
		function step() {
			if (i >= seq.length) {
				setIsShowing(false);
				setMessage("Repeat the sequence");
				setActive(null);
				return;
			}
			setActive(seq[i]);
			showTimer.current = setTimeout(() => {
				setActive(null);
				i += 1;
				showTimer.current = setTimeout(step, 400);
			}, 600);
		}
		step();
	}

	function press(colorIndex: number) {
		if (isShowing) return;
		const expected = sequence[inputIndex];
		if (colorIndex === expected) {
			const nextIndex = inputIndex + 1;
			setInputIndex(nextIndex);
			if (nextIndex === sequence.length) {
				// level up
				const nextColor = Math.floor(rand() * colors.length);
				const nextSeq = [...sequence, nextColor];
				setSequence(nextSeq);
				setLevel((l) => l + 1);
				setIsShowing(true);
				setMessage("Watch the sequence");
				playSequence(nextSeq);
				setInputIndex(0);
			}
		} else {
			// Save score when game ends
			saveScore({
				gameType: "sequence-recall",
				score: level - 1, // Score is the level reached
				level: level - 1,
				timestamp: new Date().toISOString(),
				userId: userId || undefined,
			});
			setMessage("Incorrect. Good try! Come back tomorrow.");
			setIsShowing(true);
		}
	}

	return (
		<div className="min-h-screen p-6">
			<GlassCard className="max-w-2xl mx-auto p-6">
				<header className="flex items-center justify-between mb-6">
					<h1 className="text-3xl font-bold text-white">
						Sequence Recall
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
						Level:{" "}
						<span className="text-white font-semibold">
							{level}
						</span>
					</p>
					<p className="text-white/70">
						Score:{" "}
						<span className="text-white font-semibold">
							{level - 1}
						</span>
					</p>
				</div>

				<div className="text-center mb-6">
					<p className="text-white text-lg">{message}</p>
				</div>

				<div className="grid grid-cols-2 gap-6">
					{colors.map((c, idx) => (
						<button
							key={idx}
							onClick={() => press(idx)}
							className="aspect-square rounded-2xl transition-all duration-300 hover:scale-105 shadow-lg"
							style={{
								backgroundColor: c,
								opacity: active === idx ? 1 : 0.7,
								outline:
									active === idx ? "4px solid #fff" : "none",
								boxShadow:
									active === idx
										? "0 0 20px rgba(255,255,255,0.5)"
										: "0 4px 15px rgba(0,0,0,0.2)",
							}}
							aria-label={`Color ${idx + 1}`}
						/>
					))}
				</div>
			</GlassCard>
		</div>
	);
}
