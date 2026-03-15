# Inventory Tracker - System Architecture

## 1. Executive Summary

This document outlines the technical architecture for the Inventory Tracker Application. Designed to handle up to 100,000 inventory items and 1,000 concurrent users with sub-second API responses, this architecture sets the foundation for a robust, scalable, and secure system.

## 2. Application Architecture

The application adopts a decoupled client-server architecture:

- **Frontend (Client):** Single Page Application (SPA) built with Next.js (React) and TypeScript. It utilizes Tailwind CSS for styling.
- **Backend (API):** RESTful API built with Node.js and Express.js, structured around a controller-service-model pattern to ensure separation of concerns.
- **Database:** PostgreSQL for robust relational data storage and atomicity (ACID compliance) required for inventory transactions.
- **Caching (Optional but recommended):** Redis for caching frequently accessed data (e.g., active inventory items) and sessions to ensure sub-second response times under high concurrency.
- **Infrastructure:** Docker containerization for both frontend and backend to ensure consistent environments. Deployed on cloud platforms (e.g., AWS ECS or Vercel for frontend + AWS RDS/EC2 for backend).

```mermaid
graph TD
    Client[Next.js Frontend] -->|HTTPS REST| LoadBalancer[Load Balancer]
    LoadBalancer --> API[Node.js + Express API API]
    API -->|Read/Write Session/Cache| Cache[(Redis Cache)]
    API -->|Read/Write Data| DB[(PostgreSQL Database)]
```

## 3. Service Structure

The backend follows a layered architecture to separate routing, business logic, and database access:

- **Routes (`/routes`):** Defines API endpoints, HTTP methods, and attaches corresponding controllers. Also handles middleware (Auth, Rate Limiting).
- **Controllers (`/controllers`):** Validates incoming requests, extracts payload, and delegates to the appropriate Service. Sends HTTP responses.
- **Services (`/services`):** Contains the core business logic (e.g., calculating low stock, ensuring stock quantities don't go negative, creating transaction logs).
- **Models / Repositories (`/models`):** Manages data access to PostgreSQL. Uses an ORM/Query Builder (e.g., Prisma or TypeORM) or raw queries for performance.

## 4. API Architecture

The system uses a RESTful API approach with JSON payloads. To maintain sub-second response times, response payloads are optimized, pagination is enforced on list endpoints, and proper indexing is applied on the DB layer.

### Key Endpoints:

- `POST /api/v1/inventory` - Add a new inventory item
- `GET /api/v1/inventory` - Retrieve inventory list (supports pagination, search, and filtering)
- `GET /api/v1/inventory/:id` - Retrieve specific inventory item
- `PUT /api/v1/inventory/:id/stock` - Update stock level for an item
- `GET /api/v1/inventory/low-stock` - Retrieve items below restock threshold
- `GET /api/v1/inventory/:id/transactions` - Retrieve transaction history for an item

## 5. Security Model

- **Authentication:** JSON Web Tokens (JWT) for stateless authentication.
- **Authorization:** Role-Based Access Control (RBAC) (e.g., Admin vs. Viewer roles).
- **Data Validation:** Strict payload validation using tools like Zod or Joi to prevent injection and invalid states.
- **Rate Limiting:** Protect APIs against abuse (e.g., 100 requests per minute per user).
- **Data Privacy:** Use HTTPS/TLS for data in transit; password hashing (bcrypt) and encryption for data at rest.

## 6. Data Flow

### Example: Update Stock Level Flow
1. **Client** sends `PUT /api/v1/inventory/123/stock` with payload `{ "quantityChange": -5, "reason": "Sale" }`.
2. **Route Middleware** intercepts, validates JWT, and applies rate limits.
3. **Controller** validates payload structure.
4. **Service** executes a database transaction:
   - Fetches current item `123`.
   - Validates that applying `-5` won't result in negative stock.
   - Updates `InventoryItem` stock quantity.
   - Creates a new `StockTransaction` record linking to item `123`.
5. **Database** commits the transaction.
6. **Service** checks if new stock is below the threshold and triggers an async low-stock alert if necessary.
7. **Controller** returns `200 OK` with updated item data.
8. **Client** updates the UI dashboard.

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant Service
    participant Database

    Client->>API: PUT /inventory/:id/stock
    API->>API: Validate Auth & Payload
    API->>Service: handleStockUpdate(id, change)
    Service->>Database: BEGIN Transaction
    Database-->>Service: Current Stock
    Service->>Service: Validate non-negative
    Service->>Database: Update InventoryItem
    Service->>Database: Insert StockTransaction
    Database-->>Service: COMMIT
    Service-->>API: Success Response
    API-->>Client: 200 OK
```

## 7. Folder Structure (Monorepo setup)

```text
/inventory-tracker
├── /kubernetes (or /docker)     # Infrastructure configs
│   ├── docker-compose.yml
│   └── Dockerfile.backend
├── /frontend                    # Next.js Application
│   ├── /components              # Reusable UI components
│   ├── /pages                   # Next.js pages/routes
│   ├── /hooks                   # Custom React hooks
│   ├── /services                # API client functions
│   ├── /types                   # TypeScript interfaces
│   └── /utils                   # Helper functions
└── /backend                     # Node.js + Express API
    ├── /src
    │   ├── /config              # Env vars, DB config
    │   ├── /controllers         # Request handlers
    │   ├── /middleware          # Auth, Error handlers
    │   ├── /models              # DB schemas/mappers
    │   ├── /routes              # API routing logic
    │   ├── /services            # Business logic
    │   └── /utils               # Shared helpers (logger, etc.)
    ├── package.json
    └── tsconfig.json
```

## 8. Dependencies and Implementation Notes

- **Provides:** Architecture documentation for Database Engineer, Backend Developer, Frontend Developer, and DevOps Engineer.
- **Scalability Note:** To handle 100,000 items, PostgreSQL indexes must be created on `SKU` (unique), `name`, and `stockLevel` explicitly.
- **Concurrency:** Ensure to use database row-level locking or optimistic concurrency control during stock updates to prevent race conditions from 1,000 concurrent users.
