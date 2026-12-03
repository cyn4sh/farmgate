# Deployment

FarmGate is one repository deployed as **two Vercel projects**. Both redeploy when `main` is pushed.

| Project | Root directory | Preset | URL |
|---|---|---|---|
| API | `api` | NestJS | https://farmgate-ten-rouge.vercel.app |
| Client | `client` | Vite | https://farmgate-client.vercel.app |

## Database (Supabase)

1. Create a project and copy the **Session pooler** connection string (port 5432).
2. Add `?sslmode=require&connect_timeout=30`.
3. From `api/`, run `npx prisma migrate deploy`, then `npx tsx prisma/seed.ts` for sample data.

## API

1. Import the repository into Vercel.
2. Set Root Directory to `api` and the preset to **NestJS**.
3. Add `DATABASE_URL` and `JWT_SECRET` for Production and Preview.
4. Deploy, then check that `/crops` returns a list.

## Client

1. Import the same repository as a second project.
2. Set Root Directory to `client` and the preset to **Vite**.
3. No dashboard variables are needed: `client/.env` holds the public `VITE_API_URL`. Never put secrets in the client.
4. Deploy, then refresh a page such as `/prices` to confirm it loads.

## Admin account

Registration only creates farmers and buyers. To promote a user, run this against the database, then log in again:

```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'someone@example.com';
```

## Issues met and how they were solved

| Issue | Cause | Fix |
|---|---|---|
| Vercel picked the Vite preset for the API | Vitest pulls in Vite | Chose the NestJS preset by hand |
| Prisma client missing on the server | Generated client is git-ignored | Added `postinstall: prisma generate` |
| Prisma error P1013, invalid domain character | Connection string still had the `<region>` placeholder | Used the real connection string |
| Database password broke the URL | Special characters need URL encoding | Used letters and numbers only |
| 404 when refreshing a client page | Vercel looked for a file that does not exist | Added a rewrite to `index.html` in `client/vercel.json` |
| One API address asked visitors to log in to Vercel | It was not the public domain | Used the public domain |

## Things to know

- A free Supabase project pauses after a period of inactivity. If the API returns errors, resume it in the Supabase dashboard.
- CI (GitHub Actions) tests and builds. Vercel deploys separately and does not wait for CI to pass.
