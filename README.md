# AI Content Generator Dashboard

A Next.js application for generating "VS Balance Game" content using AI (OpenAI GPT-4o) and managing it via a dashboard. Data is persisted to a PostgreSQL database using Prisma ORM.

## Features

- **AI Generation**: Automatically generates balance game topics, arguments (Side A vs Side B), and simulated user comments.
- **Dashboard UI**: Review, edit, and publish generated content.
- **Database Storage**: Saves content to PostgreSQL (Vercel Postgres / Supabase) via Prisma.
- **Mock Mode**: Works without an API key for testing purposes.

## Tech Stack

- **Framework**: Next.js (App Router)
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL
- **ORM**: Prisma
- **AI**: OpenAI API

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Variables
Create a `.env` file in the root directory (copy from `.env.example`):

```bash
cp .env.example .env
```

Fill in your credentials:
- `OPENAI_API_KEY`: Your OpenAI API key.
- `POSTGRES_PRISMA_URL`: Connection string for Prisma (Pooling).
- `POSTGRES_URL_NON_POOLING`: Connection string for Direct connection.

### 3. Database Setup
Push the Prisma schema to your database to create the necessary tables:

```bash
npx prisma db push
```

If you modify `prisma/schema.prisma`, regenerate the client:
```bash
npx prisma generate
```

### 4. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000/admin/generator](http://localhost:3000/admin/generator) to access the dashboard.
