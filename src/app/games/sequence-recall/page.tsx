"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { createDailyRandom } from "@/lib/prng";
import { getBrowserSupabase } from "@/lib/supabase/client";

const colors = ["#EF4444", "#10B981", "#3B82F6", "#F59E0B"]; // red, green, blue, yellow

export default function SequenceRecallPage() {
	const supabase = getBrowserSupabase();
	const [userId, setUserId] = useState<string | null>(null);
	useEffect(() => {
		supabase.auth
			.getUser()
			.then(({ data }) => setUserId(data.user?.id ?? null));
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
			setMessage("Incorrect. Good try! Come back tomorrow.");
			setIsShowing(true);
		}
	}

	return (
		<main className="max-w-xl mx-auto p-6 space-y-4">
			<header className="flex items-center justify-between">
				<h1 className="text-2xl font-semibold">Sequence Recall</h1>
				<a className="underline" href="/dashboard">
					Back
				</a>
			</header>
			<p className="text-sm text-gray-600">Level: {level}</p>
			<p>{message}</p>
			<div className="grid grid-cols-2 gap-4">
				{colors.map((c, idx) => (
					<button
						key={idx}
						onClick={() => press(idx)}
						className="aspect-square rounded-lg"
						style={{
							backgroundColor: c,
							opacity: active === idx ? 1 : 0.6,
							outline: active === idx ? "4px solid #111" : "none",
						}}
						aria-label={`Color ${idx + 1}`}
					/>
				))}
			</div>
		</main>
	);
}
