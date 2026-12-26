# Frontend–Backend Integration

## Architecture

- **Frontend:** Vue 3, TypeScript, Vue Router, and Vite (`frontend/`).
- **Backend:** Express REST API (`backend/`).
- **Database:** MySQL. The backend uses `mysql2` for existing models and Sequelize for
  achievement definitions and per-account artwork progress.
- **Development API routing:** Vite proxies `/api/*` to `http://localhost:3001` without
  rewriting the path. Set `VITE_API_URL` only when the API runs on another origin.

## Running locally

1. Configure `backend/.env` with MySQL connection settings, a JWT secret, and the trusted
   `ADMIN_EMAIL` used to bootstrap the first administrator.
2. From `backend/`, run `npm install`, `npm run db:init`, and `npm run dev`.
3. From `frontend/`, run `npm install` and `npm run dev`.
4. Open the Vite URL (normally `http://localhost:5173`). The sign-in/register route is
   `/#/login`.

## Data flows

### Accounts and profiles

Registration creates an account with email, password, username, and school. Passwords are
hashed by the backend. The optional “Request admin access” checkbox only creates a pending
request; it never grants an admin role.

Administrators are managed from the authenticated `/admin` page. The backend verifies the
current database role for every admin operation; hiding the page or admin navigation is
only a user-interface affordance, not the authorization boundary. Admins can manage
artworks, achievement definitions, tournaments, events, and user profiles, and can approve
or reject pending requests. Admin operations never expose password hashes, and administrator
accounts cannot be deleted from the interface.

The profile screen reads and updates the signed-in user's username and school through
`GET` and `PUT /api/users/me`. The displayed score is computed from that user's collected
artworks. Existing accounts without a school can fill it in from the profile screen.

### Artwork progress and achievements

The artwork list and challenge content are fetched from `/api/artworks`. Signed-in users'
answers, collections, and first-try correctness are stored in MySQL through
`/api/progress`. When a user signs in or registers, any existing browser progress under
`smk-art-hunt-progress-v1` is validated and imported; the browser copy is removed only
after a successful API import.

Achievement definitions are seeded into MySQL from
`backend/src/services/achievementDefinitions.js`. `/api/achievements/me` calculates each
achievement's progress from the user's collected artwork records. Definitions are not
duplicated in the frontend.

### Friends and leaderboards

The signed-in user can add a friend by username. Friend lists and public profile summaries
are loaded from `/api/friends` and `/api/users/:username`. The personal leaderboard combines
the current account and its database-backed friends.

### School tournament standings

The school leaderboard is loaded from `GET /api/tournaments/standings`. It groups actual
registered users by school and sums points for their collected artworks. It does not use
the previous hardcoded school names or scores. Tournament metadata remains available from
`/api/tournaments`.

## API reference

All paths are relative to `/api`. Private endpoints require
`Authorization: Bearer <JWT>`.

| Frontend use | Endpoint |
|---|---|
| Sign in / register | `POST /auth/login`, `POST /auth/register` |
| Current profile | `GET /users/me`, `PUT /users/me` |
| Other profile | `GET /users/:username` |
| Artwork collection and challenges | `GET /artworks`, `GET /artworks/:id` |
| Current account progress | `GET /progress`, `POST /progress/answer`, `POST /progress/import` |
| Achievement progress | `GET /achievements/me` |
| Friends | `GET /friends`, `POST /friends`, `DELETE /friends/:friendId` |
| School standings | `GET /tournaments/standings` |
| Tournament metadata | `GET /tournaments`, `GET /tournaments/:id` |
| Events | `GET /events`, `GET /events/:id` |
| Admin-managed users and access requests | `/admin/users`, `/admin/access-requests` (admin only) |

Content mutations for artworks, achievements, tournaments, and events require an admin
token, as do the artwork seed endpoint and all `/admin/*` operations.

## Storage boundaries

- Account credentials, profile username/school, artwork progress, achievement definitions,
  friend links, tournaments, and events are persisted in MySQL.
- JWTs are held in browser localStorage for the current login session.
- Daily museum task selection and completion are currently frontend-only state and are
  separate from account artwork progress.

For backend setup, endpoint details, and database setup commands, see
[backend/README.md](./backend/README.md).
