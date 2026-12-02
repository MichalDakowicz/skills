# Architecture

**Stack.** Web app: React with Vite and TypeScript (from CLAUDE.md).

**State.** One store holds the counters; every change is written to IndexedDB at once.

**Modules.** `src/data` (storage, no UI), `src/components` (design system),
`src/screens` (one folder per screen).

**Server, accounts, sync.** None in v1 (D-01).
