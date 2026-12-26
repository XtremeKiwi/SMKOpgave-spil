# SMK Art Hunt Backend

Express REST API for the SMK Art Hunt Vue application. The backend uses MySQL; existing
models use `mysql2`, while achievement definitions and per-account artwork progress use
Sequelize.

## Requirements and setup

- Node.js and npm
- MySQL database

Install dependencies from this directory:

```powershell
npm install
```

Configure `backend/.env`:

```env
PORT=3001
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your-mysql-password
DB_NAME=smk_art_hunt
JWT_SECRET=your-long-random-secret
ADMIN_EMAIL=trusted.admin@example.org
NODE_ENV=development
```

`ADMIN_EMAIL` is an optional bootstrap setting. An existing account with this email is
promoted when the database initializes; a newly registered account with this email is
created as the initial administrator. Set it to a trusted address before the first
administrator signs up. Replace the example address with the exact email used for the
account. After changing `backend/.env`, restart the backend. For an account that already
exists, restarting the backend (or running `npm run db:init`) applies the promotion; for
a new account, set the value before registering it. Then sign out and back in, or reload
the app, so the frontend retrieves the current role. Do not rely on the registration
checkbox to grant access. Accounts created from the admin user-management form are regular
users; grant their admin access by approving a pending request instead.

Initialize tables and achievement definitions:

```powershell
npm run db:init
```

Seed sample artworks, tournaments, and events:

```powershell
npm run seed
```

The seed script recreates its default tournament and event data and should not be run
against a database whose tournament/event records must be preserved.

Start the API:

```powershell
npm run dev
```

The server listens on `http://localhost:3001`. On startup it initializes the MySQL schema,
synchronizes Sequelize models, and ensures the achievement definitions exist. It does not
seed fictional users or school scores.

## API

JSON endpoints are mounted under `/api`. Endpoints marked **Auth** require
`Authorization: Bearer <JWT>`. Endpoints marked **Admin** additionally require the
current account to have the administrator role.

### Health and accounts

| Method | Path | Auth | Purpose |
|---|---|---:|---|
| GET | `/api/health` | No | Health check |
| POST | `/api/auth/register` | No | Create account using email, password, username, school; accepts optional `adminAccessRequested` |
| POST | `/api/auth/login` | No | Sign in |
| GET | `/api/auth/me` | Token | Read token identity |
| GET | `/api/users/me` | Yes | Read own profile and artwork score |
| PUT | `/api/users/me` | Yes | Update own username and school |
| GET | `/api/users/:username` | Yes | Read a public username, school, and score |

Admin access requests are stored as pending requests only. Registration never grants an
admin role.

### Artworks

| Method | Path | Auth | Purpose |
|---|---|---:|---|
| GET | `/api/artworks` | No | List artworks; optional `?category=` filter |
| GET | `/api/artworks/:id` | No | Read one artwork |
| POST | `/api/artworks` | Admin | Create artwork |
| PUT | `/api/artworks/:id` | Admin | Update artwork |
| DELETE | `/api/artworks/:id` | Admin | Delete artwork |
| POST | `/api/seed/artworks` | Admin | Seed artwork records |

### Progress and achievements

| Method | Path | Auth | Purpose |
|---|---|---:|---|
| GET | `/api/progress` | Yes | Read the signed-in user's answered, collected, and first-try-correct artwork IDs |
| POST | `/api/progress/answer` | Yes | Record `{ artworkId, isCorrect }` |
| POST | `/api/progress/import` | Yes | Import validated browser progress |
| DELETE | `/api/progress` | Yes | Reset the signed-in user's artwork progress |
| GET | `/api/achievements` | No | List achievement definitions |
| GET | `/api/achievements/me` | Yes | List definitions with signed-in user's calculated progress |
| GET | `/api/achievements/:id` | No | Read one achievement definition |
| POST | `/api/achievements` | Admin | Create an achievement definition |
| PUT | `/api/achievements/:id` | Admin | Update an achievement definition |
| DELETE | `/api/achievements/:id` | Admin | Delete an achievement definition |

Achievement definitions are seeded from `src/services/achievementDefinitions.js`.
Achievements are calculated from collected artwork records and do not have a separate
per-user unlock table.

### Friends, tournaments, and events

| Method | Path | Auth | Purpose |
|---|---|---:|---|
| GET | `/api/friends` | Yes | List the signed-in user's friends |
| POST | `/api/friends` | Yes | Add a friend by `{ username }` |
| DELETE | `/api/friends/:friendId` | Yes | Remove a friend |
| GET | `/api/tournaments` | No | List tournament records |
| GET | `/api/tournaments/standings` | No | Live school totals from collected artwork points |
| GET | `/api/tournaments/:id` | No | Read one tournament |
| POST | `/api/tournaments` | Admin | Create tournament |
| PUT | `/api/tournaments/:id` | Admin | Update tournament |
| DELETE | `/api/tournaments/:id` | Admin | Delete tournament |
| GET | `/api/events` | No | List events |
| GET | `/api/events/:id` | No | Read one event |
| POST | `/api/events` | Admin | Create event |
| PUT | `/api/events/:id` | Admin | Update event |
| DELETE | `/api/events/:id` | Admin | Delete event |

### Administration

| Method | Path | Auth | Purpose |
|---|---|---:|---|
| GET | `/api/admin/users` | Admin | List user profiles without password hashes |
| POST | `/api/admin/users` | Admin | Create a non-admin account |
| PUT | `/api/admin/users/:id` | Admin | Update username and school |
| DELETE | `/api/admin/users/:id` | Admin | Delete a non-admin account |
| GET | `/api/admin/access-requests` | Admin | List pending admin requests |
| POST | `/api/admin/access-requests/:userId/approve` | Admin | Grant admin access |
| POST | `/api/admin/access-requests/:userId/reject` | Admin | Reject a pending request |

Tournament school totals aggregate points for collected artworks belonging to registered
users at each school. A player's artwork points come from the `artworks.points` column.
No hardcoded school standings or sample profile records are used.

## Data model

- `users`: account credentials, unique username, and school. Passwords are bcrypt hashes.
- `users.is_admin`: server-verified administrator role.
- `artworks`: artwork and quiz data.
- `user_artwork_progress`: Sequelize table keyed by `(user_id, artwork_id)` with answered,
  collected, and first-try-correct flags.
- `achievements`: Sequelize-seeded definitions and JSON requirements.
- `achievement_seed_state`: records the one-time initial achievement seed so admin deletions
  remain deleted across server restarts.
- `admin_access_requests`: request status; approving a request sets `users.is_admin`.
- `friends`: directed account-to-account friend links.
- `tournaments` and `events`: tournament and event records.

Existing accounts receive a generated username during schema initialization if they do not
already have one. They can set their school and change their username in the profile screen.

The admin API is under `/api/admin` and is restricted by a database role check on every
request. Content-changing endpoints for artworks, achievement definitions, tournaments,
events, and artwork seeding also require administrator access. The admin screen can manage
those records and user profiles, create accounts, and approve or reject pending admin
requests. It does not expose passwords or permit deleting administrator accounts.

## Validation

Run backend tests:

```powershell
npm test -- --runInBand
```
