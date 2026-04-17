# Contact Form Workspace

This project is split into two clear parts:

- `frontend/`: Next.js app for the landing page, form UI, and submissions page
- `backend/`: Express API for receiving and storing form submissions

## Where submissions are stored

Successful form posts are written to:

- `backend/data/submissions.json`

You can also view them in two ways:

- Frontend page: `http://localhost:3000/submissions`
- Backend API: `http://localhost:3001/api/submissions`

## Local development

Run each app in its own terminal from the workspace root:

```powershell
npm run dev:backend
```

```powershell
npm run dev:frontend
```

Or run them from inside each folder:

```powershell
cd backend
npm run dev
```

```powershell
cd frontend
npm run dev
```

## Useful URLs

- Frontend home: `http://localhost:3000`
- Frontend submissions page: `http://localhost:3000/submissions`
- Backend health: `http://localhost:3001/api/health`
- Backend submissions API: `http://localhost:3001/api/submissions`

## Replace later

- Frontend reCAPTCHA key:
  `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`
- Backend reCAPTCHA enforcement key:
  `RECAPTCHA_SITE_KEY`
- Frontend-to-backend proxy target:
  `BACKEND_INTERNAL_URL`
