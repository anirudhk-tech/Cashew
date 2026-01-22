# Project Name (TBD)

Privacy-first group scheduling polls (When2Meet-style) with optional Google Calendar busy overlays. Event titles and details never appear in the UI and are never stored.

## Features
- Create a poll with a date range and 15-minute slots
- Share a link for attendee availability
- Heatmap-style results for group overlap
- Optional Google Calendar busy-time overlay (FreeBusy only)

## Privacy at a glance
- We only use busy time ranges; no event titles, descriptions, or attendees
- We store availability selections, not calendar metadata
- See `PRIVACY.md` for full details

## Tech stack
- Next.js App Router + React
- TypeScript
- Tailwind CSS
- Prisma + PostgreSQL (planned for persistent storage)

## Getting started
Install dependencies, configure the database, and start the dev server:

```bash
pnpm install
echo 'DATABASE_URL="postgresql://postgres:postgres@localhost:5432/cashew?schema=public"' > .env
pnpm prisma:migrate
pnpm dev
```

Open `http://localhost:3000`.

## Scripts
- `pnpm dev`: start the development server
- `pnpm lint`: run ESLint
- `pnpm build`: production build
- `pnpm start`: run the production server

## Environment variables
- `DATABASE_URL`: PostgreSQL connection string

## Contributing
See `CONTRIBUTING.md` for setup and contribution guidelines.

## Security
See `SECURITY.md` for how to report vulnerabilities.

## License
MIT. See `LICENSE`.
