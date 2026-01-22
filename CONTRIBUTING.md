# Contributing

Thanks for contributing! This project aims to be simple, privacy-first, and easy to audit.

## Development setup
1. Install dependencies: `pnpm install`
2. Start the dev server: `pnpm dev`
3. Open `http://localhost:3000`

## Scripts
- `pnpm lint`
- `pnpm build`
- `pnpm start`

## Pull requests
- Keep changes small and focused.
- Prefer clear, explicit code over clever abstractions.
- Validate all mutating inputs with Zod schemas.
- Never log or store calendar event titles, descriptions, or attendees.
- Update `PRIVACY.md` if data collection or storage changes.

## Issue reports
Please include clear steps to reproduce, expected behavior, and actual behavior.
