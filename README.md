# Antronaut Customer Portal

This is a private customer portal built with Next.js 14. It allows customers to log in via email, manage their projects, and upload/download files. Each customer will only see data associated with their company.

## Features

*   Email-based authentication
*   Securely view and manage company-specific projects
*   File upload and download capabilities
*   Clean and responsive dashboard optimized for mobile

## Getting Started

### Prerequisites

*   Node.js (v18 or later recommended)
*   npm or yarn
*   Docker (for local development and production deployment)

### Setup

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd antronaut-customer-portal
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    # or
    yarn install
    ```

3.  **Environment Variables:**
    Create a `.env` file in the root of your project by copying `env.example` and filling in your credentials:
    ```bash
    cp env.example .env
    ```
    Edit the `.env` file with your actual API keys and connection strings for your database, email service, and cloud storage.

4.  **Run in Development Mode:**
    ```bash
    npm run dev
    # or
    yarn dev
    ```
    The application will be available at `http://localhost:3000`.

### Docker Development

To run the application using Docker Compose:

```bash
docker-compose up --build
```

The application will be available at `http://localhost:3000`.

### Deployment

This project includes configurations for Vercel and Railway.

*   **Vercel:** Push your code to a Git repository connected to Vercel. The `vercel.json` file will configure the build and routing.
*   **Railway:** Connect your Git repository to Railway. The `railway.json` file will define the deployment settings.

For a production deployment using Docker, you can build and run the `Dockerfile`.

## Development Notes

*   **Authentication:** Implement a robust authentication flow using email/password or magic links. Consider libraries like NextAuth.js.
*   **Data Isolation:** Ensure that all data retrieval and manipulation logic strictly enforces company-based data access controls.
*   **Database:** A PostgreSQL or similar relational database is recommended for structured project and file metadata. Use an ORM like Prisma or TypeORM for easier database interaction.
*   **File Storage:** Integrate with a cloud storage provider (e.g., AWS S3, Google Cloud Storage) for secure and scalable file storage.
*   **Dashboard UI:** Utilize a component library (e.g., Tailwind CSS with Shadcn UI, Material UI) for building a clean, responsive dashboard. Ensure good UX on mobile devices.
*   **Error Handling & Logging:** Implement comprehensive error handling and logging for debugging and monitoring.
