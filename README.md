# startup-necromancer

Resurrect failing startups in a haunted RPG business simulator! Master real unit economics (LTV:CAC, pricing elasticity, cash flow), defeat quarterly Boardroom Bosses, and level up your Business IQ. Built with Kiro.

## Tech stack

- [Next.js 15](https://nextjs.org) (App Router, `src/` directory, Turbopack)
- React 19 + TypeScript (strict, zero `any`)
- Tailwind CSS v4
- ESLint
- [lucide-react](https://lucide.dev) icons
- Procedural sound effects with the Web Audio API (no audio files)

## Getting started

No API keys or environment variables are required. The game ships with a fully playable offline mode.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and click to begin.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Project rules

Development rules (theme, typing, audio, offline fallback) live in [`.kiro/steering/necromancer-rules.md`](.kiro/steering/necromancer-rules.md).

## License

See [LICENSE](LICENSE).
