# Personal Portfolio

A full-stack, database-driven personal portfolio with a public website and a private admin dashboard. Portfolio content is managed through the dashboard instead of being hardcoded into the frontend.

## Live application

- **Public portfolio:** https://portfolio-1-hwoe.onrender.com/
- **Admin dashboard:** https://portfolio-1-hwoe.onrender.com/admin
- **Backend API:** https://portfolio-4ppf.onrender.com
- **Backend health check:** https://portfolio-4ppf.onrender.com/api/health

> The admin dashboard is intended for the portfolio owner. There is no public admin registration.

## Features

### Public portfolio

- Home and profile information
- About section
- Technical skills and learning status
- Projects with technology details and relevant links
- Certifications
- Experience
- Education
- Contact information
- Resume access

### Admin dashboard

- Secure admin sign-in
- Manage profile information
- Create, update, and delete skills
- Create, update, and delete projects
- Manage certifications, experience, and education
- Manage resume information
- Upload media through Cloudinary when configured, or use supported direct HTTPS URLs

Education records use a single **Year** field with a year range such as `2024-2028`.

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, React Router, Tailwind CSS, Framer Motion, Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JSON Web Tokens, bcryptjs |
| Media | Cloudinary (optional) |
| Hosting | Render |

## Project structure

```text
portfolio/
├── client/
│   ├── public/
│   ├── src/
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
└── README.md
```

## Run locally

### Requirements

- Node.js 18 or later
- npm
- A MongoDB Atlas database, or another MongoDB connection string

### 1. Install dependencies

From the project root, run:

```powershell
cd server
npm install
cd ..\client
npm install
cd ..
```

### 2. Create environment files

Run these commands from the project root. Do this only if the `.env` files do not already exist, so you do not overwrite existing configuration.

```powershell
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
```

### 3. Configure the backend

Open `server/.env` and set the required values:

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
ADMIN_NAME=Your Name
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD=your_strong_password
```

Generate a strong JWT secret in PowerShell:

```powershell
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Paste the generated value as `JWT_SECRET`. Use a strong, unique admin password. Cloudinary variables are optional if you use direct HTTPS media URLs:

```env
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Do not put backend secrets in `client/.env` or in frontend hosting environment variables. Never commit `.env` files to Git.

### 4. Configure the frontend for local development

The client environment file can use the Vite development proxy:

```env
VITE_API_BASE_URL=/api
VITE_SITE_TITLE=Developer Portfolio
```

### 5. Create the admin account

After configuring `server/.env`, create the single admin account:

```powershell
cd server
npm run seed:admin
```

Run the seed command only when the admin account needs to be created. Do not repeatedly run it as part of normal startup.

### 6. Start the backend

Open a PowerShell terminal:

```powershell
cd "C:\path\to\portfolio\server"
npm run dev
```

The backend runs at `http://localhost:5000` by default.

### 7. Start the frontend

Open a second PowerShell terminal:

```powershell
cd "C:\path\to\portfolio\client"
npm run dev
```

The Vite development server normally runs at `http://localhost:5173`.

### 8. Open the application

- Public portfolio: http://localhost:5173
- Admin dashboard: http://localhost:5173/admin
- Backend health check: http://localhost:5000/api/health

Sign in to the admin dashboard using the `ADMIN_EMAIL` and `ADMIN_PASSWORD` configured for the seeded admin account.

## Production deployment on Render

The current deployment uses two Render services: a Static Site for the React frontend and a Web Service for the Express backend.

### Frontend — Render Static Site

| Setting | Value |
|---|---|
| Root Directory | `client` |
| Build Command | `npm install && npm run build` |
| Publish Directory | `dist` |

Set these frontend environment variables in the Render Static Site settings:

```env
VITE_API_BASE_URL=https://portfolio-4ppf.onrender.com/api
VITE_SITE_TITLE=Developer Portfolio
```

Vite environment variables are embedded during the build. Redeploy the Static Site after changing them.

For React Router paths such as `/admin` to work when opened directly, add this Render **Rewrite** rule under **Redirects/Rewrites**:

| Source | Destination | Action |
|---|---|---|
| `/*` | `/index.html` | Rewrite |

### Backend — Render Web Service

The existing backend Web Service is:

`https://portfolio-4ppf.onrender.com`

Configure the backend environment variables in the Web Service settings. At minimum, the service needs the MongoDB connection string and JWT secret. Configure the admin credentials as required by the seed process, and add Cloudinary credentials only when using Cloudinary uploads.

Set the allowed frontend origin to the exact deployed Static Site origin:

```env
CLIENT_ORIGIN=https://portfolio-1-hwoe.onrender.com
```

If you later add another frontend domain, include both origins as a comma-separated list, without a trailing slash. Redeploy the backend after changing its environment variables.

Render provides the `PORT` environment variable to the backend service. The application uses it automatically and falls back to port `5000` locally.

## Useful commands

Run these commands from the relevant folder:

| Purpose | Command | Folder |
|---|---|---|
| Start backend in development | `npm run dev` | `server/` |
| Start backend in production | `npm start` | `server/` |
| Create admin account | `npm run seed:admin` | `server/` |
| Run security checks | `npm run verify:security` | `server/` |
| Start frontend development server | `npm run dev` | `client/` |
| Build frontend for production | `npm run build` | `client/` |
| Preview frontend production build | `npm run preview` | `client/` |

## Troubleshooting

### Portfolio says it cannot reach the server

1. Open the backend health endpoint: https://portfolio-4ppf.onrender.com/api/health
2. Confirm the response contains `"success": true` and `"status": "ok"`.
3. Confirm the frontend Static Site has `VITE_API_BASE_URL` set to `https://portfolio-4ppf.onrender.com/api`.
4. Confirm the backend Web Service has `CLIENT_ORIGIN` set to `https://portfolio-1-hwoe.onrender.com`.
5. Redeploy the frontend after changing frontend environment variables, and redeploy the backend after changing backend environment variables.

### `/admin` returns Not Found

Check that the Render Static Site has the rewrite rule `/*` → `/index.html` with action **Rewrite**. This allows React Router to handle direct navigation to `/admin`.

### MongoDB connection fails

Check the `MONGODB_URI` value in the backend service environment. Confirm that the database user and password are correct and that the MongoDB Atlas network access settings allow connections from the deployed service.

### Admin sign-in fails

Confirm that the admin account was created using `npm run seed:admin` against the intended MongoDB database. Verify the email and password, and check the backend logs for authentication errors. Do not expose credentials in screenshots, logs, or public repositories.

## Security notes

- Keep `server/.env` private and out of version control.
- Never expose `JWT_SECRET`, MongoDB credentials, or Cloudinary API secrets in frontend code or `VITE_` variables.
- Keep admin registration disabled; create the administrator through the backend seed script.
- Use HTTPS URLs for deployed frontend, backend, and media resources.
- Do not share admin credentials or commit them to GitHub.
