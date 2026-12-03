# System design

## Why

Farmers and buyers need an easy way to see produce prices and contact each other. FarmGate does this with a public price board, direct enquiries and a price history per crop.

## What

| Role | Can do |
|---|---|
| Visitor | Browse listings and price trends |
| Farmer | Post and close listings, handle enquiries |
| Buyer | Send and follow enquiries |
| Admin | View statistics, users and enquiries, record prices |

Out of scope for this version: payments, delivery, chat, image uploads and phone verification.

## Architecture

```mermaid
flowchart LR
  B[Browser: React client] -->|HTTPS JSON| A[NestJS API]
  A -->|Prisma| D[(PostgreSQL on Supabase)]
```

## Data model

```mermaid
erDiagram
  User ||--o{ Listing : posts
  User ||--o{ Enquiry : sends
  Crop ||--o{ Listing : has
  Crop ||--o{ PricePoint : tracks
  Listing ||--o{ Enquiry : receives
```

## Why this stack

| Choice | Reason |
|---|---|
| NestJS, React, Prisma, PostgreSQL | The programme stack, with a tight deadline |
| TypeScript on both sides | Catches mismatched data early |
| Relational database | Users, listings, enquiries and prices are closely linked |
| Vercel | Hosts both parts; Render asked for a payment method |

## Key decisions

- **Roles are enforced in the API.** The client hides pages, but the server guards are the real protection.
- **Admin cannot be chosen at registration.**
- **Passwords are hashed with bcrypt.** Login returns a token valid for one day.
- **Prices are whole naira**, which avoids rounding errors.
- **Only per-kg listings feed the chart**, so units stay comparable.
- **Listings are closed, not deleted**, so enquiry history is kept.
- **The chart averages prices per day** when several records share a date.

## Limitations and next steps

- Seeded prices are sample data, and listing prices are not verified.
- The login token is kept in browser storage; an HTTP-only cookie would be safer.
- There is no rate limiting, and the API accepts requests from any origin.
- The client has no automated tests.
- The client bundle is large; the chart could be loaded only when needed.
