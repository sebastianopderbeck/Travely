# Travely

A personal flight log: look up a route, save your trips, and see them as stats and on a world map.

![Travely world map with sample data](docs/screenshot.png)

## Overview

Travely is a single-user web app for keeping track of the flights you have taken. You enter the origin and destination IATA codes, the backend asks Aviationstack for a flight on that route to get its scheduled duration and an estimated distance, and you save it with your travel dates. Trips are stored in MongoDB and shown as a history (list or grid), a stats dashboard, and a world map of visited countries. A separate wishlist keeps the destinations you want to visit next.

The frontend is a React + Vite app and the backend is an Express API. The user interface text is in Spanish. Parts of the code still use the earlier name "Travel Tracker" (the `travel-tracker` package name, the page and sidebar titles, and the default database name).

## Features

- **Flight search**: enter origin and destination IATA codes (for example `EZE` and `BCN`). The server returns the airports, the scheduled flight duration and an estimated distance. Results are cached in memory for 30 days per route.
- **Save trips**: pick a departure date and an optional return date. With a return date, the server saves two trips: the outbound flight and the reverse flight.
- **Travel history** with two views, sorted by departure date (newest first):
  - **List**: route with IATA codes and country flags, departure and return dates, distance, duration, and a delete button.
  - **Grid**: one card per destination city (the most recent trip), with its dates.
- **Dashboard**: total trips, cities visited (unique airport codes), total distance in km and total flight hours, with animated counters.
- **Wishlist**: add, edit inline and delete free-text destinations you want to visit.
- **World map**: visited countries highlighted, a marker per city, dashed lines for each route, zoom with buttons or the mouse wheel, and drag to pan.
- **Look and feel**: 2-second plane animation on load, animated background that follows the system light/dark preference with a manual toggle (the MUI components keep the default light theme), and a responsive layout where the sidebar becomes a top bar on small screens.

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, Vite 5, Material UI 5 and MUI icons, Emotion, MUI X Date Pickers (the date range picker comes from `@mui/x-date-pickers-pro`), date-fns 2, react-simple-maps 3 |
| State and data fetching | Redux Toolkit 2 with RTK Query, React Redux, axios |
| Backend | Node.js, Express 4, Mongoose 8 (MongoDB), dotenv, cors, axios, [airport-data-js](https://github.com/aashishvanand/airport-data-js) for airport city and country |
| External services | [Aviationstack](https://aviationstack.com/) flights API (server side), [Flags API](https://flagsapi.com/) for flag images (client side) |
| Tooling | concurrently, nodemon, ESLint 8, Node.js test runner |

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
│   ├── server.js           Express app: middleware, routes, MongoDB connection
│   ├── config/.env.example Environment template; copy it to server/config/.env
│   ├── controllers/        Handlers for trips, stats, flight lookup and wishes
│   ├── domain/             Airport city and country lookup, with its tests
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
│   │   ├── history/        Travel history list and grid
│   │   ├── travels/        Dashboard and wishlist (TravelForm and TravelList are not rendered)
│   │   └── worldmap/       World map screen
│   └── utils/              IATA lookups: country code, city name and coordinates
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

### How the pieces connect

- The Vite dev server proxies every `/api` request to `http://localhost:3001`.
- The wishlist code (`src/services/wishApi.js` and `src/features/wishes/wishesSlice.js`) calls `http://localhost:3001/api` directly instead of going through the proxy. This works because the API enables CORS for all origins.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Runs `dev:client` and `dev:server` together with concurrently. |
| `npm run dev:client` | Starts the Vite dev server (default port 5173). |
| `npm run dev:server` | Starts the Express API with nodemon, which restarts it on file changes. |
| `npm run build` | Builds the frontend into `dist/`. The server is not bundled. |
| `npm run preview` | Serves the frontend build locally with Vite. |
| `npm run lint` | Runs ESLint on `.js` and `.jsx` files. See the notes below. |
| `npm test` | Runs the server tests (`server/**/*.test.js`) with the Node.js test runner. |

There is no `start` script.

## API endpoints

All endpoints are served by Express (port 3001 by default). The endpoints use JSON.

### Trips

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/travels` | Lists all trips, most recently created first. |
| `POST` | `/api/travels` | Creates a trip. Body: the flight data from `/api/flight-info` plus `departureDate`, optional `returnDate` and `isRoundTrip`. When `isRoundTrip` is `true`, it also creates the return trip (origin and destination swapped, departing on `returnDate`) and responds with an array of both. |
| `DELETE` | `/api/travels/:id` | Deletes a trip. |
| `DELETE` | `/api/travels` | Deletes all trips. |
| `GET` | `/api/travels/stats` | Returns `totalDistance`, `totalFlights`, `totalFlightHours`, `averageDistance`, `uniqueCitiesCount` and `citiesVisits` (visit count per IATA code). |
| `GET` | `/api/flight-info?origin=EZE&destination=BCN` | Looks up one flight on the route in Aviationstack and returns origin and destination (`iata`, `name`, `city`, `country`; city and country come from the airport dataset, or `null` for an unknown airport), flight details (airline, flight number, status, scheduled times), `estimatedFlightTime` in hours and `distance` in km. |

### Wishes

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/wishes` | Lists all wishes, newest first. |
| `POST` | `/api/wishes` | Creates a wish. Body: `{ "text": "..." }`. |
| `PUT` | `/api/wishes/:id` | Updates the text of a wish. Body: `{ "text": "..." }`. |
| `DELETE` | `/api/wishes/:id` | Deletes a wish. |

### Data model

- **Travel**: `origin` and `destination` (`name`, `iata`, `country`), `distance` (km), `estimatedFlightTime` (hours), `departureDate` (required), `returnDate`, `isRoundTrip`, plus `createdAt` and `updatedAt`.
- **Wish**: `text` (required), `createdAt`.

## Known limitations and notes

- **Flight data is an estimate.** The server takes the first flight Aviationstack returns for the route, computes the duration from its scheduled departure and arrival, and estimates the distance as the duration multiplied by 800 km/h. It is not live flight tracking.
- **Trips saved before the airport dataset** have the first part of the airport's timezone in `country` (for example `Europe` or `America`). New trips get the English country name.
- **Map, flags and city names cover 31 airports only.** They rely on the static lookup tables in `src/utils/iataToCountryCode.js`; trips to other airports do not show on the map or get a flag. City names in those tables are in Spanish.
- **Some screens refresh late.** Cache tags are inconsistent (`Travels` and `Travel`), so the history may still show a deleted trip, and the dashboard may miss a new trip until its data is fetched again.
- **The server logs `MONGODB_URI` on startup**, including any credentials in the connection string.
- **The flight cache is in memory**, so it is lost when the server restarts.
- **No authentication.** All data is shared by anyone who can reach the API.
- **MUI X Pro license.** The date range picker comes from `@mui/x-date-pickers-pro`, a commercially licensed package, and no license key is configured, so MUI shows its missing-license watermark.
- **`npm run lint` does not run as is.** ESLint 8 uses `eslint.config.js` (flat config), which does not accept the `--ext` flag in the script. Running `npx eslint .` works, but the config only defines browser globals, so server files report `process` as undefined.

## Contributing

Contributions are welcome. Please open an issue first to discuss the change you would like to make.

## License

Released under the [MIT License](LICENSE).

Airport city and country data come from [airport-data-js](https://github.com/aashishvanand/airport-data-js), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
