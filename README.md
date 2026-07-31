# Antronaut Customer Portal

This is a private customer portal built with Next.js 14.

## Features

*   Secure email login
*   Customer-specific data segregation
*   Clean and responsive dashboard with Projects and Files sections

## Setup and Local Development

1.  **Prerequisites:**
    *   Node.js (v18 or later recommended)
    *   npm or yarn

2.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd <repository-directory>
    ```

3.  **Install dependencies:**
    ```bash
    npm install
    # or
    yarn install
    ```

4.  **Create environment file:**
    Copy the `env.example` file to `.env.local` and fill in the required values.
    ```bash
    cp env.example .env.local
    ```
    Edit `.env.local` with your actual environment variables.

5.  **Run the development server:**
    ```bash
    npm run dev
    # or
    yarn dev
    ```
    The application will be available at `http://localhost:3000`.

## Building for Production

To build the production version of the application:

```bash
npm run build
# or
yarn build
```

## Docker

### Build the Docker image:

```bash
docker build -t antronaut-portal .
```

### Run the Docker container:

```bash
docker run -p 3000:3000 antronaut-portal
```

### Using Docker Compose:

```bash
docker-compose up --build
```

## Deployment

This project includes configurations for popular deployment platforms:

*   **Vercel:** Use `vercel.json` for seamless deployment. Run `vercel` in your terminal.
*   **Railway:** Use `railway.json`. Deploy via the Railway CLI or the web dashboard.

## Project Structure

*   `src/app/`: Contains the Next.js App Router pages and layouts.
    *   `layout.tsx`: The root layout for the application.
    *   `page.tsx`: The main dashboard page.
*   `public/`: Static assets.
*   `Dockerfile`: For building a production Docker image.
*   `docker-compose.yml`: For local Docker development.
*   `vercel.json`: Vercel deployment configuration.
*   `railway.json`: Railway deployment configuration.
*   `env.example`: Example environment variables.
