# FastShip web app

React Router v7 (SSR, Vite) app for FastShip: the landing page, public tracking, sign up / log in, and the seller and delivery partner dashboards.

See the [main README](../README.md) for the full project, architecture and setup.

```bash
cp .env.example .env
npm ci
npm run dev            # http://localhost:5173 (expects the API on VITE_API_URL)
npm run typecheck
npm run build && npm start
npm run generate:api   # regenerate app/lib/client.ts from the running API's OpenAPI schema
```

- `app/routes`: `home`, `track`, `auth/*` (login, signup, forgot password) and `app/*` (dashboard, shipments, new shipment, shipment detail, scan, account)
- `app/lib/client.ts`: generated, do not edit by hand. Run `npm run generate:api` after API changes.
- `og/card.html`: source of `public/og-image.png`, the social share image and README banner.
