# Antronaut Customer Portal

This is a private customer portal for Antronaut clients, designed to provide secure access to company-specific projects, files, and data. It features email login and a mobile-friendly dashboard.

## Table of Contents

- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
  - [Running Locally](#running-locally)
- [Deployment](#deployment)
  - [Vercel](#vercel)
  - [Railway](#railway)
  - [Docker](#docker)
- [Features (Planned/Future)](#features-plannedfuture)

## Project Structure

- `src/app`: Next.js 14 App Router for pages and API routes.
  - `layout.tsx`: Root layout for the application.
  - `page.tsx`: The home page, serving as a landing for login.
  - `api/auth/[...nextauth]/route.ts`: (Future) NextAuth.js API route for authentication.
  - `dashboard/page.tsx`: (Future) The customer dashboard.
  - `projects/[id]/page.tsx`: (Future) Specific project detail page.
  - `files/[id]/page.tsx`: (Future) Specific file detail/download page.
- `public`: Static assets.
- `package.json`: Project dependencies and scripts.
- `next.config.js`: Next.js configuration.
- `tsconfig.json`: TypeScript configuration.
- `Dockerfile`: Docker configuration for production deployment.
- `docker-compose.yml`: Docker Compose setup for local development with a database.
- `vercel.json`: Vercel deployment configuration.
- `railway.json`: Railway deployment configuration.
- `env.example`: Example environment variables.

## Getting Started

### Prerequisites

Before you begin, ensure you have the following installed:

- Node.js (v18 or higher)
- pnpm (or npm/yarn, but pnpm is used in scripts and Dockerfile)
- Docker (if running with Docker Compose)
- Git

### Installation

1.  **Clone the repository:**
    ```bash
    git clone <your-repo-url>
    cd antronaut-customer-portal
    ```

2.  **Install dependencies:**
    ```bash
    pnpm install
    ```

### Environment Variables

Create a `.env` file in the root of your project based on `env.example`:

```bash
cp env.example .env
```

Then, fill in the values:

-   `NEXTAUTH_SECRET`: A long, random string. You can generate one with `openssl rand -base64 32`.
-   `NEXTAUTH_URL`: The base URL of your application (e.g., `http://localhost:3000` for local, your Vercel/Railway URL for production).
-   `DATABASE_URL`: Your PostgreSQL connection string (e.g., `postgresql://user:password@localhost:5432/mydatabase`).
-   `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`: Used by `docker-compose.yml` for the local PostgreSQL setup.

### Running Locally

1.  **Start the database (with Docker Compose):**
    ```bash
    docker-compose up -d db
    ```

2.  **Run database migrations (future step with an ORM like Prisma/Drizzle):**
    *This project currently only sets up the front-end skeleton. You would integrate an ORM here.*

3.  **Start the Next.js development server:**
    ```bash
    pnpm dev
    ```

    The application will be accessible at `http://localhost:3000`.

## Deployment

### Vercel

This project is configured for easy deployment to Vercel. Ensure your `NEXTAUTH_SECRET` and `NEXTAUTH_URL` (set to your Vercel domain) and `DATABASE_URL` are configured as environment variables in your Vercel project settings.

### Railway

The `railway.json` provides a configuration for Railway deployments. Configure your environment variables on Railway for `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, and `DATABASE_URL`.

### Docker

The provided `Dockerfile` allows you to build and run the application in a Docker container.

1.  **Build the Docker image:**
    ```bash
    docker build -t antronaut-portal .
    ```

2.  **Run the Docker container:**
    ```bash
    docker run -p 3000:3000 --env-file ./.env antronaut-portal
    ```
    (Ensure your `.env` file contains production-ready values, especially for `NEXTAUTH_URL` and `DATABASE_URL`.)

## Features (Planned/Future)

This initial setup provides the foundation. Future work would include:

-   **Authentication**: Implementing email/password login using NextAuth.js.
-   **Database Integration**: Setting up an ORM (e.g., Prisma, Drizzle) with a PostgreSQL database to manage users, companies, projects, and files.
-   **API Endpoints**: Creating secure API routes for fetching and managing data.
-   **Customer Dashboard**: A responsive dashboard displaying an overview of projects and recent activity.
-   **Project Management**: Pages for viewing project details, statuses, and associated files.
-   **File Management**: Secure upload, storage, and download of files, ensuring access control.
-   **Authorization**: Implementing row-level security to ensure customers only see their own company's data.
-   **UI/UX**: Developing a clean, mobile-first user interface using Tailwind CSS.
