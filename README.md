# Travely

A personal flight log: look up a route, save your trips, add photos, and see them as stats and on a world map.

## Overview

Travely is a single-user web app for keeping track of the flights you have taken. You enter the origin and destination IATA codes, the backend asks Aviationstack for a flight on that route to get its scheduled duration and an estimated distance, and you save it with your travel dates. Trips are stored in MongoDB and shown as a history (list or photo grid), a stats dashboard, and a world map of visited countries. A separate wishlist keeps the destinations you want to visit next.

The frontend is a React + Vite app and the backend is an Express API. The user interface text is in Spanish. Parts of the code still use the earlier name "Travel Tracker" (the `travel-tracker` package name, the page and sidebar titles, and the default database name).

## Features

- **Flight search**: enter origin and destination IATA codes (for example `EZE` and `BCN`). The server returns the airports, the scheduled flight duration and an estimated distance. Results are cached in memory for 30 days per route.
- **Save trips**: pick a departure date and an optional return date. With a return date, the server saves two trips: the outbound flight and the reverse flight.
- **Travel history** with two views, sorted by departure date (newest first):
  - **List**: route with IATA codes and country flags, departure and return dates, distance, duration, and a delete button.
  - **Grid**: one card per destination city (the most recent trip), with a button to upload photos and a full-screen gallery (thumbnail grid, single-photo view, previous/next).
- **Dashboard**: total trips, cities visited (unique airport codes), total distance in km and total flight hours, with animated counters.
- **Wishlist**: add, edit inline and delete free-text destinations you want to visit.
- **World map**: visited countries highlighted, a marker per city, dashed lines for each route, zoom with buttons or the mouse wheel, drag to pan, and, when you click a country, a gallery with the photos of trips to or from it.
- **Look and feel**: 2-second plane animation on load, animated background that follows the system light/dark preference with a manual toggle (the MUI components keep the default light theme), and a responsive layout where the sidebar becomes a top bar on small screens.

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, Vite 5, Material UI 5 and MUI icons, Emotion, MUI X Date Pickers (the date range picker comes from `@mui/x-date-pickers-pro`), date-fns 2, react-simple-maps 3 |
| State and data fetching | Redux Toolkit 2 with RTK Query, React Redux, axios |
| Backend | Node.js, Express 4, Mongoose 8 (MongoDB), Multer 2 for uploads, dotenv, cors, axios |
| External services | [Aviationstack](https://aviationstack.com/) flights API (server side), [Flags API](https://flagsapi.com/) for flag images (client side) |
| Tooling | concurrently, nodemon, ESLint 8 |

`react-router-dom` is listed as a dependency but is not used: navigation between sections is local state in `App.jsx`.

## Project structure

```text
Travely/
├── index.html              Vite HTML entry point
├── vite.config.js          Vite config: React plugin and /api proxy to port 3001
├── eslint.config.js        ESLint flat config for .js and .jsx files
├── package.json            Scripts and dependencies (package name: travel-tracker)
├── package-lock.json       npm lockfile
├── bun.lockb               Bun lockfile
├── public/
│   ├── assets/logo.svg     Favicon and app icon
│   └── features.json       TopoJSON world map used by the World map screen
├── server/
│   ├── server.js           Express app: middleware, routes, static /uploads, MongoDB connection
│   ├── config/.env.example Environment template; copy it to server/config/.env
│   ├── controllers/        Handlers for trips, stats, flight lookup, trip images and wishes
│   ├── middleware/         Multer disk storage for image uploads
│   ├── models/             Mongoose schemas: Travel and Wish
│   └── routes/             Express routers mounted under /api
├── src/
│   ├── main.jsx            React entry point: Redux Provider and global CSS
│   ├── App.jsx             Load animation, background, sidebar and main area
│   ├── app/store.js        Redux store with the RTK Query APIs and slices
│   ├── services/           RTK Query APIs: travelApi and wishApi
│   ├── features/           Redux slices with async thunks for travels and wishes
│   ├── components/
│   │   ├── animations/     Animated background, load animation, animated counters
│   │   ├── flights/        Flight search form and flight details with the date picker
│   │   ├── history/        Travel history list, photo grid and image gallery
│   │   ├── travels/        Dashboard and wishlist (TravelForm and TravelList are not rendered)
│   │   └── worldmap/       World map screen
│   └── utils/              IATA lookups: country code, city name and coordinates
└── uploads/                Images uploaded through the app (ignored by git; only .gitkeep is tracked)
```

## Requirements

- Node.js 20 or later and npm. Vite 5 needs Node.js 18 or later, and the installed `react-router-dom` 7 declares Node.js 20 or later.
- A MongoDB instance: local, or a hosted one such as MongoDB Atlas. The server exits if it cannot connect.
- An [Aviationstack](https://aviationstack.com/) account and API key for flight search. The free plan has a limited monthly request quota.

## Getting started

1. Clone the repository and install the dependencies:

   ```bash
   git clone <repository-url>
   cd Travely
   npm install
   ```

2. Configure the server. The server loads its environment from `server/config/.env`, not from a `.env` file in the project root. Copy the example (the copy is ignored by git) and set your Aviationstack key in it:

   ```bash
   cp server/config/.env.example server/config/.env
   ```

   | Variable | Required | Description |
   | --- | --- | --- |
   | `AVIATIONSTACK_API_KEY` | Yes, for flight search | Your Aviationstack access key. Without it, `/api/flight-info` answers 500 with "Falta configurar AVIATIONSTACK_API_KEY en server/config/.env" (the key is missing). |
   | `MONGODB_URI` | No | MongoDB connection string. Defaults to `mongodb://localhost:27017/travel-tracker`. |
   | `PORT` | No | Port for the Express API. Defaults to `3001`. The Vite proxy and the wishlist client are hardcoded to port 3001, so change them too if you change this. |

3. Start MongoDB if you use a local instance.

4. Start the frontend and the API together from the project root:

   ```bash
   npm run dev
   ```

   - Frontend (Vite): http://localhost:5173
   - API (Express): http://localhost:3001

   Run the scripts from the project root: Multer writes uploads to `uploads/` relative to the current working directory.

### How the pieces connect

- The Vite dev server proxies every `/api` request to `http://localhost:3001`.
- The wishlist code (`src/services/wishApi.js` and `src/features/wishes/wishesSlice.js`) calls `http://localhost:3001/api` directly instead of going through the proxy. This works because the API enables CORS for all origins.
- Uploaded images are saved in `uploads/` with a timestamp-based file name, and their relative path (`uploads/<file>`) is stored on the trip. The frontend requests them as `/uploads/<file>`: in development the Vite dev server serves them from the project root, and Express also serves the folder at `http://localhost:3001/uploads`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Runs `dev:client` and `dev:server` together with concurrently. |
| `npm run dev:client` | Starts the Vite dev server (default port 5173). |
| `npm run dev:server` | Starts the Express API with nodemon, which restarts it on file changes. |
| `npm run build` | Builds the frontend into `dist/`. The server is not bundled. |
| `npm run preview` | Serves the frontend build locally with Vite. |
| `npm run lint` | Runs ESLint on `.js` and `.jsx` files. See the notes below. |

There is no `start` script.

## API endpoints

All endpoints are served by Express (port 3001 by default). The `/api` endpoints use JSON, except the image upload, which takes multipart form data.

### Trips

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/travels` | Lists all trips, most recently created first. |
| `POST` | `/api/travels` | Creates a trip. Body: the flight data from `/api/flight-info` plus `departureDate`, optional `returnDate` and `isRoundTrip`. When `isRoundTrip` is `true`, it also creates the return trip (origin and destination swapped, departing on `returnDate`) and responds with an array of both. |
| `DELETE` | `/api/travels/:id` | Deletes a trip. |
| `DELETE` | `/api/travels` | Deletes all trips. |
| `GET` | `/api/travels/stats` | Returns `totalDistance`, `totalFlights`, `totalFlightHours`, `averageDistance`, `uniqueCitiesCount` and `citiesVisits` (visit count per IATA code). |
| `GET` | `/api/flight-info?origin=EZE&destination=BCN` | Looks up one flight on the route in Aviationstack and returns origin, destination, flight details (airline, flight number, status, scheduled times), `estimatedFlightTime` in hours and `distance` in km. |
| `POST` | `/api/:id/image` | Uploads one image for trip `:id` as `multipart/form-data` with the field `image`. Appends the file path to the trip's `images` and returns the updated trip. |
| `DELETE` | `/api/:id/image` | Removes an image path from trip `:id`. Body: `{ "image": "uploads/<file>" }`. The file stays on disk. |
| `GET` | `/uploads/<file>` | Static access to uploaded images. |

### Wishes

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/wishes` | Lists all wishes, newest first. |
| `POST` | `/api/wishes` | Creates a wish. Body: `{ "text": "..." }`. |
| `PUT` | `/api/wishes/:id` | Updates the text of a wish. Body: `{ "text": "..." }`. |
| `DELETE` | `/api/wishes/:id` | Deletes a wish. |

### Data model

- **Travel**: `origin` and `destination` (`name`, `iata`, `country`), `distance` (km), `estimatedFlightTime` (hours), `departureDate` (required), `returnDate`, `isRoundTrip`, `images` (array of file paths), plus `createdAt` and `updatedAt`.
- **Wish**: `text` (required), `createdAt`.

## Known limitations and notes

- **Flight data is an estimate.** The server takes the first flight Aviationstack returns for the route, computes the duration from its scheduled departure and arrival, and estimates the distance as the duration multiplied by 800 km/h. It is not live flight tracking.
- **The `country` field is not a country.** It is the first part of the airport's timezone (for example `Europe` or `America`).
- **Map, flags and city names cover 31 airports only.** They rely on the static lookup tables in `src/utils/iataToCountryCode.js`; trips to other airports do not show on the map or get a flag. City names in those tables are in Spanish.
- **Deleting a photo fails.** The gallery sends `DELETE /api/travels/:id/image`, but the server registers `DELETE /api/:id/image`, so the request returns 404 and the gallery restores the photo. The server route also never deletes the file from disk.
- **Some screens refresh late.** Uploaded photos show as a local preview and only reach the gallery once the trips are fetched again (for example, after a reload). Cache tags are inconsistent (`Travels` and `Travel`), so the history may still show a deleted trip, and the dashboard may miss a new trip until its data is fetched again.
- **No upload validation on the server.** Multer accepts any file type and size; only the browser file picker is limited to images.
- **Uploaded photos stay on your machine.** `uploads/` is ignored by git, so back it up yourself if you care about the photos.
- **Uploads only work in development.** The frontend loads images from `/uploads/...` on its own origin. The Vite dev server serves them from the project root, but a static build or `vite preview` does not, and only `/api` is proxied.
- **The server logs `MONGODB_URI` on startup**, including any credentials in the connection string.
- **The flight cache is in memory**, so it is lost when the server restarts.
- **No authentication.** All data is shared by anyone who can reach the API.
- **MUI X Pro license.** The date range picker comes from `@mui/x-date-pickers-pro`, a commercially licensed package, and no license key is configured, so MUI shows its missing-license watermark.
- **`npm run lint` does not run as is.** ESLint 8 uses `eslint.config.js` (flat config), which does not accept the `--ext` flag in the script. Running `npx eslint .` works, but the config only defines browser globals, so server files report `process` as undefined.

## Contributing

Contributions are welcome. Please open an issue first to discuss the change you would like to make.

## License

Released under the [MIT License](LICENSE).
