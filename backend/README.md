# Soultechies Backend

Node.js, Express, MongoDB (Mongoose), and Gmail SMTP (Nodemailer) backend for the Soultechies website.

## Features
- **Unified Project Inquiry API** (`POST /api/inquiries`) supporting both the Desktop (`selectedServices`) and Mobile (`projectType`) contact forms.
- **Validation & Security**: Zod schema validation, Helmet security headers, CORS allowlist, IP rate limiting, and honeypot bot filtering.
- **Email Notifications**: Sends formatted HTML + plain-text alerts to `soulte3hies@gmail.com` (with `Reply-To` set to the client's email) and optional client auto-reply confirmations.
- **Admin Inquiry Management**: JWT-authenticated endpoints (`GET /api/inquiries`, `PATCH /api/inquiries/:id`, `DELETE /api/inquiries/:id`) to track inquiry statuses (`new`, `in_review`, `replied`, `archived`) and notes.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure `backend/.env`:
   - `MONGO_URI` and `MONGO_DB_NAME` (defaults to `soultechies`)
   - `GMAIL_APP_PASSWORD`: Generate a 16-character App Password in your Google Account (`Security -> 2-Step Verification -> App passwords`) for `soulte3hies@gmail.com`.
   - `ADMIN_PASSWORD` and `JWT_SECRET`: Change the default values before deploying.

3. Run in development:
   ```bash
   npm run dev
   ```

4. Run tests:
   ```bash
   npm test
   ```

## Endpoints

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Health, database & email config status |
| `POST` | `/api/inquiries` | Public | Submit project brief (Desktop & Mobile) |
| `POST` | `/api/auth/login` | Public | Admin login returning JWT |
| `GET` | `/api/auth/me` | Admin JWT | Verify admin token |
| `GET` | `/api/inquiries` | Admin JWT | List inquiries (`status`, `source`, `search`, `page`, `limit`) |
| `GET` | `/api/inquiries/:id` | Admin JWT | Get single inquiry |
| `PATCH` | `/api/inquiries/:id` | Admin JWT | Update `status` / `notes` |
| `DELETE` | `/api/inquiries/:id` | Admin JWT | Delete inquiry |

## Deploying to Vercel

1. Create a Vercel project with **Root Directory** set to `backend` (this uses `vercel.json` + `api/index.js`).
2. Add these **Environment Variables** in Vercel Project Settings:
   - `NODE_ENV=production`
   - `MONGO_URI` & `MONGO_DB_NAME=soultechies`
   - `EMAIL_USER=soulte3hies@gmail.com`
   - `EMAIL_TO=soulte3hies@gmail.com`
   - `GMAIL_APP_PASSWORD`
   - `SEND_CLIENT_AUTOREPLY=true`
   - `CLIENT_URL` (comma-separated production frontend URLs, e.g. `https://soultechies.vercel.app`)
   - `ADMIN_EMAIL`, a strong `ADMIN_PASSWORD`, and a strong `JWT_SECRET`
3. In MongoDB Atlas **Network Access**, ensure `0.0.0.0/0` is allowed so Vercel serverless functions can connect.
4. In the `client` Vercel project, set `VITE_API_URL` to your deployed backend URL (e.g. `https://soultechies-api.vercel.app`).
