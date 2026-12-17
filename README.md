# Venuora - Event Ticket Booking

[![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Node.js and Express](https://img.shields.io/badge/API-Node.js%20%2B%20Express-339933?logo=nodedotjs&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Tailwind CSS](https://img.shields.io/badge/Styles-Tailwind%20CSS-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Frontend deployment](https://img.shields.io/badge/Frontend-Deployed%20on%20Vercel-black?logo=vercel)](https://venuora-web.vercel.app/)

Venuora is a full-stack event ticket booking app. Visitors can discover events, view event details, and book tickets. Administrators can manage events and ticket capacity. The interface uses a warm neutral palette with coral accents.

**Live frontend:** [venuora-web.vercel.app](https://venuora-web.vercel.app/)

## Contents

- [Features](#features)
- [Technology](#technology)
- [Architecture](#architecture)
- [Run locally](#run-locally)
- [Environment variables](#environment-variables)
- [Create an administrator](#create-an-administrator)
- [API overview](#api-overview)
- [Tests, lint, and build](#tests-lint-and-build)
- [Project structure](#project-structure)

## Features

### Attendees

- Register, sign in, and view the signed-in profile.
- Show or hide passwords in authentication forms.
- Change a password after confirming the current password.
- Search and filter events by category, price, and date.
- View event details, ticket availability, and pricing.
- Book tickets through the checkout flow and view booking history.
- Cancel eligible bookings.

### Administrators

- Create, update, and delete events.
- Add seats to an event and manage ticket availability.
- Access the event management dashboard.

The API uses role-based authorization. Administrator accounts cannot book tickets as attendees. Checkout currently uses a mock payment flow; connect a payment provider before accepting real payments.

## Technology

- **Frontend:** React 19, Vite, React Router, Tailwind CSS, Lucide
- **Backend:** Node.js, Express, Mongoose
- **Database:** MongoDB
- **Authentication:** JSON Web Tokens and bcrypt password hashing
- **Validation and security:** Zod, Helmet, and CORS
- **Tests:** Vitest, Testing Library, and Supertest

## Architecture

[![Architecture diagram of anuj2556/venuora](https://gitdiagram.com/anuj2556/venuora/diagram.png)](https://gitdiagram.com/anuj2556/venuora?utm_source=readme&utm_medium=picture)

## Run locally

### Requirements

- Node.js and npm
- A MongoDB database (local MongoDB or MongoDB Atlas)

The frontend and backend are separate npm projects. Install dependencies in each directory and run them in separate terminals.

### 1. Configure the backend

```sh
cd backend
npm install
```

Copy `backend/.env.example` to `backend/.env` and set at least `MONGODB_URI` and a long, private `JWT_SECRET`. The example configures the API on port 5000 and the local frontend on port 5173.

### 2. Configure the frontend

```sh
cd frontend
npm install
```

Copy `frontend/.env.example` to `frontend/.env`. Its default API URL points to `http://localhost:5000/api`.

### 3. Start both apps

In the backend terminal:

```sh
npm run dev
```

In a second terminal, from `frontend`:

```sh
npm run dev
```

Open the Vite URL printed in the frontend terminal (normally `http://localhost:5173`). The API health endpoint is `http://localhost:5000/api/health`.

## Environment variables

### Backend (`backend/.env`)

| Variable | Purpose |
| --- | --- |
| `PORT` | API port; defaults to `5000` in the example. |
| `NODE_ENV` | Runtime mode, such as `development` or `production`. |
| `MONGODB_URI` | MongoDB connection string. |
| `JWT_SECRET` | Private signing secret for authentication tokens. |
| `JWT_EXPIRES_IN` | Token lifetime; the example uses `7d`. |
| `CLIENT_URL` | Allowed client origin for CORS. |
| `ADMIN_NAME` | Optional name used by the admin seed command. |
| `ADMIN_EMAIL` | Optional email used by the admin seed command. |
| `ADMIN_PASSWORD` | Optional password used by the admin seed command. |

### Frontend (`frontend/.env`)

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Backend API base URL, including `/api`. |

Do not commit real `.env` files or share production secrets.

## Create an administrator

Set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `backend/.env`, then run:

```sh
cd backend
npm run seed:admin
```

The seed script creates the administrator or promotes the matching account. Use a unique, strong password and sign in with the configured email.

## API overview

Protected routes require a valid bearer token. Event creation and management routes require the administrator role.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | API health check |
| `POST` | `/api/auth/register` | Public | Register an attendee |
| `POST` | `/api/auth/login` | Public | Sign in |
| `GET` | `/api/auth/me` | Signed in | Get the current account |
| `PATCH` | `/api/auth/change-password` | Signed in | Change password using the current password |
| `GET` | `/api/events` | Public | List and filter events |
| `GET` | `/api/events/:id` | Public | Get event details |
| `POST` | `/api/events/:id/book` | Attendee | Book tickets |
| `POST` | `/api/events` | Administrator | Create an event |
| `PUT` | `/api/events/:id` | Administrator | Update an event |
| `DELETE` | `/api/events/:id` | Administrator | Delete an event |
| `POST` | `/api/events/:id/add-seats` | Administrator | Increase event capacity |
| `GET` | `/api/bookings/me` | Signed in | List the current attendee's bookings |
| `POST` | `/api/bookings/:id/cancel` | Booking owner | Cancel a booking |

## Tests, lint, and build

Run commands from the relevant project directory.

### Frontend

```sh
cd frontend
npm test
npm run lint
npm run build
```

### Backend

```sh
cd backend
npm test
npm run lint
```

`npm run test:watch` starts Vitest in watch mode in either project. Backend tests use an in-memory MongoDB server.

## Project structure

```text
Venuora/
├── backend/
│   ├── src/                 # Express API, models, middleware, routes, and utilities
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/                 # React app, pages, components, and tests
│   ├── .env.example
│   ├── vercel.json          # SPA fallback routing for Vercel
│   └── package.json
└── README.md
```

## Deployment

The frontend is deployed at [venuora-web.vercel.app](https://venuora-web.vercel.app/). Configure `VITE_API_URL` in the frontend deployment to point to the deployed backend API. Configure the backend's MongoDB connection, JWT secret, and allowed client origin in its hosting environment.
