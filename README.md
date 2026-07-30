# Smart Inventory Management System (SIMS) — Frontend

A React-based admin dashboard and frontend client for the SIMS Spring Boot API. Provides a complete UI for inventory, purchasing, sales, user management, and reporting workflows, with role-based access control matching the backend's `ADMIN` / `MANAGER` / `STAFF` roles.

![React](https://img.shields.io/badge/React-18-61DAFB)
![Vite](https://img.shields.io/badge/Vite-Build%20Tool-646CFF)
![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-Styling-38B2AC)
![License](https://img.shields.io/badge/license-MIT-lightgrey)

---

## ✨ Features

- **Authentication** — JWT login with automatic silent token refresh and route protection
- **Role-Aware UI** — navigation and actions adapt to the logged-in user's role
- **Dashboard** — live KPI cards, low-stock alerts, monthly sales/purchase charts
- **Category & Supplier Management** — full CRUD with modals and confirmation dialogs
- **Product Catalog** — searchable, filterable, paginated product table with image upload and low-stock highlighting
- **Purchase Orders** — multi-item order builder with live total calculation, status tracking, and receive workflow
- **Sales / Point of Sale** — multi-item sale builder with server-priced line items, invoice view, and cancellation
- **Inventory Adjustments** — manual stock correction form with full transaction history view
- **Reports** — inventory valuation and supplier performance reports, with one-click Excel export
- **User Management** (Admin) — user CRUD, enable/disable, role reassignment
- **Audit Log Viewer** (Admin) — paginated system activity log
- **Notifications** — in-app notification panel with unread badge and mark-as-read
- **Profile** — self-service profile editing and password change

## 🛠 Tech Stack

| Purpose     | Technology                                         |
| ----------- | -------------------------------------------------- |
| UI Library  | React 18                                           |
| Build Tool  | Vite                                               |
| Routing     | React Router v6                                    |
| HTTP Client | Axios (with interceptors for auth + token refresh) |
| Styling     | Tailwind CSS                                       |
| State       | React Context API                                  |
| Charts      | Recharts                                           |
| Icons       | lucide-react                                       |

## 🏗 Project Structure

```
src/
├── api/            # Axios instance + one API module per resource
├── context/         # AuthContext — user session, tokens, login/logout/refresh
├── components/      # Shared UI: Table, Modal, Sidebar, Navbar, ConfirmDialog, Toast
├── pages/            # One folder per route/screen
├── hooks/            # useAuth, usePagination, useDebounce
├── utils/            # Formatters, constants, enum mappings
└── App.jsx / main.jsx
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- The SIMS backend running locally at `http://localhost:8080` ([backend repo](https://github.com/dhanesh-lakshan/Smart_Inventory_Management_System_BackEnd))

### 1. Clone the repository

```bash
git clone https://github.com/dhanesh-lakshan/<your-frontend-repo>.git
cd <your-frontend-repo>
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure the API base URL

Create a `.env` file in the project root:

```env
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

### 4. Run the development server

```bash
npm run dev
```

The app will start at `http://localhost:5173`.

> ⚠️ Make sure the backend has CORS configured to allow requests from `http://localhost:5173`, and that the backend is running before you log in.

### 5. Build for production

```bash
npm run build
```

## 🔑 Default Test Accounts

Set these up via the backend (or seed SQL) to test each role:

| Role    | Example Email    |
| ------- | ---------------- |
| Admin   | admin@sims.com   |
| Manager | manager@sims.com |
| Staff   | staff@sims.com   |

## 🔐 Authentication Flow

1. User logs in via `/login` → receives `accessToken` + `refreshToken`
2. Tokens are stored (memory + `localStorage`) and attached to every request via an Axios interceptor
3. On a `401`/`403` response, the app silently attempts a token refresh and retries the original request
4. If refresh also fails, the user is redirected to `/login`

## 🗺 Roadmap / Not Yet Implemented

- Automated component/integration tests
- Dark mode
- Offline support / PWA capabilities
- Docker containerization for production builds

## 🤝 Related Projects

- [SIMS Backend (Spring Boot API)](https://github.com/dhanesh-lakshan/Smart_Inventory_Management_System_BackEnd)

## 📄 License

This project is available under the MIT License.
