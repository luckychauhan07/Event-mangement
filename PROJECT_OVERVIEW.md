# EaseEvent Project Overview

This document describes the project as it exists in the repository: its architecture, role-based screens, API and database flow, event lifecycle, and notable implementation gaps. It is based on the source under `frontend/` and `backend/`; it does not assume that every item listed in the README is already implemented.

## 1. What the application does

EaseEvent is a campus and institutional event-management web application. Students/participants discover events and register; teachers create and manage events; administrators manage users and teachers, approve teacher-created events, and oversee events. Event configuration includes schedules, coordinators, registration settings, dynamic form fields, teams, audience, and results.

## 2. Architecture

```text
Browser (React + Vite)
  ├─ React Router pages and role layouts
  ├─ Axios service modules
  └─ localStorage: JWT + small user summary
          │ HTTP JSON, Authorization: Bearer <JWT>
          ▼
Express API (Node.js)
  ├─ authentication and role middleware
  ├─ route modules
  ├─ controllers (validation + workflow logic)
  └─ pg Pool / parameterized SQL
          │ PostgreSQL connection (DATABASE_URL)
          ▼
PostgreSQL database (configured for Supabase)
```

The backend enables JSON and URL-encoded request bodies, applies CORS for `http://localhost:5173` and `FRONTEND_URL`, and logs request method/path (and request bodies outside production). There is no ORM or separate data-access layer: controllers call `pg` directly, with a small set of shared database helpers. The frontend is a Vite single-page app styled with Tailwind and reusable UI components.

## 3. Repository map

### Frontend (`frontend/src`)

- `main.jsx`, `App.jsx`: React bootstrap, toast provider, and top-level route groups.
- `routes/`: auth, admin, teacher, student, and user route trees.
- `pages/`: screens organized by role; admin and teacher cover event administration, user screens cover event discovery/registration, and student currently has a dashboard screen.
- `components/event/`: event wizard/stepper, event detail tabs, registration form builder, and result panels.
- `components/admin/`, `components/teacher/`: event, user, registration, team, and result management views.
- `layouts/`, `components/header/`, `components/sidebar/`: shared role-based app shell.
- `services/` and `api/api.js`: Axios-based backend calls. The request interceptor reads `token` from localStorage and attaches it as a bearer token.
- `utils/`: auth helpers, sidebar menus, event status and user event helpers.

### Backend (`backend`)

- `server.js`: loads backend `.env`, configures Express/CORS/body parsing/logging, mounts routers.
- `routes/`: auth, admin, event, user, user-event, and notification endpoints.
- `controllers/`: SQL-backed authentication, user/profile/registration, event, admin, and notification operations.
- `middlewares/`: JWT verification and admin/teacher role gates.
- `validators/`: Zod event, form-field, registration schema, and result configuration validation.
- `db/config.js`: parses `DATABASE_URL` and creates a PostgreSQL `Pool` with SSL enabled.
- `utils/dbHelpers.js`: maps common PostgreSQL errors and resolves optional team/registration schema variants.

The `database/` directory currently contains no schema or migration files. The backend expects the database tables described below to already exist.

## 4. Roles and navigation

| Role | Main frontend area | Main responsibilities |
| --- | --- | --- |
| Admin | `/admin` | Dashboard, user management, teacher approvals, event approvals, event creation/editing, participant view, profile, notifications. |
| Teacher | `/teacher` | Dashboard, assigned/all event lists, create/edit/manage events, event requests, profile, participant and result management. |
| Student | `/student/dashboard` (and `/user/*` screens) | Discover events, register, view registrations/profile/notifications. |
| Participant | Not separately routed as a distinct frontend role | Backend registration treats any role other than exact `teacher` as `student`; user pages are generic participant-facing pages. |

Frontend route guards use the role stored in localStorage to direct users. Backend route middleware verifies the JWT and applies role checks for protected admin/event actions. Frontend route checks improve navigation but are not the server-side security boundary.

## 5. End-to-end data flow

1. **Sign up:** Signup page calls `POST /auth/register`. The API normalizes email, validates basic fields, bcrypt-hashes the password, and inserts into `users`. Student accounts become active; teacher accounts are created pending admin approval. Signup redirects back to login.
2. **Log in:** Login calls `POST /auth/login`. The API checks account status and bcrypt password, then returns a signed JWT plus a small user object. The browser stores both in localStorage and navigates based on role.
3. **Authenticated request:** Axios adds `Authorization: Bearer <token>`. `authMiddleware` verifies the JWT and exposes `{ user_id, role }` as `req.user`; route middleware may then restrict access by role.
4. **Read/write:** A controller validates or normalizes input, runs parameterized SQL using the shared `pg` pool (transactional writes use a checked-out client), and returns JSON. The page updates its local React state from the response.
5. **Logout:** The client removes token and user from localStorage and navigates to `/`.

```text
React page → service module → Axios interceptor → Express route
           → JWT/role middleware → controller → PostgreSQL
React page ← JSON response   ←──────────────────────────────┘
```

## 6. Main product workflows

### Account creation and approvals

- Signup accepts name, email, optional phone, password, and student/teacher type.
- Password minimum is eight characters; bcrypt rounds default to 10 and are configurable.
- Teachers start with `status='pending'`; admins can approve or reject teacher accounts. Login rejects pending teachers.
- Admin account/profile, teacher profile, regular user profile, and password-change handlers exist.

### Event creation and approval

- The event wizard collects basic event details, schedule, audience, registration rules, custom form fields, resources, coordinators, and result configuration.
- `POST /event` is available to admins and teachers. Zod validates event payloads. The controller inserts the event and related configuration in a database transaction.
- Events created by teachers start as `pending`; events created by admins start as `published`.
- Admins can list pending event requests and approve or reject them. Rejection reason records are stored separately.
- Admins can edit, soft-delete (set `is_deleted`), or cancel events. Teacher event views and management actions are exposed through event routes.

### Event discovery and registration

- User event list/detail routes return published, non-deleted events and related registration configuration, coordinators, form fields and result settings.
- A registration page renders configured fields and submits `formData` to `POST /api/user/events/:id/register`.
- The API checks the event, registration-enabled flag and registration window, rejects canceled/ongoing events, validates submitted field IDs and required values, and prevents duplicate active registrations.
- Approval-based registration starts in `pending`; other registrations are immediately `approved`.
- Individual registration writes `event_registrations` and `registration_custom_responses` atomically. Team registration additionally writes a team and membership rows, then the registration and custom answers. Re-registration after cancellation is supported.
- Users can list their registrations and withdraw; withdrawal changes registration status and removes team membership/empty team records as applicable.
- Admin/teacher-facing event management APIs list registrations and teams and update registration status.

### Results and notifications

- Result setup is stored in `event_result_config`; authorized event managers can read results and submit individual/team result rows in `event_results`.
- Notifications are created through `POST /notifications` (admin/teacher only), fetched for the authenticated user, and marked read individually or in bulk. Read state is held in `notification_reads`.

## 7. API map

All paths below are relative to the backend origin. Protected endpoints need a bearer JWT unless specified.

| Prefix | Purpose | Representative operations |
| --- | --- | --- |
| `/auth` | Public account access | `POST /register`, `POST /login` |
| `/admin` | Admin-only dashboard/profile/teacher/user management | dashboard, events, profile, teacher approvals, users CRUD/status |
| `/event` | Events, approvals, teacher operations and event management | create/list/detail/update/delete/cancel, teacher events/profile/dashboard/requests, registrations, teams, participants, results |
| `/api/user/events` | Participant event discovery | `GET /`, `GET /:id` |
| `/api/user` | Current user and registration actions | profile, registrations, password change, event register/withdraw |
| `/notifications` | Notification creation/read state | create, mine, mark one read, mark all read |

`backend/routes/notifications.js` is present but not mounted; the live notification router is `notificationRoutes.js`.

## 8. Data model visible from the code

The source queries or writes the following tables. Exact columns and constraints must be confirmed against the deployed PostgreSQL schema because no schema/migration files are included in this checkout.

| Table(s) | Purpose / relationships |
| --- | --- |
| `users` | Accounts, login credentials, role/status, contact/profile basics; owner/creator/coordinator/member references. |
| `user_profiles` | Extended participant profile, keyed to a user. |
| `admin_profiles`, `institution_settings` | Admin and institution profile/settings. |
| `events` | Event content, timing, venue/mode, creator, status, soft-delete flag. |
| `event_coordinators` | Many-to-many event/user coordinator assignment. |
| `event_audience` | Event target audience data. |
| `event_registration_settings` | Enablement, registration dates/type, participation type, participant/team limits. |
| `event_form_fields` | Per-event dynamic form definitions. |
| `event_registrations` | User’s event application/registration, status, timestamps, optional team/registration payload data. |
| `registration_custom_responses` | Submitted field values linked to a registration and form field. |
| `teams` or `event_teams`; `team_members`, `event_team_members` (also a legacy misspelling candidate) | Team and member data; helper detects supported table variants. |
| `event_result_config`, `event_results` | Event-specific result rules and submitted result rows. |
| `event_rejections`, `teacher_rejections` | Admin rejection reasons and history. |
| `notifications`, `notification_reads` | Shared notification content and per-user read timestamp. |

Simplified relationships:

```text
users ──< events (created_by)
users >──< events (event_coordinators)
events ──< event_registration_settings
events ──< event_form_fields
users ──< event_registrations >── events
event_registrations ──< registration_custom_responses >── event_form_fields
events ──< teams ──< team_members >── users
events ── event_result_config
events ──< event_results >── registrations or teams
notifications ──< notification_reads >── users
```

## 9. Technology and deployment configuration

- **Frontend:** React 19, React Router, Vite, Axios, Tailwind CSS, Radix-based UI pieces, Lucide icons, Framer Motion, and React Hot Toast.
- **Backend:** Node.js, Express 5, `pg`, bcrypt, jsonwebtoken, Zod, dotenv, and Nodemailer dependency.
- **Database:** PostgreSQL, deployed/configured as Supabase according to the README and SSL pool configuration.
- **Deployment noted in README:** Vercel frontend, Render backend, Supabase database.
- **Frontend API setting in code:** `VITE_API_BASE_URL`, fallback `http://localhost:3000`.
- **Backend settings used in code:** `PORT`, `FRONTEND_URL`, `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES`, `BCRYPT_ROUNDS`, and `NODE_ENV`.

## 10. Current limitations and mismatches to be aware of

- **No schema/migration source is checked in:** runtime correctness depends on external database tables, constraints and enum/check values matching controller SQL.
- **README feature claims exceed the code:** the authentication controller has no OTP/email-verification flow. Nodemailer is listed as a dependency but no mail workflow is mounted in the inspected routes/controllers. No certificate generation/issue endpoint or certificate settings table usage was found. Archiving/pinning notification features are not implemented in the active notification controller.
- **Role path inconsistency:** login routes students to `/user/dashboard`, while guest-route redirection and some guards send non-admin/non-teacher accounts to `/student/dashboard`. The user-facing event pages are under `/user/*`; the student route tree currently only exposes a dashboard.
- **Environment variable typo in README:** source reads `VITE_API_BASE_URL`; README examples mention `VITE_API_URL`. Use the source name for configuration.
- **Demo credential special case:** login code contains a hard-coded admin email/password bypass for `admin@example.com` / `admin123`; this is unsafe for a production backend and should be removed or replaced with a securely provisioned account.
- **Profile/settings breadth:** several profile areas have endpoints and UI, but no database migration proves the full README-described institution/certificate schema; treat those descriptions as intended capability until verified in the target DB.

## 11. Suggested orientation when changing the project

- For UI navigation or layout: start in `frontend/src/App.jsx`, `frontend/src/routes/`, and `frontend/src/layouts/`.
- For a screen’s API behavior: follow the page/component import into `frontend/src/services/` and then the matching `backend/routes/` entry.
- For API rules and data persistence: read its controller and the SQL table dependencies; verify those dependencies against the deployed schema.
- For event form behavior: trace `advancedEventWizard.jsx` and `components/event/steps/` into event validators, `eventController.addEvent`, then the registration controller.
- For access behavior: check both React route guards and the backend auth/role middleware.

