# Venuora Test Report

**Run date:** 2026-12-13  
**Result:** All automated tests passed

## Summary

| Area | Command | Test files | Tests | Result |
| --- | --- | ---: | ---: | --- |
| Frontend | `cd frontend && npm test` | 9 | 17 | Passed |
| Backend API | `cd backend && npm test` | 5 | 39 | Passed |
| **Total** |  | **14** | **56** | **Passed** |

On Windows PowerShell, `npm.cmd test` was used because this machine's execution policy blocks the `npm.ps1` shim. The command runs the same npm test script.

## Frontend coverage

Vitest and Testing Library exercised the React UI in a DOM test environment:

- App and navigation rendering, including logged-out navigation.
- Login validation, successful submission, and API error handling.
- Event listing, searching, filtering, event details, booking, and checkout validation.
- Booking history and cancellation interactions.
- Admin event listing, seat additions, deletion, and event creation.
- Custom select, date, and time controls.

**Result:** 9 test files passed; 17 tests passed; 0 failed.

## Backend coverage

Vitest, Supertest, and an in-memory MongoDB exercised the API:

- Health endpoint.
- Registration and login, password hashing, JWT protection, and admin authorization.
- Event listing, search and filters, event details, event CRUD, and seat additions.
- Booking authentication and permissions, quantity and availability validation, price snapshots, and concurrent booking protection against overselling.
- Booking history and cancellation ownership, eligibility, duplicate cancellation, and seat restoration.

**Result:** 5 test files passed; 39 tests passed; 0 failed.

## How to rerun

From the repository root, run each suite in its own project directory:

```sh
cd frontend
npm test
```

```sh
cd backend
npm test
```

For PowerShell installations that block `npm.ps1`, use `npm.cmd test` instead.

## Scope and limitations

This report covers the automated frontend component/page tests and backend API tests in the repository. It does not certify a manual browser run, production deployment, live payment processing, or end-to-end tests against the deployed frontend. The checkout tests exercise the application's mock payment flow.
