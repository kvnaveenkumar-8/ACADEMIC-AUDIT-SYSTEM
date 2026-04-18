# AAMS Client

Vite React frontend for the Academic Audit Management System.

## Scripts

```bash
npm run dev
npm run build
npm run preview
```

## Environment

Create a local `.env` from `.env.example`:

```env
VITE_API_URL=http://localhost:5000/api
```

For Vercel, set `VITE_API_URL` to your Render API URL, for example:

```env
VITE_API_URL=https://your-render-service.onrender.com/api
```

## Vercel

Use `client` as the project root directory. The included `vercel.json` sets:

- Build command: `npm run build`
- Install command: `npm ci`
- Output directory: `dist`
- SPA rewrites to `index.html`
