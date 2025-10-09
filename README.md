# Revive Motion

## Project Structure
- `backend/`: Node.js Express server, Supabase integration
- `frontend/`: Next.js SPA, React, MUI, TensorFlow, Tailwind

## Environment Variables
Create `.env` files in both `backend/` and `frontend/` folders:

### backend/.env
```
SUPABASE_URL=your_supabase_url_here
SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

### frontend/.env
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

## Running the Project

### 1. Install dependencies
```sh
cd backend
npm install
cd ../frontend
npm install
```

### 2. Start backend
```sh
cd backend
npm run dev
```
Backend runs on [http://localhost:3000](http://localhost:3000)

### 3. Start frontend
```sh
cd frontend
npm run dev
```
Frontend runs on [http://localhost:3000](http://localhost:3000) by default (Next.js). API requests are proxied to backend.

## Integration Notes
- Frontend `/api/*` requests are proxied to backend (`http://localhost:3000/api/*`).
- Ensure both servers are running for full functionality.
- Supabase credentials must be valid and match your Supabase project.

## Troubleshooting
- If you see API errors, check that both servers are running and environment variables are set.
- For port conflicts, change either backend or frontend port and update `next.config.mjs` accordingly.

---

For further help, see individual `README.md` files in `backend/` and `frontend/` if present.