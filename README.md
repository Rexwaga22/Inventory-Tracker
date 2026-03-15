# 📦 Inventory Tracker

A modern, high-performance inventory management system built with **Next.js**, **Node.js**, and **PostgreSQL**. Designed for retail stores and warehouses to track stock levels, manage products, and monitor transaction history in real-time.

---

## ✨ Key Features

-   **📊 Dynamic Dashboard**: Get a real-time overview of your entire inventory with status indicators (Healthy, Low Stock, Out of Stock).
-   **➕ Item Management**: Easily add new products with SKU validation, category tagging, and pricing.
-   **🔄 Instant Stock Updates**: Increase or decrease stock levels with mandatory reasoning for full auditability.
-   **📜 Transaction History**: Every stock change is logged automatically with a timestamp and reason.
-   **🔍 Advanced Search & Filter**: Quickly find items by Name, SKU, or Category, and filter by stock status.
-   **⚠️ Low Stock Alerts**: Visual indicators instantly flag items that fall below their reorder threshold.

---

## 🛠️ Tech Stack

-   **Frontend**: Next.js 14, React, Vanilla CSS (Premium Design)
-   **Backend**: Node.js, Express
-   **Database**: PostgreSQL
-   **Cache**: Redis (Optional)
-   **Infrastructure**: Docker, Docker Compose

---

## 🚀 Getting Started

### Prerequisites
-   [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Recommended)
-   Or Node.js 20+ and PostgreSQL 15+

### Quick Start (Docker)
1.  **Clone the repository** and navigate to the project root.
2.  **Initialize environment variables**:
    ```powershell
    cp .env.example .env
    ```
3.  **Launch the application**:
    ```powershell
    docker compose up -d
    ```
4.  **Access the App**:
    -   Frontend: [http://localhost:3000](http://localhost:3000)
    -   Backend API: [http://localhost:3001/api/v1](http://localhost:3001/api/v1)

---

## 📖 Usage Guide

### 1. Navigating the Dashboard
The dashboard is your central hub. Items are color-coded based on their stock levels:
-   🟢 **Healthy**: Stock is safely above the reorder threshold.
-   🟡 **Low Stock**: Stock has hit the threshold—time to reorder!
-   🔴 **Out of Stock**: Item is unavailable.

### 2. Adding a New Item
Click the **"Add New Item"** button. You'll need to provide:
-   **SKU**: A unique identifier for the product.
-   **Reorder Threshold**: The level at which you want to be alerted.
-   **Initial Stock**: How many you have on hand right now.

### 3. Updating Stock
To change stock levels:
1.  Click **"Update Stock"** on any item row.
2.  Select **Add** (Restock) or **Remove** (Sale/Damage).
3.  Enter the quantity and a **Reason**. This ensures your records are always accurate.

### 4. Searching & Filtering
Use the search bar at the top to find items by name or SKU instantly. Use the category dropdown to narrow down your view.

---

## 🏗️ Architecture
This project follows a **Monorepo** structure:
-   `backend/`: Express server with PostgreSQL integration.
-   `frontend/`: Next.js application with a focus on UX/UI excellence.
-   `docker/`: Configuration for containerized deployment.

---

## 📄 License
This project is licensed under the MIT License.
