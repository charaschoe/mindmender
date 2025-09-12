# MindMender – AI Coding Guidelines

## 🧠 Projektüberblick & Architektur

MindMender ist eine moderne, barrierefreie Web-App für tägliche Gehirnspiele. Ziel: Kognitive Fähigkeiten durch Gamification, adaptive Schwierigkeitsgrade und tägliche, prozedural generierte Inhalte verbessern. Die App nutzt Next.js 15.5.3 (App Router), TypeScript, Supabase (Auth & Daten), und Tailwind CSS 4.0.

### Kernfeatures

-   **Drei Hauptspiele**: Memory Match, Sequence Recall, Attention Grid (weitere in `/src/app/games/`)
-   **Gamification**: Streaks, Achievements, XP, Fortschrittstracking
-   **Supabase**: Authentifizierung, Persistenz, SSR
-   **UI/UX**: Glassmorphism, hohe Kontraste, große Touchflächen, Animationen
-   **Accessibility**: WCAG AA, Screenreader, Keyboard-Navigation

### Wichtige Komponenten

-   **Games**: 11 Gehirnspiele in `/src/app/games/` (z.B. memory-match, sequence-recall, attention-grid)
-   **Supabase**: Zwei Clients (`/src/lib/supabase/client.ts`, `/src/lib/supabase/server.ts`) für Browser/Server
-   **UI System**: Glassmorphism mit `GlassCard` und `LiquidGlassBackground`
-   **Game Engine**: Tägliche Inhalte via PRNG (`/src/lib/prng.ts`)

## 🔄 Kritische Patterns

### Tägliche prozedurale Generierung

```typescript
// Immer daily seeds für konsistente User Experience nutzen
const rand = useMemo(() => createDailyRandom(userId), [userId]);
const deck = useMemo(() => {
	const pairCount = 8;
	const chosen = symbols.slice(0, pairCount);
	shuffleInPlace([...chosen, ...chosen], rand); // Paare duplizieren
	return chosen.map((symbol, i) => ({
		id: i,
		symbol,
		flipped: false,
		matched: false,
	}));
}, [rand]);
```

### Adaptives Schwierigkeits-System

```typescript
// Schwierigkeitsgrad passt sich automatisch an die Performance an
const difficulty = useAdaptiveDifficulty(gameType, currentScore, timeElapsed);
// Gibt zurück: "easy" | "medium" | "hard" mit Confidence-Score
```

### Scoring & XP System

```typescript
// Komplexes Scoring inkl. XP-Berechnung und Achievement-Tracking
const xp = calculateXP({
	gameType: "memory-match",
	score: 85,
	timeElapsed: 45,
});
await saveScore(scoreData, supabase); // Local Storage + optional Supabase Sync
```

### Performance Tracking

```typescript
// Performance-Monitoring für alle Komponenten
const endLoad = trackComponentLoad("GameComponent");
const trackStart = trackGamePerformance("memory-match", "game_start");
// Loggt automatisch in die Konsole, optional Analytics
```

## 🛠️ Developer Workflow

### Wichtige Kommandos

```bash
npm run dev --turbopack    # Entwicklung mit schnellem Bundling
npm run build --turbopack  # Produktion mit Turbopack
npm run lint               # ESLint mit Next.js Regeln
```

### Environment Setup

```env
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=server-side-key
```

## 🎯 Game Development Guidelines

### Game Structure Template

```typescript
export default function GamePage() {
	const supabase = useMemo(() => getBrowserSupabase(), []);
	const [userId, setUserId] = useState<string | null>(null);

	// Performance Tracking
	const endLoad = trackComponentLoad("GameName");
	const trackStart = trackGamePerformance("game-slug", "game_start");

	// Daily Randomization
	const rand = useMemo(() => createDailyRandom(userId), [userId]);

	// Game State & Logic ...
}
```

### UI Konsistenz

-   `GlassCard` für alle interaktiven Elemente verwenden
-   Hohe Kontraste für Accessibility
-   Große Touchflächen (mind. 44px)
-   Sanfte Übergänge mit `transition-all duration-300`

### Datenpersistenz

-   Primär: Local Storage mit `localStorage.setItem()`
-   Sekundär: Supabase Sync für authentifizierte Nutzer
-   Immer sowohl anonyme als auch authentifizierte States behandeln

## 🔧 Code Quality Standards

### TypeScript Patterns

-   Strict Mode aktiv – kein `any` ohne Begründung
-   Interfaces für Game State und Props nutzen
-   Path Mapping: `@/lib/*`, `@/components/*`, `@/app/*`

### Komponenten-Architektur

-   Client-Komponenten: `"use client"` erforderlich
-   Server-Komponenten: Standard für App Router Pages
-   Performance Tracking in allen Game-Komponenten
-   Error Boundaries für Game-Logik

### Accessibility

-   Keyboard-Navigation
-   Screenreader-Kompatibilität
-   Hohe Kontraste (WCAG AA)
-   Fokus-Management für Interaktionen

## 🚀 Deployment & Production

### Build-Konfiguration

-   Turbopack für Dev & Prod Builds
-   Optimierung statischer Assets in `/public/`
-   Vercel Analytics Integration
-   Cache-Control: `no-store` für dynamische Inhalte

### Supabase Integration

-   Row Level Security (RLS) Policies erforderlich
-   Server-seitige Auth mit `getServerSupabase()`
-   Client-seitige Auth mit `getBrowserSupabase()`
-   Environment-Variablen für alle Supabase-Credentials

## 📋 Wichtige Dateien

-   `/src/lib/prng.ts` – Tägliche Seed-Generierung
-   `/src/lib/scoring.ts` – XP- und Achievement-Berechnung
-   `/src/lib/adaptive-difficulty.ts` – Schwierigkeitsanpassung
-   `/src/components/GlassCard.tsx` – UI-Komponentenpattern
-   `/src/app/games/memory-match/page.tsx` – Beispiel für vollständige Spielimplementierung
