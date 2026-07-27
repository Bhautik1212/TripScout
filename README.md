# TripScout Cheat Sheet

## Project Summary
TripScout is a Next.js + TypeScript web application that provides live weather insights for a searched city and stores recent searches in MongoDB. It uses Next.js App Router server functions to protect API keys and database secrets.

## Key Files
- `app/page.tsx` — frontend search UI, weather display, and recent search history.
- `app/api/destination/route.ts` — backend route that proxies weather API calls securely.
- `app/api/history/route.ts` — backend route that returns the top 5 most recent unique cities.
- `lib/mongodb.ts` — shared MongoDB connection helper with caching.
- `models/SearchHistory.ts` — Mongoose schema and model for search history.
- `.env.local.example` — example environment file with required keys.
- `README.md` — startup instructions, required env variables, and usage notes.

## Architecture
- **Frontend**: Next.js App Router with a client-side React component.
- **Backend**: Next.js server routes under `app/api/*/route.ts`.
- **Database**: MongoDB via Mongoose.
- **Secrets**: Kept in `.env.local` and never exposed to browser code.
- **Data Flow**: UI → `/api/destination` → OpenWeather API → MongoDB → `/api/history` → UI.

## Frontend Details (`app/page.tsx`)
### Component behavior
- `useState` manages city input, weather data, history, loading, and error state.
- `useEffect` loads history when the page mounts.
- `handleSearch` sends a city query to the backend and reloads history after success.

### UX flow
- User enters city and presses Enter or clicks Search.
- The app calls `/api/destination?city=...`.
- If successful, weather info is shown and history is refreshed.
- Recent history tags can be clicked to rerun the same search.

### Error handling
- Empty input triggers a validation message.
- Non-OK API responses display backend error text.
- Fetch exceptions show a fallback error.

### Key UI responsibilities
- Search control: input + button.
- Weather card: city name, temperature, description, humidity, wind speed.
- Recent searches: clickable buttons built from history.

## Destination API (`app/api/destination/route.ts`)
### Purpose
This route acts as a secure proxy for the weather API and records successful city lookups in MongoDB.

### Request handling
- Reads `city` from query parameters.
- Returns `400` if missing.
- Reads `OPENWEATHER_API_KEY` from environment.
- Fetches current weather from OpenWeather.
- Returns `404` when the city is invalid or the weather service fails.

### Database write
- Calls `connectToDatabase()`.
- Uses `SearchHistory.create({ city, searchedAt: new Date() })`.
- Records every successful search.

### Response format
```json
{
  "city": "London",
  "weather": {
    "city": "London",
    "temperature": 12.3,
    "description": "clear sky",
    "humidity": 65,
    "windSpeed": 3.5
  }
}
```

## History API (`app/api/history/route.ts`)
### Purpose
Returns the top 5 most recent unique city searches.

### Query logic
Uses a MongoDB aggregation pipeline to:
1. Sort by `searchedAt` descending.
2. Group by `city` to deduplicate.
3. Keep the most recent search per city.
4. Sort again by the latest timestamp.
5. Limit results to 5.

### Output shape
```json
{
  "history": [
    { "city": "Paris", "searchedAt": "2026-07-26T..." },
    { "city": "Tokyo", "searchedAt": "2026-07-25T..." }
  ]
}
```

## MongoDB Connection (`lib/mongodb.ts`)
### Purpose
Provides a shared connection helper to avoid reconnecting on every request.

### Key design
- Uses `globalThis.mongooseCache` to store connection state in development.
- Caches `conn` and `promise`.
- Ensures only one Mongoose connection is created per process.

### Error handling
Throws a clear error when `MONGODB_URI` is missing.

## Mongoose Model (`models/SearchHistory.ts`)
### Schema fields
- `city`: required string, trimmed.
- `searchedAt`: timestamp with default `Date.now`.

### Why this schema
- `city` is used for both display and grouping.
- `searchedAt` enables sorting by recency.
- Simple schema keeps history storage lightweight and easy to query.

## Security and Best Practices
- API keys are stored in `.env.local`, not in frontend code.
- Backend routes act as a server-side proxy.
- Sensitive MongoDB connection strings are also kept in environment variables.
- The frontend only sees sanitized responses.

## Deployment and Local Run
### Required env vars
- `OPENWEATHER_API_KEY`
- `MONGODB_URI`

### Commands
- `npm install`
- `npm run dev`
- `npm run build`
- `npm start`

## Technical Concepts
### Next.js App Router
- `app/api/.../route.ts` files define server-side endpoints.
- `NextResponse.json()` creates JSON responses.
- `use client` in `app/page.tsx` enables browser-only React behavior.

### React client state
- `useState` stores the search state.
- `useEffect` loads history on mount.
- Event handlers manage user interaction.

### Fetch usage
- Browser fetch calls backend routes.
- Backend route uses `fetch()` to call external OpenWeather.
- Data is normalized before returning to the client.

### Mongoose aggregation
- Pipeline ensures recent unique cities.
- More efficient than loading full history and deduplicating in JavaScript.

## Possible Enhancements
- Add request caching for repeated weather queries.
- Show more weather fields or forecast details.
- Add loading skeletons and empty states.
- Persist search history by user session rather than globally.
- Add tests for backend routes and frontend logic.

## Quick Reference
- `GET /api/destination?city=NAME` — fetch weather and save history.
- `GET /api/history` — return top 5 recent unique city searches.
- `OPENWEATHER_API_KEY` — weather service secret.
- `MONGODB_URI` — database connection string.

---

### Why this build
This architecture keeps sensitive keys server-side, uses Next.js routing for small full-stack apps, and stores only the minimal history needed for UX while preserving a clean separation between frontend and backend logic.
