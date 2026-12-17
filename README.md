# GigTask — Task Management App for Gig Workers

A React Native (Expo) + TypeScript app built for the Whatbytes React Native
Developer Intern assignment. A gig worker can create an account, log in, and
manage their gigs as tasks — fully offline, with all data stored on-device.

## Features

- **Authentication** — register and log in with email + password; the session
  is persisted, so reopening the app keeps you signed in. Log out from the
  task list. Accounts are stored locally (demo auth; passwords are hashed,
  never stored in plain text — a production build would use a backend).
- **Task management (CRUD)** — create, view, edit and delete tasks. Each task
  has a title, description, client, location, due date, expected payout (₹),
  status (To do / In progress / Done) and priority (Low / Medium / High).
  Tap the status pill on a card to advance its status; tap a card to edit it.
- **Filtering & search** — filter by status and by priority, and search across
  title, description, client and location. Results are sorted with high
  priority first.
- **Local data storage** — users, session and tasks persist in AsyncStorage
  and survive app restarts. Each account sees only its own tasks. A new
  account starts with three sample gig tasks so the UI can be explored
  immediately.
- **UI** — clean, single-column card layout with a summary header
  (counts by status), filter chips, an empty state with a clear-filters
  action, and form validation with inline error messages.

## Tech stack & architecture

- **Expo + React Native + TypeScript** (strict mode).
- **State management: Zustand.** The brief mentioned Bloc/Riverpod-style state
  management; those are Flutter libraries and are not native to React Native,
  so I used Zustand, which gives the same separation of concerns: one focused
  store per feature (`authStore`, `taskStore` — the provider/cubit
  equivalents), immutable updates, selector-based subscriptions, and actions
  living next to the state they mutate. Filtering is a pure selector
  (`selectVisibleTasks`) so it is easy to test.
- **Clean architecture:**
  - `src/types/` — domain types (`User`, `Task`, status/priority unions)
  - `src/services/storage.ts` — persistence layer; stores depend on this
    service, not on AsyncStorage directly, so the backing store can be
    swapped for SQLite or a REST API without touching UI/store code
  - `src/store/` — `authStore.ts`, `taskStore.ts`
  - `src/screens/` — `AuthScreen.tsx`, `TasksScreen.tsx`
  - `src/components/` — `TaskCard.tsx`, `TaskEditor.tsx`, `Chip.tsx`
  - `src/theme/` — colours, spacing, radii

## Setup & run

Prerequisites: Node.js 18+ and the Expo Go app on your phone (or an
Android/iOS emulator).

```bash
npm install
npx expo start
```

Then scan the QR code with Expo Go (Android) or the Camera app (iOS), or press
`a` / `i` for an emulator. `npm run web` also works for a quick browser check.

## Verify

```bash
npm run typecheck   # tsc --noEmit, strict TypeScript
```

## Notes / possible extensions

- Auth is intentionally local-only for this assignment; the storage service
  boundary makes swapping in a real API straightforward.
- Natural next steps: due-date picker + reminders, swipe-to-complete,
  payout totals per week, and cloud sync.

## Screenshots

| Login | Task list | Create task |
| --- | --- | --- |
| ![Login](screenshots/01-login.png) | ![Task list](screenshots/02-task-list.png) | ![Create task](screenshots/03-create-task.png) |
