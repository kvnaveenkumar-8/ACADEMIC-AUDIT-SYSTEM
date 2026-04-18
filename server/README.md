# AAMS Server

Express API for the Academic Audit Management System.

## Scripts

```bash
npm start
npm run dev
npm run seed
npm run check
```

## Environment

Create a local `.env` from `.env.example`:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>/<database>?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRE=7d
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

For Render, set `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRE`, and `CLIENT_URL`.

If more than one frontend origin must call the API, set `CLIENT_URLS` to a comma-separated list.

## Render

The repository root includes `render.yaml`. It deploys this directory as a Node web service using:

- Root directory: `server`
- Build command: `npm ci`
- Start command: `npm start`
- Health check path: `/api/health`

## Health Check

```text
GET /api/health
```

## Seed Users

The seed script creates these demo accounts:

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@aams.com | 123456 |
| Faculty | faculty1@aams.com | 123456 |
| Faculty | faculty2@aams.com | 123456 |
| Reviewer | reviewer@aams.com | 123456 |
