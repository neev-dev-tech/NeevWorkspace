# 🚀 Deployment Guide: TrustLock GRC Platform

This guide covers two main ways to deploy the platform:
1.  **Cloud Deployment (Free Tier)**: Recommended for demos and small teams (Vercel + Neon/Supabase).
2.  **Self-Hosted (Docker)**: Recommended for enterprise/production environments requiring full data control.

---

## Option 1: Cloud Deployment (Free for Demos)

Since this is a Next.js application with a PostgreSQL database, we can split the deployment:
*   **Frontend/Backend**: Vercel (Next.js native platform).
*   **Database**: Neon (Serverless Postgres) or Supabase.

### Step 1: Set up the Database (Neon)
1.  Go to [Neon.tech](https://neon.tech) and sign up (Free).
2.  Create a new project (e.g., `trustlock-grc`).
3.  Copy the **Connection String** (Postgres URL). It looks like:
    `postgres://user:password@ep-cool-server.us-east-2.aws.neon.tech/neondb?sslmode=require`

### Step 2: Configure Project for Production
1.  Ensure your `prisma/schema.prisma` datasource provider is `postgresql` (It is already set).
2.  Push your code to a **GitHub Repository**.

### Step 3: Deploy to Vercel
1.  Go to [Vercel.com](https://vercel.com) and sign up with GitHub.
2.  Click **"Add New..."** -> **Project**.
3.  Import your `trustlock-grc` repository.
4.  **Configure Environment Variables**:
    *   Expand the "Environment Variables" section.
    *   Key: `DATABASE_URL`
    *   Value: *(Paste your connection string from Step 1)*
    *   Key: `NEXTAUTH_SECRET`
    *   Value: *(Generate a random string, e.g., using `openssl rand -base64 32`)*
    *   Key: `NEXTAUTH_URL`
    *   Value: *(Leave empty for now, Vercel sets this automatically, or set to your deployment domain)*
5.  Click **Deploy**.

### Step 4: Run Database Migrations
Once Vercel finishes building, your site will load but might error because the database is empty. You need to push the schema.

1.  On your local machine, update your local `.env` with the **Production** `DATABASE_URL` temporarily (or use the flag).
2.  Run the migration command pointing to the cloud DB:
    ```bash
    DATABASE_URL="postgres://..." npx prisma db push
    ```
    *(Alternatively, add a "Build Command" in Vercel settings: `npx prisma generate && npx prisma db push && next build` - though `db push` is risky in prod, checking logic is safer).*
    
    **Recommended**: Connect your local terminal to the remote DB and run:
    ```bash
    export DATABASE_URL="YOUR_NEON_CONNECTION_STRING"
    npx prisma migrate deploy
    npm run db:seed  # Optional: to seed initial users like admin@acme.com
    ```

---

## Option 2: Self-Hosted (Docker)

This method packages the App and Database into containers, perfect for running on a cheap connection or an internal server (AWS EC2, DigitalOcean Droplet).

### Prerequisites
*   Server with **Docker** and **Docker Compose** installed.

### Steps
1.  **Prepare the Server**:
    Clone your repository to the server.
    ```bash
    git clone https://github.com/your-repo/grc-platform.git
    cd grc-platform
    ```

2.  **Configure Environment**:
    Create a `.env` file in the root directory:
    ```env
    DATABASE_URL="postgresql://grc_user:grc_password@postgres:5432/grc_db?schema=public"
    NEXTAUTH_SECRET="your-secure-secret-key"
    NEXTAUTH_URL="http://your-server-ip:3000"
    ```

3.  **Build & Run**:
    Use the existing `docker-compose.yml`.
    ```bash
    docker-compose up -d --build
    ```
    *This will start both the Postgres database container and the Next.js app container.*

4.  **Initialize Database** (First time only):
    Enter the app container to run migrations:
    ```bash
    # Find container ID
    docker ps 
    
    # Execute commands inside container
    docker exec -it <nextjs-app-container-id> npx prisma migrate deploy
    docker exec -it <nextjs-app-container-id> npm run db:seed
    ```

5.  **Access**:
    Open `http://your-server-ip:3000` in your browser.

---

## 🛠 Troubleshooting Production Issues

### 1. "Prisma Client not initialized"
*   **Cause**: The `postinstall` script didn't run `prisma generate`.
*   **Fix**: Ensure your `package.json` has:
    ```json
    "scripts": {
      "postinstall": "prisma generate"
    }
    ```
    This ensures Vercel generates the client after installing dependencies.

### 2. Login Fails in Production
*   **Cause**: `NEXTAUTH_SECRET` is missing or `NEXTAUTH_URL` doesn't match the domain.
*   **Fix**: Check Vercel Environment Variables. `NEXTAUTH_URL` must match `https://your-project.vercel.app`.

### 3. Database Connection Timeout (Serverless)
*   **Cause**: Serverless functions scale up and exhaust DB connections.
*   **Fix**: Use a connection pooler. Neon provides a "Pooled Connection String" (starts with `postgresql://...-pooler...`). Use that for `DATABASE_URL`.
