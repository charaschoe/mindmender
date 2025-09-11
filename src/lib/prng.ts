// Simple Mulberry32 PRNG with string seeding and daily salt
function xmur3(str: string) {
	let h = 1779033703 ^ str.length;
	for (let i = 0; i < str.length; i++) {
		h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
		h = (h << 13) | (h >>> 19);
	}
	return () => {
		h = Math.imul(h ^ (h >>> 16), 2246822507);
		h = Math.imul(h ^ (h >>> 13), 3266489909);
		h ^= h >>> 16;
		return h >>> 0;
	};
}

function mulberry32(a: number) {
	return function () {
		let t = (a += 0x6d2b79f5);
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

export function getDailySeed(userId: string | null) {
	const d = new Date();
	const dayKey = `${d.getUTCFullYear()}-${
		d.getUTCMonth() + 1
	}-${d.getUTCDate()}`;
	const mix = `${dayKey}:${userId ?? "anon"}`;
	const seedGen = xmur3(mix);
	return seedGen();
}

export function createDailyRandom(userId: string | null) {
	const seed = getDailySeed(userId);
	return mulberry32(seed);
}

export function shuffleInPlace<T>(array: T[], rand: () => number) {
	for (let i = array.length - 1; i > 0; i--) {
		const j = Math.floor(rand() * (i + 1));
		[array[i], array[j]] = [array[j], array[i]];
	}
	return array;
}
