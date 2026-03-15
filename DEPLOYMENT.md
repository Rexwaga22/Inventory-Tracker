# Deployment Guide — Inventory Tracker

This document provides instructions for deploying the Inventory Tracker application using Docker and GitHub Actions.

## Prerequisites
- [Docker](https://docs.docker.com/get-docker/) and [Docker Compose](https://docs.docker.com/compose/install/)
- GitHub account (for CI/CD)
- AWS account (if using the provided ECS template)

## Local Development with Docker

To spin up the entire stack locally:

1. **Clone the repository**
2. **Setup environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your local configuration
   ```
3. **Run with Docker Compose**
   ```bash
   docker compose up -d
   ```
   - Frontend: [http://localhost:3000](http://localhost:3000)
   - Backend: [http://localhost:3001/api/v1](http://localhost:3001/api/v1)
   - PostgreSQL: `localhost:5432`
   - Redis: `localhost:6379`

## Infrastructure Overview

### Containerization
- **Backend:** Node.js 20 Alpine, multi-stage build, non-root user.
- **Frontend:** Next.js 16 (standalone output), multi-stage build, optimized for production.
- **Database:** PostgreSQL 16.
- **Cache:** Redis 7.

### CI/CD Pipeline (GitHub Actions)
- **CI Workflow (`ci.yml`):**
  - Runs on every push/PR to `main` and `develop`.
  - Performs linting, building, and unit tests.
  - Smoke tests the Docker build process.
- **CD Workflow (`deploy.yml`):**
  - Runs on push to `main`.
  - Builds and pushes Docker images to **GitHub Container Registry (GHCR)**.
  - Placeholder for deployment to AWS ECS.

## Monitoring and Health Checks

The system includes automatic health checks for all services:
- **Docker Compose:** Checks `pg_isready` for Postgres and `redis-cli ping` for Redis before starting the app.
- **Frontend/Backend:** Docker health checks monitor the availability of the HTTP endpoints.
- **Logs:** Use `docker compose logs -f` for local monitoring.

## Environment Variables Reference

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `production` |
| `DATABASE_URL` | PostgreSQL connection string | - |
| `REDIS_URL` | Redis connection string | - |
| `JWT_SECRET` | Secret key for JWT signing | - |
| `NEXT_PUBLIC_API_URL` | Frontend link to API | `http://localhost:3001/api/v1` |
