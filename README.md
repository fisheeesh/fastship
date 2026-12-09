<h1 align="center">FastShip</h1>

<img src="docs/banner.png" alt="FastShip: Delivering happiness, fast as a flash. Great products deserve a great arrival: customers get their orders sooner, smile wider and keep coming back for more." width="100%" />

<p align="center">
  <img src="https://img.shields.io/badge/Python-3.12-3776AB?logo=python&amp;logoColor=white" alt="Python 3.12" />
  <img src="https://img.shields.io/badge/FastAPI-0.128-009688?logo=fastapi&amp;logoColor=white" alt="FastAPI 0.128" />
  <img src="https://img.shields.io/badge/PostgreSQL-17-4169E1?logo=postgresql&amp;logoColor=white" alt="PostgreSQL 17" />
  <img src="https://img.shields.io/badge/Redis-7-DC382D?logo=redis&amp;logoColor=white" alt="Redis 7" />
  <img src="https://img.shields.io/badge/Celery-5.6-37814A?logo=celery&amp;logoColor=white" alt="Celery 5.6" />
  <img src="https://img.shields.io/badge/React_Router-7.15-CA4245?logo=reactrouter&amp;logoColor=white" alt="React Router 7.15" />
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&amp;logoColor=white" alt="TypeScript 5.9" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4.2-06B6D4?logo=tailwindcss&amp;logoColor=white" alt="Tailwind CSS 4.2" />
  <img src="https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&amp;logoColor=white" alt="Docker Compose" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-yellow" alt="License: MIT" /></a>
</p>

FastShip is a delivery management platform for **sellers** and **delivery partners**.

A seller creates a shipment, and FastShip assigns it to a delivery partner who covers the destination zip code and still has capacity. From then on, the customer gets an email at every step, can follow the parcel on a public tracking page, and receives a **6-digit code** when it goes out for delivery. The partner enters that code at the door to close the job, and the customer is invited to leave a review.

The backend is an async **FastAPI** service with **PostgreSQL**, **Redis** and **Celery** workers. The frontend is a server-rendered **React Router v7** app with a typed API client generated from the OpenAPI schema. The whole stack runs locally with one command: `make up`.

## Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [How a shipment moves](#how-a-shipment-moves)
- [Folder structure](#folder-structure)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [API reference](#api-reference)
- [Testing and CI](#testing-and-ci)
- [Production setup](#production-setup)
- [Security notes](#security-notes)
- [Credits](#credits)
- [License](#license)

## Features

**Sellers**
- Create a shipment in one form, with a summary that fills in as you type; a delivery partner is assigned instantly by zip code and free capacity
- Dashboard with animated KPI cards, a 14-day trend, a status bar chart and the latest shipments
- Shipments list with status tabs, sorting and pagination
- Shipment page with the full timeline, handling tags, a printable **QR parcel label** and a public tracking link
- Cancel a shipment before it's delivered (the customer is emailed)

**Delivery partners**
- Choose the zip codes you serve and how many parcels you can carry at once
- See today's workload and remaining capacity
- **Scan a parcel's QR label** with the phone camera, or paste the tracking ID
- Update the status in a couple of taps; the API only allows valid next steps
- Mark a parcel delivered only with the customer's one-time code

**Customers** (no account needed)
- Email at every step: placed, out for delivery (with the code), delivered, cancelled
- Delivery code by SMS when a phone number is given ([ThaiBulkSMS](https://www.thaibulksms.com/))
- Public tracking page with a progress bar and timeline, opened with a short tracking ID like `FS-CF8EA6FC`
- One-click review link after delivery

**Platform**
- Email verification on sign up, password reset by email, JWT sessions that are revoked on logout
- Background email and SMS through Celery, so API responses never wait on SMTP
- Light and dark mode: follows the OS setting, remembers your choice, switches with a circular reveal
- Every form validated in the browser with zod + React Hook Form, using the same limits as the API
- Demo data seeding, one-click demo login, Mailpit inbox for local email, one-command Docker setup
- 26 API tests that run without Postgres, Redis or a mail server, plus CI on every push

## Screenshots

<table>
  <tr>
    <th width="50%"><h3>Landing page</h3></th>
    <th width="50%"><h3>Landing page (night)</h3></th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/landing.png" alt="FastShip landing page hero: Delivering happiness, fast as a flash" /></td>
    <td><img src="docs/screenshots/landing-dark.png" alt="The landing page hero in dark mode" /></td>
  </tr>
</table>

<table>
  <tr>
    <th width="50%"><h3>Log in</h3></th>
    <th width="50%"><h3>Partner sign up</h3></th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/login.png" alt="Log in page with the seller and partner switch and one-click demo accounts" /></td>
    <td><img src="docs/screenshots/signup.png" alt="Delivery partner sign up with zip code chips and parcel capacity" /></td>
  </tr>
</table>

<table>
  <tr>
    <th width="50%"><h3>Seller dashboard</h3></th>
    <th width="50%"><h3>Partner dashboard (night)</h3></th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/seller-dashboard.png" alt="Seller dashboard with KPI cards, a 14-day trend and a status bar chart" /></td>
    <td><img src="docs/screenshots/partner-dashboard.png" alt="Delivery partner dashboard in dark mode with capacity" /></td>
  </tr>
</table>

<table>
  <tr>
    <th width="50%"><h3>New shipment</h3></th>
    <th width="50%"><h3>Shipment details</h3></th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/new-shipment.png" alt="New shipment form with a summary that fills in as you type" /></td>
    <td><img src="docs/screenshots/shipment-detail.png" alt="Shipment page with the FS tracking ID, timeline and QR parcel label" /></td>
  </tr>
</table>

<table>
  <tr>
    <th width="50%"><h3>Shipments</h3></th>
    <th width="50%"><h3>Scan and update (night)</h3></th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/shipments.png" alt="Shipments list with status tabs, short tracking IDs and pagination" /></td>
    <td><img src="docs/screenshots/partner-scan.png" alt="Partner scan page in dark mode with the status options and ETA date picker" /></td>
  </tr>
</table>

<table>
  <tr>
    <th width="50%"><h3>Track a package</h3></th>
    <th width="50%"><h3>FAQ</h3></th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/tracking.png" alt="Public tracking page opened with an FS tracking ID, showing progress and timeline" /></td>
    <td><img src="docs/screenshots/faq.png" alt="Frequently asked questions on the landing page" /></td>
  </tr>
</table>

## Tech stack

| Layer | Technology | Used for |
| --- | --- | --- |
| API | [FastAPI](https://fastapi.tiangolo.com/), Uvicorn, Pydantic v2 | Async REST API, validation, OpenAPI 3.1 schema |
| Data access | [SQLModel](https://sqlmodel.tiangolo.com/) / SQLAlchemy 2 (async), asyncpg, Alembic | Models, queries, migrations |
| Database | PostgreSQL 17 | Sellers, partners, locations, shipments, events, tags, reviews |
| Cache and queue | Redis 7 | Token blacklist (db0), delivery codes (db1), Celery broker and results (db9) |
| Background jobs | [Celery](https://docs.celeryq.dev/) | Sending templated emails and SMS off the request path |
| Email and SMS | fastapi-mail (SMTP), ThaiBulkSMS | Notifications; [Mailpit](https://mailpit.axllent.org/) catches mail locally |
| Auth | OAuth2 password flow, PyJWT, bcrypt, itsdangerous | Sessions, password hashing, signed email links |
| Web app | [React Router v7](https://reactrouter.com/) (SSR, Vite), React 19, TypeScript | Landing page, auth and dashboards |
| Data fetching | TanStack Query, axios client generated by [swagger-typescript-api](https://github.com/acacode/swagger-typescript-api) | Typed API calls, caching, refetch after writes |
| UI | Tailwind CSS v4, shadcn/ui (Radix), [Magic UI](https://magicui.design/), lucide + react-icons, Red Hat Display / Text | Components, light and dark themes |
| Motion and charts | [Motion](https://motion.dev/), Recharts (shadcn charts) | Landing page animation, dashboard charts |
| Forms | React Hook Form, zod | Client-side validation that mirrors the API's pydantic rules |
| Docs | [Scalar](https://scalar.com/) | Interactive API reference at `/docs` |
| Tooling | Docker Compose, Make, pytest, GitHub Actions | Local stack, commands, tests, CI |
| Observability | Better Stack (Logtail), optional | Request logs with status and duration |

## Architecture

<img src="docs/architecture/fastship-architecture.png" alt="FastShip architecture: users, web app, FastAPI, PostgreSQL, Redis, Celery, notifications, shipment lifecycle and deployment" width="100%" />

> Drawn in Excalidraw. Open [`docs/architecture/fastship-architecture.excalidraw`](docs/architecture/fastship-architecture.excalidraw) at [excalidraw.com](https://excalidraw.com) to edit it.

- **Web app → API.** The React Router app renders on the server, then talks to the API from the browser with a typed client. Sessions are JWTs sent as `Bearer` tokens; a 401 logs the user out cleanly.
- **API layers.** Routers (`/seller`, `/partner`, `/shipment`, `/contact`) only handle HTTP. Dependencies resolve the session and the current user. Services hold the business rules (assignment, status changes, delivery codes) and talk to the database.
- **PostgreSQL** stores everything durable. A shipment has no status column: its status is the latest `ShipmentEvent` on its timeline, so the history can never disagree with the current state.
- **Redis** has three jobs: revoked token IDs (so logout takes effect immediately), short-lived delivery codes, and the Celery queue.
- **Celery workers** send every email and SMS. The API only enqueues a task, so a slow mail server never slows down a request.
- **Errors** are typed (`FastShipException` subclasses), each mapped to one HTTP status with a readable `detail` that the UI shows as is.

## How a shipment moves

```mermaid
sequenceDiagram
    autonumber
    actor Seller
    participant API as FastAPI
    participant DB as PostgreSQL
    participant Q as Redis + Celery
    actor Partner as Delivery partner
    actor Customer

    Seller->>API: POST /shipment (contents, weight, zip, customer email)
    API->>DB: find a verified partner serving the zip with free capacity
    API->>DB: save shipment + "placed" event
    API-->>Q: enqueue "your order is on its way" email
    Q-->>Customer: email with tracking link
    Partner->>API: PATCH /shipment (in_transit, scanned at hub)
    Partner->>API: PATCH /shipment (out_for_delivery)
    API->>Q: store 6-digit code (Redis, 7 days) + enqueue SMS or email
    Q-->>Customer: delivery code
    Customer->>Partner: shares the code at the door
    Partner->>API: PATCH /shipment (delivered, code)
    API->>API: code matches? otherwise 400
    API-->>Q: enqueue "delivered" email with signed review link
    Customer->>API: POST /shipment/review (rating, comment)
```

**Status rules** (enforced by the API, mirrored in the UI):

| From | A partner can set | Notes |
| --- | --- | --- |
| `placed` | `in_transit`, `out_for_delivery` | `placed` is set on creation |
| `in_transit` | `in_transit`, `out_for_delivery` | Several hub scans are fine |
| `out_for_delivery` | `in_transit`, `out_for_delivery`, `delivered` | Re-sending `out_for_delivery` issues a new code; `delivered` needs the code |
| `delivered`, `cancelled` | nothing | Final states |

Only the seller can cancel, and only before delivery.

<details>
<summary>Data model</summary>

```mermaid
erDiagram
    SELLER ||--o{ SHIPMENT : creates
    DELIVERY_PARTNER ||--o{ SHIPMENT : delivers
    DELIVERY_PARTNER }o--o{ LOCATION : "serves (servicable_location)"
    SHIPMENT ||--|{ SHIPMENT_EVENT : "timeline"
    SHIPMENT ||--o| REVIEW : "gets"
    SHIPMENT }o--o{ TAG : "shipment_tag"

    SELLER {
        uuid id
        string name
        string email
        string address
        int zip_code
        bool email_verified
    }
    DELIVERY_PARTNER {
        uuid id
        string name
        string email
        int max_handling_capacity
        bool email_verified
    }
    LOCATION {
        int zip_code
    }
    SHIPMENT {
        uuid id
        string content
        float weight
        int destination
        string client_contact_email
        datetime estimated_delivery
    }
    SHIPMENT_EVENT {
        uuid id
        enum status
        int location
        string description
        datetime created_at
    }
    TAG {
        uuid id
        enum name
        string instruction
    }
    REVIEW {
        uuid id
        int rating
        string comment
    }
```

</details>

## Folder structure

```
fastship/
├── docker-compose.yml        # full stack: db, redis, mailpit, api, worker, ui
├── Makefile                  # make up / dev / test / seed / client ...
├── .env.example              # optional overrides for docker compose
├── docs/
│   ├── architecture/         # Excalidraw source + PNG/SVG exports
│   ├── screenshots/          # images used in this README
│   └── banner.png            # README banner (snapshot of the share image)
├── server/                   # FastAPI + Celery
│   ├── app/
│   │   ├── main.py           # app factory, CORS, request logging, /docs, /health
│   │   ├── config.py         # typed settings from env (pydantic-settings)
│   │   ├── api/
│   │   │   ├── routers/      # seller, delivery_partner, shipment, contact
│   │   │   ├── schemas/      # request/response models
│   │   │   └── dependencies.py   # session, current user, services
│   │   ├── services/         # business rules: assignment, status changes, auth
│   │   ├── database/         # SQLModel models, async session, Redis helpers
│   │   ├── worker/tasks.py   # Celery tasks: templated email, SMS
│   │   ├── templates/        # Jinja emails + tracking, review and reset pages
│   │   ├── scripts/seed.py   # demo data
│   │   └── tests/            # pytest suite (SQLite, mocked Redis/Celery)
│   ├── migrations/           # Alembic history
│   ├── Dockerfile
│   └── requirements*.txt
└── ui/                       # React Router v7 web app
    ├── app/
    │   ├── routes/           # home, track, auth/*, app/* (dashboard, shipments, scan ...)
    │   ├── components/       # app/, auth/, marketing/, brand/, theme/, ui/ (shadcn + Magic UI)
    │   ├── contexts/         # auth session, light/dark theme
    │   └── lib/              # generated API client, queries, helpers
    ├── public/               # logo, favicon, illustrations, og-image.png
    ├── og/card.html          # source of the share image
    └── Dockerfile
```

## Getting started

### Option 1: Docker (recommended)

You need Docker with Compose v2.

```bash
git clone https://github.com/fisheeesh/fastship.git
cd fastship
make up
```

`make up` builds the images, starts every service, waits until they are healthy and loads demo data. Then open:

| What | URL |
| --- | --- |
| Web app | http://localhost:5173 |
| API reference (Scalar) | http://localhost:8000/docs |
| Email inbox (Mailpit) | http://localhost:8025 |

**Demo accounts** (password `fastship123` for all of them):

| Role | Email |
| --- | --- |
| Seller | `seller@fastship.dev` |
| Delivery partner | `partner@fastship.dev` |
| Delivery partner | `metro@fastship.dev` |

Try the full loop: log in as the seller and create a shipment to zip `10200`, then log in as `partner@fastship.dev`, open it from **Scan & update**, mark it **out for delivery**, copy the code from the email in Mailpit, and mark it **delivered**.

No `make`? Run `docker compose up -d --build --wait && docker compose exec api python -m app.scripts.seed`.

### Option 2: Run locally

You need Python 3.12, Node 22, PostgreSQL and Redis. For email, run Mailpit (`docker run -p 1025:1025 -p 8025:8025 axllent/mailpit`) or point the SMTP settings at a real provider.

```bash
cp server/.env.example server/.env    # then edit the database settings
cp ui/.env.example ui/.env
make install                          # Python venv + npm packages
cd server && venv/bin/python -m app.scripts.seed && cd ..   # optional demo data
make dev                              # API :8000, Celery worker, web app :5173
```

Tables are created on startup. To apply the Alembic history instead, run `make migrate`.

### Make commands

| Command | What it does |
| --- | --- |
| `make up` | Build and start the Docker stack, then seed demo data |
| `make down` / `make reset` | Stop the stack / stop and delete the database volume |
| `make logs`, `make ps` | Follow logs / list services |
| `make seed` | Load demo accounts and shipments (safe to re-run) |
| `make install` | Install backend and frontend dependencies for local work |
| `make dev` | Run API, worker and web app locally with reload |
| `make test` | Run the API test suite |
| `make typecheck`, `make build` | Type-check / build the web app |
| `make client` | Regenerate the typed API client from the running API |
| `make migrate` | Apply Alembic migrations |

## Configuration

The API reads its settings from environment variables (or `server/.env`). With Docker, everything has a local default; copy `.env.example` to `.env` to override.

| Variable | Default | Purpose |
| --- | --- | --- |
| `POSTGRES_SERVER`, `POSTGRES_PORT`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | `db`, `5432`, `fastship` ... | Database connection |
| `REDIS_HOST`, `REDIS_PORT` | `redis`, `6379` | Token blacklist, delivery codes, Celery |
| `JWT_SECRET` | local placeholder | Signs JWTs and email links. **Set a long random value in production** |
| `API_URL` | `http://localhost:8000` | Base URL used in verification, reset and review links |
| `FRONTEND_URL` | `http://localhost:5173` | Where email verification redirects to |
| `CORS_ORIGINS` | `http://localhost:5173,...` | Comma-separated browser origins allowed to call the API |
| `MAIL_SERVER`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM` | Mailpit | SMTP settings |
| `MAIL_STARTTLS`, `MAIL_SSL_TLS`, `USE_CREDENTIALS`, `VALIDATE_CERTS` | `false` locally | Use `true` for real SMTP providers |
| `CONTACT_EMAIL` | `hello@fastship.dev` | Receives messages from the landing page form |
| `THAIBULKSMS_API_KEY`, `THAIBULKSMS_API_SECRET`, `THAIBULKSMS_SENDER` | empty | SMS delivery codes. Without them the worker logs the message instead |
| `LOGTAIL_SOURCE_TOKEN`, `LOGTAIL_HOST` | empty | Ship request logs to Better Stack |
| `LOG_SQL` | `false` | Echo every SQL statement |

Web app build variables (`ui/.env`, or Docker build args):

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Public URL of the API, as the browser sees it |
| `VITE_SITE_URL` | Public URL of the web app, for the absolute `og:image` link |
| `VITE_MAILPIT_URL` | Shown after sign up so local testers can open the inbox. Leave empty in production |
| `VITE_SHOW_DEMO_ACCOUNTS` | Show the "Fill in demo login" helper on the login page |

## API reference

Interactive docs with request examples: **`/docs`** (Scalar). The raw schema is at `/openapi.json`. 🔒 needs a `Bearer` token from the matching login.

| Method | Path | | Description |
| --- | --- | --- | --- |
| `POST` | `/seller/signup`, `/partner/signup` | | Create an account and email a verification link |
| `POST` | `/seller/login`, `/partner/login` | | OAuth2 password form, returns a JWT |
| `POST` | `/seller/logout`, `/partner/logout` | 🔒 | Revoke the current token |
| `POST` | `/seller/forgot-password`, `/partner/forgot-password` | | Email a reset link (same answer whether or not the email exists) |
| `GET` / `PATCH` | `/seller/me`, `/partner/me` | 🔒 | Read or update the profile (partners: zip codes and capacity) |
| `GET` | `/seller/shipments`, `/partner/shipments` | 🔒 | Paginated list: `page`, `page_size`, `order`, `status` |
| `GET` | `/seller/shipments/stats`, `/partner/shipments/stats` | 🔒 | Counts per current status |
| `POST` | `/shipment/` | 🔒 seller | Create a shipment, assign a partner, email the customer |
| `GET` | `/shipment/?id=` | | Public shipment view for tracking (no customer contact details) |
| `PATCH` | `/shipment/?id=` | 🔒 partner | Add a timeline event; `delivered` needs `verification_code` |
| `POST` | `/shipment/cancel?id=` | 🔒 seller | Cancel before delivery |
| `DELETE` | `/shipment/?id=` | 🔒 seller | Delete a shipment and its history |
| `POST` / `DELETE` | `/shipment/tag?id=&tag_name=` | 🔒 seller | Add or remove a handling tag |
| `GET` | `/shipment/tagged?tag_name=` | 🔒 seller | Your shipments with a tag |
| `POST` | `/shipment/review?token=` | | Submit a rating from the emailed review link |
| `POST` | `/contact` | | Landing page contact form |
| `GET` | `/health` | | Liveness check that also pings the database |

Errors always look like `{"detail": "A sentence you can show to the user."}`.

## Testing and CI

```bash
make test        # or: cd server && venv/bin/python -m pytest -q
```

The suite (26 tests) covers sign up, login, verification, profile updates, shipment creation and assignment, status rules, delivery codes, cancellation, tags, reviews, pagination and stats. It runs on in-memory SQLite with Redis and Celery replaced by in-memory fakes, so it needs no services.

[GitHub Actions](.github/workflows/ci.yml) runs on every push and pull request: the API tests, the web app typecheck and production build, and a `docker compose build`.

## Production setup

The project ships as two Docker images (API and web app) plus managed PostgreSQL and Redis. The steps below use [Render](https://render.com), where FastShip has been deployed before, but any container host works the same way.

1. **Provision data services.** Create a PostgreSQL 17 database and a Redis (Render Key Value) instance. Note their connection details.
2. **Build and push the images** (replace `<user>` with your Docker Hub name, and the URLs with yours):
   ```bash
   docker build -t <user>/fastship-api:latest ./server
   docker build -t <user>/fastship-ui:latest ./ui \
     --build-arg VITE_API_URL=https://api.your-domain.com \
     --build-arg VITE_SITE_URL=https://your-domain.com \
     --build-arg VITE_MAILPIT_URL= \
     --build-arg VITE_SHOW_DEMO_ACCOUNTS=false
   docker push <user>/fastship-api:latest
   docker push <user>/fastship-ui:latest
   ```
3. **API web service** from `<user>/fastship-api`. It listens on `$PORT` automatically. Set the variables from [Configuration](#configuration): database and Redis settings, a strong `JWT_SECRET`, real SMTP credentials, `API_URL`, `FRONTEND_URL` and `CORS_ORIGINS` (your web app's URL). Use `/health` as the health check path.
4. **Celery worker** as a background worker from the same image, with the same variables and the command:
   ```bash
   celery -A app.worker.tasks worker --loglevel=info
   ```
5. **Web app** from `<user>/fastship-ui` (it listens on `$PORT`, default 3000).
6. **Database schema.** Tables are created on first start. For later schema changes, run `alembic upgrade head` from the API image (for example as a pre-deploy command). Migrations read the same settings as the app.
7. **Optional:** set `THAIBULKSMS_*` for SMS codes and `LOGTAIL_SOURCE_TOKEN` for Better Stack logs. Run `python -m app.scripts.seed` once if you want the demo accounts on a public demo.

**Checklist before going live**
- [ ] `JWT_SECRET` is long and random, and only lives in the host's secret store
- [ ] `CORS_ORIGINS` lists only your web app's origin
- [ ] SMTP uses TLS (`MAIL_STARTTLS=true`, `VALIDATE_CERTS=true`)
- [ ] `VITE_SHOW_DEMO_ACCOUNTS=false` unless it's a public demo
- [ ] Database credentials are not committed anywhere (see `.env.example` for the variables)

## Security notes

- Passwords are hashed with bcrypt. Login answers the same way for a wrong email or a wrong password.
- JWTs expire after 30 minutes and carry a unique `jti`; logout adds it to a Redis blacklist so the token stops working at once.
- Email verification, password reset and review links are signed with itsdangerous, each with its **own salt and expiry**, so one kind of link can't be replayed as another.
- Delivery codes come from Python's `secrets` module, live in Redis for 7 days and are deleted after delivery or cancellation.
- Every write checks ownership: sellers only touch their own shipments, partners only the ones assigned to them.
- The public shipment endpoint never returns customer email or phone.
- "Forgot password" gives the same answer whether or not the email has an account.

## Credits

- Illustrations: [unDraw](https://undraw.co) by Katerina Limpitsouni, recoloured to the FastShip palette
- Landing page layout inspired by the [Deliver website design](https://dribbble.com/shots/15003448-Deliver-Website-Design) shot on Dribbble
- Animated components from [Magic UI](https://magicui.design/) (blur fade, number ticker, highlighter, dot pattern, theme toggler)
- Architecture diagram made with [Excalidraw](https://excalidraw.com)

## License

FastShip is released under the [MIT License](LICENSE).

The banner is a snapshot of the share image. Regenerate it after changing that image: edit [`ui/og/card.html`](ui/og/card.html), screenshot it at 1200x630 to `ui/public/og-image.png`, and copy that file to `docs/banner.png`.
