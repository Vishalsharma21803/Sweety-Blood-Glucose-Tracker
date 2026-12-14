# Sweety – Blood Glucose Tracker

A web app where a diabetes patient records up to 4 blood glucose readings a day and sees daily, month-to-date and monthly reports.

**Stack:** React, Vite, Tailwind CSS, Node.js, Express, PostgreSQL, Redis and BullMQ, all in TypeScript.

![Start page with an example day that visitors can change](docs/screenshots/landing.png)

## Features

**Required**

- Sign up and log in. Passwords are hashed with bcrypt, and each user sees only their own readings.
- Add, view, edit and delete readings, with a clear message for every validation rule.
- Daily, month-to-date and monthly reports with the highest, lowest and average reading and the number of readings.

**Bonus**

- Pagination on `GET /api/readings?page=1&limit=20`
- Line chart of readings over the month
- Docker Compose for the app, PostgreSQL and Redis
- React Testing Library tests for the reading form
- Reports cached in Redis and cleared when a reading changes
- BullMQ job that logs patients with fewer than 4 readings each day
- Doctor role with read-only access to the reports of patients who chose that doctor

**Beyond the brief**

- A start page with an example day that plays by itself: drag a point and the figures follow
- A Today page with the four times of day, the last 7 days and the number of days in a row
- Doctors can sign up, and patients find them in a searchable list
- A target range that patients set themselves and see on their chart
- Light and dark theme, and calm animations that respect the device's reduced motion setting

## Quick start with Docker

You need Docker. From the project folder:

```bash
docker compose up --build -d
docker compose exec app node server/dist/scripts/seed.js
```

Open http://localhost:3000 and use a [demo account](#demo-accounts).

This uses ports 3000, 5433 (PostgreSQL) and 6379 (Redis) on your machine. If you already run Redis, give this one another port:

```bash
REDIS_PORT=6380 docker compose up --build -d
```

## Run it for development

You need Node.js 24 and Docker (for PostgreSQL and Redis).

### 1. Install

```bash
npm install
cp .env.example .env
```

### 2. Set up the database

```bash
docker compose up -d db redis
npm run db:migrate
npm run db:seed
```

PostgreSQL uses port **5433** on your machine, so it does not clash with one you may already run on 5432. To use your own PostgreSQL and Redis instead, create an empty database and change `DATABASE_URL` and `REDIS_URL` in `.env`.

Redis uses port 6379. If that is taken, start it with `REDIS_PORT=6380 docker compose up -d db redis`, and change 6379 to 6380 in `REDIS_URL` and `TEST_REDIS_URL` in `.env`.

### 3. Run the server and client

```bash
npm run dev
```

This starts both. Open http://localhost:5173. If the app from the Docker quick start is still running, stop it first with `docker compose stop app`, because both use port 3000. To run them separately, use `npm run dev -w server` and `npm run dev -w client`.

### 4. Run the tests

```bash
npm test              # everything
npm test -w server    # API tests, need the db and redis containers
npm test -w client    # React tests
```

The server tests use a separate `sweety_test` database, which Docker Compose creates. They refuse to run against a database whose name does not end in `_test`.

## Demo accounts

Created by `npm run db:seed`. The login page also has a button for each.

| Role    | Email                     | Password          |
| ------- | ------------------------- | ----------------- |
| Patient | `patient@demo.sweety.app` | `demo-sweety-123` |
| Doctor  | `doctor@demo.sweety.app`  | `demo-sweety-123` |

These logins are public, so use them for sample data only. Anyone who shares reports with the demo doctor makes them visible to every visitor.

The seed also adds three sample doctors and four sample patients, so that the lists are not empty. Nobody can log in to those. Running it again puts all of these accounts back to their starting state and does not touch other accounts.

## Commands

| Command                             | What it does                                        |
| ----------------------------------- | --------------------------------------------------- |
| `npm run dev`                       | Server and client with live reload                  |
| `npm run build`, `npm start`        | Production build, then migrate and serve everything |
| `npm run db:migrate`                | Run new SQL files from `server/migrations`          |
| `npm run db:seed`                   | Create or reset the demo accounts                   |
| `npm run reminders:run`             | Run the reminder job now, including today           |
| `npm run lint`, `npm run typecheck` | Check the code                                      |

## Environment variables

All are listed in `.env.example`.

| Variable                              | Purpose                                                     |
| ------------------------------------- | ----------------------------------------------------------- |
| `NODE_ENV`, `PORT`                    | Standard Node settings. Port 3000 by default                |
| `DATABASE_URL`, `REDIS_URL`           | Connections                                                 |
| `TEST_DATABASE_URL`, `TEST_REDIS_URL` | Connections for the server tests                            |
| `JWT_SECRET`                          | Signs the login cookie. At least 32 characters              |
| `COOKIE_SECURE`                       | `true` when the site is served over HTTPS                   |
| `APP_TIMEZONE`                        | Decides which day is today. `Asia/Kolkata` by default       |
| `SEED_DEMO_ON_START`                  | `true` resets the demo accounts each time the server starts |

## Project structure

```
server/
  migrations/     SQL files, run in name order
  src/
    modules/      one folder per feature: auth, readings, reports, today, target, doctors, reminders, demo
    middleware/   login check, role check, rate limit, error handler
    constants/    slots, limits and messages
    types/  schemas/  utils/  config/  db/  redis/  scripts/
  tests/          unit and integration
client/
  src/
    pages/        one file per route
    features/     components and data hooks, grouped by feature
    components/   shared UI and layout
    api/  constants/  types/  hooks/  utils/  styles/
  tests/
```

A request passes through **routes → controller → service → repository**. Routes hold the URLs, controllers handle the request and response, services hold the rules, and repositories hold the SQL. A small module leaves out a layer it does not need.

## API

All paths start with `/api`. Errors look like `{ "error": { "code", "message", "fields" } }`.

| Method and path                                                    | Who     | Purpose                                                                                           |
| ------------------------------------------------------------------ | ------- | ------------------------------------------------------------------------------------------------- |
| `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`     | Anyone  | Account. Registering also logs you in. Send `role`, `specialty` and `clinic` to register a doctor |
| `GET /auth/me`                                                     | User    | The current user                                                                                  |
| `GET /readings?page=1&limit=20`                                    | Patient | Own readings, newest first                                                                        |
| `POST /readings`, `PUT /readings/:id`, `DELETE /readings/:id`      | Patient | Change own readings                                                                               |
| `GET /today`                                                       | Patient | Today's readings, the last 7 days and the days in a row                                           |
| `GET /reports/daily`, `/reports/month-to-date`, `/reports/monthly` | Patient | Reports for `?date=YYYY-MM-DD`                                                                    |
| `GET /reports/chart`                                               | Patient | Readings from the 1st to `?date=`                                                                 |
| `GET`, `PUT`, `DELETE /my-target`                                  | Patient | The target range `{ low, high }`                                                                  |
| `GET /doctors?search=&page=1`                                      | Patient | Find a doctor by name, specialty or clinic                                                        |
| `GET`, `PUT`, `DELETE /my-doctor`                                  | Patient | See, choose (`{ doctorId }`) or remove the doctor                                                 |
| `GET /doctor/patients`                                             | Doctor  | Patients who chose this doctor, with their last 7 days                                            |
| `GET /doctor/patients/:id`                                         | Doctor  | One patient and their target range                                                                |
| `GET /doctor/patients/:id/reports/...`                             | Doctor  | The same four reports for one patient                                                             |

## Deployment

`render.yaml` describes one Render web service (API, React build and reminder worker) and a Redis instance. PostgreSQL runs on Neon, because Render's free database is deleted after about a month.

1. Create a Neon project and copy its connection string.
2. In Render, choose **New → Blueprint** and select this repository.
3. Paste the connection string when Render asks for `DATABASE_URL`.

On the free plan the app sleeps after 15 minutes without visitors, so the first page can take about a minute to load.

## Notes

### Assumptions

- **"MERN + PostgreSQL":** the brief asks for PostgreSQL, so there is no MongoDB.
- **Today:** the calendar day in India (`APP_TIMEZONE`) for every user, both for "no future dates" and for reminders.
- **Monthly report:** the whole month before the selected date, so a date in January shows December of the previous year.
- **Daily limit:** with 4 slots and one reading per slot, a fifth reading is always a duplicate too. The app checks for a full day first, otherwise the "only 4 readings" message could never appear.
- **Edits** follow the same rules as new readings, but ignore the reading being edited.
- **Decimals** such as `120.5` get their own message, "Value must be a whole number."
- **Doctors** can sign up by themselves, and nobody checks their licence. Every doctor is therefore marked "Not verified", and the app asks for confirmation before a patient shares anything. Only logged-in patients see the doctor list, and it never shows email addresses.
- **Days in a row** counts days with at least one reading. A row that ended yesterday still counts, because today is not over yet.
- **Reminders** are written to the `reminder_logs` table and the server log at 21:00 India time. No email is sent.
- **No medical judgement:** the app never labels a reading as high, low or normal. The target range starts empty, and the app suggests no numbers for it.

### Decisions worth knowing

- A database constraint on user, date and slot backs up the checks in code, so two requests sent at the same moment cannot both save.
- The login token is in an `httpOnly` cookie, which page scripts cannot read. Logging out removes the cookie, but a copied token would stay valid until it expires after 7 days.
- Another user's reading returns 404 and not 403, so its existence is not revealed.
- If Redis is down, reports come straight from PostgreSQL. Reports of users who changed a reading in the meantime are cleared once Redis is back.
- The reminder job also runs at startup and covers the last 7 days, so days when the app was asleep are still logged.

### With more time

- Password reset and email verification
- A timezone for each user
- Real reminders by email or notification
- An admin page that checks and approves doctors
- Browser tests and a CI pipeline
- Exporting reports as PDF or CSV

## Screenshots

| Today                                                                           | Reports                                                           |
| ------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| ![Today page with two of four readings saved](docs/screenshots/today.png)       | ![Reports page with a target range](docs/screenshots/reports.png) |
| **Readings**                                                                    | **Edit**                                                          |
| ![Readings page](docs/screenshots/readings.png)                                 | ![Edit dialog](docs/screenshots/edit.png)                         |
| **Validation**                                                                  | **Duplicate reading**                                             |
| ![Out of range message](docs/screenshots/validation.png)                        | ![Duplicate reading message](docs/screenshots/duplicate.png)      |
| **Empty report**                                                                | **Dark theme**                                                    |
| ![Report without readings](docs/screenshots/empty-day.png)                      | ![Reports in the dark theme](docs/screenshots/reports-dark.png)   |
| **Sharing with a doctor**                                                       | **Doctor's patients**                                             |
| ![Doctor list](docs/screenshots/my-doctor.png)                                  | ![Patient list](docs/screenshots/doctor-patients.png)             |
| **Doctor sign-up**                                                              | **Login**                                                         |
| ![Sign-up form for doctors](docs/screenshots/signup.png)                        | ![Login page](docs/screenshots/login.png)                         |
| **Phone**                                                                       |                                                                   |
| <img src="docs/screenshots/mobile.png" alt="Today page on a phone" width="280"> |                                                                   |
