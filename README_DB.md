# Database Setup

This project uses **Prisma** with **PostgreSQL** (Vercel Postgres or Supabase).

## 1. Environment Variables
Copy `.env.example` to `.env` and fill in your database credentials and OpenAI API Key.

## 2. Setup Database
Run the following command to push the schema to your database (this creates the tables):

```bash
npx prisma db push
```

## 3. Generate Client
If you change the schema, remember to regenerate the client:

```bash
npx prisma generate
```

## 4. Run Development Server
```bash
npm run dev
```
