# FarmGate

A farm-to-market price board for Nigeria. Farmers post produce with their own prices, buyers compare and enquire directly, and everyone can see how prices are moving.

- **Live app:** https://farmgate-client.vercel.app
- **Live API:** https://farmgate-ten-rouge.vercel.app/crops
- **Repository:** https://github.com/cyn4sh/farmgate

> Seeded price history is **sample data** for demonstration. It is not live market data.

## The problem and the SDGs

Smallholder farmers and buyers often lack a simple, shared view of produce prices, which makes it hard to judge a fair deal.

| Goal | How FarmGate relates to it |
|---|---|
| SDG 1: No Poverty | Helps farmers see price information before they sell |
| SDG 2: Zero Hunger | Makes locally available food easier to find |
| SDG 8: Decent Work and Economic Growth | Gives small producers a direct route to buyers |

These are the goals the project aims to support. No impact has been measured.

## Features

- Register and log in as a farmer or buyer (admin accounts are created in the database)
- Browse listings with search, crop and state filters, and pagination
- Farmers: post produce, mark listings sold or closed, handle incoming enquiries
- Buyers: send enquiries and follow their status
- **Advanced feature:** price trend chart per crop, with a state filter and table view
- Admin: statistics, users, enquiries and price recording
- Responsive layout, motion that respects reduced-motion settings

## Tech stack

| Layer | Tools |
|---|---|
| Client | React, TypeScript, Vite, Tailwind CSS, React Router, Recharts |
| API | NestJS, TypeScript, Passport JWT, bcrypt, class-validator |
| Data | PostgreSQL (Supabase), Prisma 7 |
| Quality and delivery | Vitest, Supertest, GitHub Actions, Vercel |

## Screenshots

![Home page, top](docs/screenshots/home-1.png)
![Home page, lower half](docs/screenshots/home-2.png)
![Listings](docs/screenshots/listings.png)
![Price trends](docs/screenshots/prices.png)
![Admin, top](docs/screenshots/admin-1.png)
![Admin, lower half](docs/screenshots/admin-2.png)

## Run it locally

You need Node.js 26 (the version used in CI), npm and a PostgreSQL database.

```bash
git clone https://github.com/cyn4sh/farmgate.git
cd farmgate/api
npm install
```

Create `api/.env`:

```
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/postgres?sslmode=require"
JWT_SECRET="a-long-random-string"
```

Then set up the database and start the API on port 3000:

```bash
npx prisma migrate deploy
npx tsx prisma/seed.ts
npm run start:dev
```

The seed script **deletes all existing price points** before adding sample history. Do not run it on data you want to keep.

In a second terminal, from the repository root:

```bash
cd client
npm install
VITE_API_URL=http://localhost:3000 npm run dev
```

Without `VITE_API_URL` on that command, the client uses the live API set in `client/.env`.

## Tests

```bash
cd api
npm test          # unit tests
npm run test:e2e  # end-to-end flow with an in-memory database
```

CI runs both, then builds the API and the client, on every push to `main`.

## API overview

| Method and path | Access |
|---|---|
| `POST /auth/register`, `POST /auth/login` | Public |
| `GET /auth/me` | Logged in |
| `GET /crops`, `GET /crops/:id/prices` | Public |
| `GET /listings`, `GET /listings/:id` | Public |
| `GET /listings/mine`, `POST /listings` | Farmer |
| `PATCH /listings/:id` | Owner or admin |
| `POST /enquiries`, `GET /enquiries/mine` | Buyer |
| `GET /enquiries/incoming` | Farmer |
| `GET /enquiries` | Admin |
| `PATCH /enquiries/:id` | Listing's farmer or admin |
| `GET /admin/stats`, `GET /admin/users`, `POST /admin/price-points` | Admin |

## More documents

- [Design document](docs/DESIGN.md)
- [Deployment guide](DEPLOYMENT.md)
- [Contributions](CONTRIBUTIONS.md)

## Media credits

Photos and video from [Pexels](https://www.pexels.com).

| Item | Creator |
|---|---|
| Tomato | Vishnu Gopal |
| Pepper | Terrance Barksdale |
| Onion | Shaddam Hossain |
| Maize | Anuj Kumar |
| Yam | Kings Studio |
| Cassava | Daniel Dan |
| Plantain | Yoendry Prieto |
| Avocado | Dan Kheyfets |
| Watermelon | Anderson Martins |
| Orange | Andrei Danilson |
| Rain on leaves video | Harvey Tan Villarino |
