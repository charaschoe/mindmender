MindMender — Daily brain games for memory and focus, with Supabase auth and procedurally generated daily content.

## Setup

1. Create a Supabase project and copy your project URL and anon key.

2. Create `.env.local` in the project root with:

```
NEXT_PUBLIC_SUPABASE_URL=your-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

3. Install deps and run dev server:

```
npm install
npm run dev
```

Visit `/signup` to create an account, then go to `/dashboard` and play:

-   Memory Match — flip and match pairs
-   Sequence Recall — remember growing sequences
-   Attention Grid — find highlighted squares

## Accessibility

-   High-contrast colors and large touch targets
-   Simple instructions, minimal distractions
-   Daily seeded content for novelty without complexity

## Tech

-   Next.js App Router, TypeScript, Tailwind CSS
-   Supabase Auth using `@supabase/ssr`
