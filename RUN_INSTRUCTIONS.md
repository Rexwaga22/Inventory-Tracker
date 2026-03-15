# Running the Inventory Tracker Application

You can run the application using **Docker Compose** (recommended) or by setting up the **Backend** and **Frontend** manually.

---

## Method 1: Docker Compose (Recommended)

This is the easiest way to start the entire stack, including the database and cache.

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running.

### Steps
1. **Prepare Environment Variables:**
   Open a terminal in the project root and run:
   ```powershell
   cp .env.example .env
   ```
2. **Start the Stack:**
   ```powershell
   docker compose up -d
   ```
3. **Access the App:**
   - **Frontend:** [http://localhost:3000](http://localhost:3000)
   - **Backend API:** [http://localhost:3001/api/v1](http://localhost:3001/api/v1)

---

## Method 2: Manual Setup (Local Development)

Use this if you want to run the services without Docker. You will need a local **PostgreSQL** instance.

### Prerequisites
- [Node.js 20+](https://nodejs.org/)
- [PostgreSQL](https://www.postgresql.org/) running locally.

### 1. Setup Backend
1. Go to the backend directory:
   ```powershell
   cd backend
   ```
2. Install dependencies:
   ```powershell
   npm install
   ```
3. Configure `.env`:
   - Copy `.env.example` to `.env`.
   - Update `DATABASE_URL` with your local Postgres credentials.
4. Run migrations (to set up tables):
   - You can find the schema in `backend/src/db/migrations/001_initial_schema.sql`. Apply this to your database.
5. Start the server:
   ```powershell
   npm run dev
   ```

### 2. Setup Frontend
1. Open a new terminal and go to the frontend directory:
   ```powershell
   cd frontend
   ```
2. Install dependencies:
   ```powershell
   npm install
   ```
3. Start the development server:
   ```powershell
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Troubleshooting
- **Port Conflict:** If ports 3000 or 3001 are in use, update the `PORT` or mappings in `.env` and `docker-compose.yml`.
- **Database Connection:** Ensure your `DATABASE_URL` is correct if running manually.
- **Logs:** Run `docker compose logs -f` to see real-time output from all services.
