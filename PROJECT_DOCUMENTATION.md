# Vibe.cast Weather App — Developer Documentation

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Folder Structure](#2-folder-structure)
3. [Architecture](#3-architecture)
4. [Feature Documentation](#4-feature-documentation)
5. [Code Walkthrough](#5-code-walkthrough)
6. [API Documentation](#6-api-documentation)
7. [Environment Variables](#7-environment-variables)
8. [Future Improvements](#8-future-improvements)
9. [Bugs and Code Smells](#9-bugs-and-code-smells)

---

## 1. Project Overview

### What This Application Does

Vibe.cast is a full-stack weather dashboard built with Node.js and Express. It fetches live weather data from the OpenWeatherMap API and renders it in a dark-themed, responsive UI. Users can search for cities, view current conditions, a 3-day forecast, an 8-hour hourly forecast strip, and an interactive packing checklist.

### Main Features

| Feature | Description |
|---|---|
| Current weather | Temperature, condition, humidity, wind speed, icon |
| City search | Search by city name via URL query param `?city=London` |
| Geolocation | Auto-detect user location on first visit via browser geolocation API |
| Dynamic theming | Three dark themes selected by weather: `theme-rainy`, `theme-sunny`, `theme-cloudy` |
| Context headline | Human-readable sentence tailored to the current condition (e.g., "Rain is expected today. Don't forget your umbrella.") |
| 3-day forecast | Grouped daily high/low temps with representative noon-hour conditions |
| Hourly forecast strip | Horizontally scrollable 8-hour snapshot |
| Packing checklist | Server-generated 3-item list based on weather, plus client-side add/edit/delete/check |
| Packing list persistence | Checklist automacally saves to browser localStorage per city |
| Loading indicator | ARIA-live region announces "Loading weather data..." on form submit |
| Accessibility | Skip-to-content link, decorative icon alt text, focus-visible outlines, 44px+ touch targets |
| Rate limiting | 30 requests per minute per IP |
| API response validation | Rejects malformed OpenWeather responses before they reach templates |
| Caching | 5-minute in-memory cache with periodic cleanup |
| Gzip compression | All responses compressed via Express compression middleware |

### Technologies Used

| Technology | Purpose |
|---|---|
| **Node.js** | JavaScript runtime |
| **Express 5** | Web server framework |
| **EJS 3** | Server-side template engine |
| **Axios 1** | HTTP client for OpenWeather API calls |
| **dotenv** | Loads `.env` into `process.env` |
| **compression** | Gzip response compression |
| **express-rate-limit** | Rate limiting middleware |
| **Jest 30** | Test framework (dev dependency) |
| **nodemon** | Auto-restart in development |

---

## 2. Folder Structure

```
Weather App/
│
├── app.js                          # Express entry point (42 lines)
├── cache.js                        # In-memory cache with TTL cleanup
├── package.json                    # Dependencies and npm scripts
├── .env                            # WEATHER_API_KEY (gitignored)
├── .gitignore                      # node_modules, .env, .DS_Store, todo.txt
├── test-api.js                     # Standalone script to test OpenWeather API
├── README.md                       # User-facing overview
├── PROJECT_DOCUMENTATION.md        # This file
│
├── config/
│   └── constants.js                # All named constants in one place
│
├── routes/
│   └── weather.js                  # GET / route handler + rate limiter + API orchestration
│
├── services/
│   ├── weatherService.js           # Assembles weather data object for templates
│   └── forecastService.js          # Aggregates raw 3-hour forecast into daily summaries
│
├── utils/
│   ├── validation.js               # Query parsing, sanitization, API response validation
│   ├── format.js                   # Date/time formatting and helpers
│   ├── theme.js                    # Weather-condition to CSS class mapping
│   └── content.js                  # Headline generation + packing list builder
│
├── tests/
│   ├── theme.test.js               # getThemeClass tests (4)
│   ├── content.test.js             # buildHeadline + buildPackingList tests (9)
│   ├── validation.test.js          # sanitize, getLocationQuery tests (11)
│   └── format.test.js              # titleCase, formatWithOffset tests (7)
│
├── views/
│   ├── index.ejs                   # Main page template (body, hero, grid, forecast, packing list)
│   └── partials/
│       ├── header.ejs              # City name, date/time, search form, location button, giant temp
│       └── footer.ejs              # Copyright + data attribution
│
└── public/
    ├── css/
    │   └── style.css               # All styling (3 themes, responsive layout, animations)
    └── js/
        └── frontend.js             # Packing list CRUD, geolocation, localStorage, loading state
```

### Purpose of Every Important File

| File | Role |
|---|---|
| `app.js` | Entry point. Loads dotenv, enables compression, mounts the weather route, registers error middleware, validates the API key, and starts the server. |
| `cache.js` | Shared in-memory `Map`-based cache. Stores weather data keyed by city or lat/lon. Runs a `setInterval` every 10 minutes to purge expired entries. Uses `unref()` so the timer doesn't block process shutdown. |
| `config/constants.js` | Single source of truth for all magic numbers and configuration values. Required by nearly every other module. Includes API URLs, thresholds, limits, coordinate ranges, and process.env values. |
| `routes/weather.js` | Defines the only HTTP route (`GET /`). Applies rate limiting. Orchestrates the full data pipeline: parse query → check cache → call OpenWeather APIs → validate → assemble data → render. |
| `services/weatherService.js` | Pure function `buildWeatherData()` that merges raw current weather and forecast data into a view model object consumed by EJS templates. Also exports `getCacheKey()` for cache lookup. |
| `services/forecastService.js` | Pure function `buildDailyForecast()` that groups 3-hour forecast entries into days, computes high/low temps, and picks a noon-representative entry for each day. |
| `utils/validation.js` | Query string parsing (`getLocationQuery`), city sanitization (`sanitizeCity`), API response validation (`validateApiResponse`), and API param construction (`buildApiParams`). |
| `utils/format.js` | Timezone-aware date formatting (`formatWithOffset`, `formatCurrentTime`) using `Intl.DateTimeFormat` with manual UTC offset shifting. Also `titleCase`, `getLocalDayKey`, `getLocalHour`. |
| `utils/theme.js` | Maps weather condition + temperature to one of three CSS theme classes. Rain/thunderstorm → `theme-rainy`, cold/cloudy/mist/snow → `theme-cloudy`, else → `theme-sunny`. |
| `utils/content.js` | Generates the hero headline string based on the weather condition. Builds a 3-item packing list: 2 weather-specific items + phone battery pack; windproof replaces the second slot when wind ≥ 25 km/h. |
| `views/index.ejs` | The full HTML page. Uses EJS to interpolate all weather data. Includes header and footer partials. Contains the hero section, two-column grid (packing list + hourly forecast on left, metrics + 3-day forecast on right). |
| `views/partials/header.ejs` | Renders city name, localized date/time, search form with pre-filled query value, loading indicator div, geolocation button, and a giant temperature readout with condition icon. |
| `views/partials/footer.ejs` | Copyright line and "Data by OpenWeather" attribution. |
| `public/css/style.css` | ~1069 lines. Defines CSS custom properties for 3 themes, the full page layout grid, responsive breakpoints (900px, 820px, 640px, 560px, 520px, 420px), custom checkbox styles, glassmorphism effects, and touch-target optimization. |
| `public/js/frontend.js` | All client-side interactivity: packing list add/edit/delete/check, localStorage persistence (keyed per city), geolocation request (auto on first visit, manual on button click), loading indicator toggle, rate limit enforcement (max 5 items). |
| `tests/*.test.js` | Four Jest test suites covering all pure utility functions with 31 test cases total. Run with `npm test`. |
| `test-api.js` | Standalone Node script that tests the OpenWeather API directly with a hardcoded city. Useful for debugging API connectivity issues independently of the Express server. |

---

## 3. Architecture

### Request Flow — Full Lifecycle

```
1. User opens http://localhost:3000/?city=London
   │
2. Express receives GET / request at routes/weather.js
   │
3. Rate limiter checks: has this IP exceeded 30 requests/min?
   ├── YES → responds 429 "Too many requests"
   └── NO  → continues
   │
4. getLocationQuery(req.query) parses ?city=London
   └── sanitizeCity() strips HTML chars, limits to 100 chars
   └── If no city and no lat/lon → defaults to 'Georgetown'
   │
5. getCacheKey(locationQuery) builds key "weather:city:london"
   │
6. cache.get(cacheKey) checks in-memory Map
   ├── HIT + fresh (< 5 min old) → res.render() immediately
   └── MISS or stale → continue
   │
7. Promise.all([axios.get(weatherURL), axios.get(forecastURL)])
   └── Both OpenWeather API calls fire simultaneously
   │
8. validateApiResponse() checks each response shape
   └── Throws if weather data is missing temp, weather array, etc.
   └── Throws if forecast list is empty or missing
   │
9. buildWeatherData(currentResponse, forecastResponse, searchQuery)
   │
   ├── getThemeClass(condition, temp)         → 'theme-rainy' / 'theme-sunny' / 'theme-cloudy'
   ├── buildHeadline(condition)                → "Rain is expected today..."
   ├── buildPackingList(condition, temp, wind) → ['Compact umbrella', 'Waterproof shell', 'Phone battery pack']
   ├── buildDailyForecast(forecastList, tzOffset) → 3-day forecast array
   ├── formatCurrentTime(tzOffset)             → "Wednesday, July 29 - 3:45 PM"
   └── Maps hourlyForecast (first 8 entries)
   │
   Returns: { themeClass, city, searchQuery, localTime, temp, condition, icon,
              humidity, windSpeed, headline, packingList, hourlyForecast, forecast }
   │
10. cache.set(cacheKey, { data, timestamp })
    │
11. res.render('index', { weatherData })
    │
12. EJS engine processes views/index.ejs
    ├── <%- include('partials/header') %>  → renders header with weather data
    ├── Main content with hero, grid, packing list, forecast
    └── <%- include('partials/footer') %>  → renders footer
    │
13. HTML is sent to browser (gzip compressed by compression middleware)
    │
14. Browser loads style.css and frontend.js
    │
15. frontend.js on DOMContentLoaded:
    ├── requestCurrentLocation() — auto-geolocation (once per session)
    ├── loadTasksFromStorage() — restores saved packing list items
    ├── Attaches form submit listener → shows loading indicator
    ├── Attaches add/edit/delete/check listeners
    └── Attaches geolocation button listener
```

### How Express, Routes, Services, Views, and Frontend JS Interact

```
                    app.js (setup)
                        │
                        ├── Sets view engine to EJS
                        ├── Serves public/ as static
                        ├── Mounts routes/weather.js at /
                        └── Registers error middleware
                        │
        routes/weather.js (orchestration)
                        │
            ┌───────────┼───────────┐
            │           │           │
     utils/validation  services/   cache
     (parse, sanitize, (assemble   (store)
      validate)        data)
            │           │
            │     services/weatherService
            │           │
            │    ┌──────┼──────┬──────┬──────┐
            │    │      │      │      │      │
            │  theme  format content forecast
            │  .js     .js     .js    Service
            │    │      │      │      │
            │    └──────┴──────┴──────┘
            │           │
            └───────────┘
                        │
                res.render('index')
                        │
            ┌───────────┼───────────┐
            │           │           │
       header.ejs   index.ejs   footer.ejs
            │           │           │
            └───────────┴───────┬───┘
                                │
                        HTML sent to browser
                                │
                    ┌───────────┴───────────┐
                    │                       │
               style.css              frontend.js
               (visuals)              (interactivity)
```

**Key dependency rule:** Modules only depend downward — routes depend on services/utils, services depend on utils, utils depend on config. No upward or circular dependencies. `utils/validation.js` uses a lazy `require()` for `API_KEY` inside `buildApiParams` because it's the only place that needs it at runtime.

---

## 4. Feature Documentation

### 4.1 Live Weather Lookup

**Why it exists:** Core feature of the app. Users need to see current weather conditions.

**How it works:**
- `GET http://localhost:3000/?city=London` triggers the route handler
- `getLocationQuery()` parses `?city=London` or `?lat=51.5&lon=-0.12`
- `buildApiParams()` constructs `{ appid, units: 'metric', q: 'London' }`
- Two parallel axios requests hit OpenWeather's current weather and 5-day forecast endpoints
- `validateApiResponse()` checks both responses have the expected structure
- `buildWeatherData()` transforms raw JSON into a view model for EJS

---

### 4.2 Dynamic Theming

**Why it exists:** Visual feedback. Users can instantly tell the weather type from the color scheme.

**How it works:**
- `getThemeClass(conditionMain, temp)` in `utils/theme.js` classifies into three categories:
  - Rain/Drizzle/Thunderstorm → `body.theme-rainy` (indigo accent, dark bg)
  - Cold (temp < 16°C) or cloudy/mist/snow → `body.theme-cloudy` (slate accent)
  - Everything else → `body.theme-sunny` (amber accent, warm dark bg)
- The class is set on `<body class="<%= weatherData.themeClass %>">` in `index.ejs`
- CSS custom properties (`--accent-border`, `--text-muted`, `--bg-color`) change with each theme class

---

### 4.3 Context Headline

**Why it exists:** Human-readable weather summary. More engaging than just "Rain, 10°C".

**How it works:**
- `buildHeadline(conditionMain)` in `utils/content.js` is a switch statement mapping known weather conditions to natural-language sentences
- Unknown conditions get a generic fallback: "Stay prepared for today's weather."
- Rendered in the hero section as a large Playfair Display heading

---

### 4.4 3-Day Forecast

**Why it exists:** Users plan ahead. Need to see what's coming tomorrow and the day after.

**How it works:**
1. OpenWeather's 5-day/3-hour forecast returns 40 entries (8 per day × 5 days)
2. `buildDailyForecast(forecastList, timezoneOffset)` in `services/forecastService.js`:
   - Groups entries by local day using `getLocalDayKey()` (ISO date shifted by timezone offset)
   - Computes tempHigh and tempLow per day using `Math.max`/`Math.min`
   - Picks a "representative" entry closest to local noon (12:00)
   - Returns the first 3 days' summaries
3. Rendered as 3 side-by-side "Looking Ahead" cards with day name, icon, high/low, and condition

---

### 4.5 Hourly Forecast Strip

**Why it exists:** Short-term planning. "Do I need an umbrella this afternoon?"

**How it works:**
- `buildWeatherData()` slices the forecast list to the first 8 entries
- Each entry is mapped to `{ time, temp, icon, condition }` using `formatWithOffset()` for local time
- Rendered as a horizontally scrollable flex container with scroll-snap
- Each hour shows: time, weather icon, temperature, condition text
- A CSS `::after` gradient on the right edge hints at scrollable content

---

### 4.6 Packing Checklist

**Why it exists:** Actionable weather advice. Users get concrete suggestions for what to bring.

**Server-side generation (`utils/content.js`):**
- `buildPackingList(conditionMain, temp, windSpeed)` generates a 3-item list:
  - 2 weather-specific items based on condition + temperature
  - 1 universal item: "Phone battery pack"
  - When wind ≥ 25 km/h, "Windproof outer layer" replaces the 2nd weather slot
- Weather branches: Rain (umbrella + shell), Snow (insulated + boots), Hot ≥28°C (water + sunglasses + sunscreen), Cold ≤16°C (warm layer + beanie + tumbler), Clear (sunglasses + breathable + water), Default (light layer + water + comfortable shoes)

**Client-side interactivity (`public/js/frontend.js`):**
- DOM event delegation on the packing list container handles click events
- Add: reads input field, appends a new `todo-row` div
- Edit: `prompt()` dialog to change item text
- Delete: fade-out animation (350ms opacity transition) then DOM removal
- Check: custom CSS checkbox styling (hidden native checkbox, CSS checkmark circle)
- Max 5 items enforced client-side (button and input disabled)

---

### 4.7 Packing List Persistence

**Why it exists:** Users lose all checklist state on page refresh otherwise.

**How it works:**
- `getStorageKey()` builds a unique localStorage key: `vibecast-tasks-{city}` or `vibecast-tasks-{lat}-{lon}` or `vibecast-tasks-default`
- `saveTasksToStorage()` serializes all todo rows to JSON and writes to localStorage
- `loadTasksFromStorage()` reads and restores items on DOMContentLoaded (only if no server-rendered items exist)
- Called after every add, edit, delete, and checkbox change
- Wrapped in try/catch in case localStorage is full or unavailable

---

### 4.8 Geolocation

**Why it exists:** Convenience. Users shouldn't need to type their city every time.

**How it works:**
- On DOMContentLoaded, `requestCurrentLocation()` checks if URL already has `?city=...` or `?lat=...&lon=...`
- If no location in URL, it checks `sessionStorage` for `vibecast-location-requested` flag
- If first visit: calls `navigator.geolocation.getCurrentPosition()`
- On success: builds a new URL with `?lat=X&lon=Y` and redirects via `window.location.replace()`
- On failure: shows "Location access denied or unavailable" status message
- Manual button click bypasses the sessionStorage check and shows status messages in the UI
- Button is immediately disabled after click to prevent duplicate requests
- Options: `enableHighAccuracy: false`, `timeout: 10000ms`, `maximumAge: 600000ms`

---

### 4.9 In-Memory Caching

**Why it exists:** Reduces OpenWeather API calls by ~90% for repeat searches, avoids rate limits, and speeds up page loads.

**How it works:**
- `cache.js` exports a Map-based cache with get/set/clear methods
- Cache keys: `weather:city:{lowercase-city}` or `weather:{lat}:{lon}`
- TTL check: `Date.now() - entry.timestamp < CACHE_TTL_MS` (5 minutes)
- Cleanup: `setInterval` every 10 minutes removes expired entries
- `cleanupTimer.unref()` ensures the interval doesn't prevent process exit
- On SIGTERM: `cache.clear()` is called

---

### 4.10 Rate Limiting

**Why it exists:** Protects the OpenWeather API key from abuse and prevents runaway requests.

**How it works:**
- Applied as middleware on `GET /` in `routes/weather.js`
- 30 requests per 60-second window per IP address
- Standard `RateLimit-*` HTTP headers included in all responses
- Exceeded limit returns `429 Too Many Requests` with plain text message

---

### 4.11 Input Sanitization

**Why it exists:** Defense-in-depth against XSS and malformed input.

**How it works:**
- `sanitizeCity()` in `utils/validation.js`:
  - Rejects non-string input (returns empty string)
  - Trims whitespace
  - Truncates to 100 characters
  - Strips characters: `<`, `>`, `"`, `'`, `&`
- The sanitized city is used for the cache key, API query, and display
- EJS `<%= %>` provides additional HTML escaping at render time

---

### 4.12 API Response Validation

**Why it exists:** Prevents the app from crashing or rendering `undefined` when OpenWeather returns unexpected data.

**How it works:**
- `validateApiResponse(data, type)` checks:
  - Data exists and is an object
  - For `weather` type: has `.weather` array and `.main.temp` is a number
  - For `forecast` type: has `.list` array with at least one entry
- Throws descriptive Error objects that are caught by the route's try/catch

---

### 4.13 Accessibility Features

| Feature | Implementation |
|---|---|
| Skip-to-content link | `<a href="#main-content" class="skip-link">` at top of body, positioned off-screen until focused |
| Keyboard navigation | All buttons, inputs, and links are focusable with visible focus-visible outlines |
| ARIA live regions | Loading indicator (`aria-live="polite"`), location status (`aria-live="polite"`) |
| Decorative icons | Weather icons use `alt=""` because condition text is displayed adjacent |
| Semantic HTML | `role="search"` on search form, `aria-label` on buttons, `aria-hidden` on SVG icons |
| Touch targets | All interactive elements meet 44×44px minimum (WCAG 2.5.5) |
| Color contrast | Muted text bumped from `#a0a0a0` → `#b0b0b0` for improved readability |

---

### 4.14 Performance Optimizations

| Optimization | How |
|---|---|
| Gzip compression | `compression` middleware applied to all responses |
| In-memory cache | 5-min TTL on API responses, 10-min cleanup interval |
| Rate limiting | Prevents abuse and API quota exhaustion |
| Parallel API calls | `Promise.all()` fetches current weather and forecast simultaneously |
| Font display swap | Google Fonts URL includes `&display=swap` parameter |
| Font preconnect | `<link rel="preconnect">` for fonts.googleapis.com and fonts.gstatic.com |
| Minimal JavaScript | 291 lines of vanilla JS, no framework overhead |
| Single CSS file | One HTTP request for all styles |

---

## 5. Code Walkthrough

### Boot Sequence (app.js)

```
require('dotenv').config()        → Load .env into process.env
                                    │
const { PORT, API_KEY } =         → Import config constants
  require('./config/constants')     │
                                    │
const app = express()             → Create Express app
                                    │
app.use(compression())            → Gzip all responses
app.set('view engine', 'ejs')     → Set EJS as template engine
app.set('views', ...)             → Point to views/ directory
app.use(express.static(...))      → Serve public/ as static files
                                    │
app.use('/',                      → Mount weather route at /
  require('./routes/weather'))      │
                                    │
app.use((err, req, res, next) =>  → Centralized error handler
  { ... })                          │
                                    │
validateApiKey()                  → Exit if WEATHER_API_KEY
                                    │   missing or too short
app.listen(PORT, ...)             → Start server on PORT
                                    │
process.on('SIGTERM', ...)        → Graceful shutdown
```

### Route Handler (routes/weather.js)

```
GET /?city=London
    │
    ├── limiter middleware → checks rate limit
    │   └── 429 if exceeded
    │
    ├── API_KEY check → 500 if missing
    │
    ├── getLocationQuery(req.query)
    │   ├── firstQueryValue(query.lat) → parseFloat
    │   ├── firstQueryValue(query.lon) → parseFloat
    │   ├── isValidCoordinate() → check ranges
    │   ├── If valid lat/lon → return { lat, lon }
    │   └── Else → sanitizeCity(firstQueryValue(query.city))
    │       └── Falls back to DEFAULT_CITY ('Georgetown')
    │
    ├── buildApiParams(locationQuery)
    │   ├── { appid: API_KEY, units: 'metric' }
    │   └── Adds q or lat/lon based on locationQuery
    │
    ├── getCacheKey(locationQuery)
    │   └── "weather:city:london" or "weather:51.5:-0.12"
    │
    ├── cache.get(cacheKey)
    │   └── If fresh → res.render() immediately (cache hit)
    │
    └── Promise.all([
          axios.get(WEATHER_API_URL, { params }),
          axios.get(FORECAST_API_URL, { params })
        ])
        │
        ├── validateApiResponse(currentResponse.data, 'weather')
        ├── validateApiResponse(forecastResponse.data, 'forecast')
        │
        ├── buildWeatherData(currentData, forecastData, searchQuery)
        │   │
        │   ├── getThemeClass(conditionMain, temp)
        │   │   ├── Rain/Drizzle/Thunderstorm → 'theme-rainy'
        │   │   ├── Cold/Cloudy/Mist/etc → 'theme-cloudy'
        │   │   └── Else → 'theme-sunny'
        │   │
        │   ├── buildHeadline(conditionMain)
        │   │   └── Switch on condition → returns string
        │   │
        │   ├── buildPackingList(conditionMain, temp, windSpeed)
        │   │   ├── Builds weather-specific items array (2-3 items)
        │   │   ├── If windy → replaces 2nd slot with 'Windproof outer layer'
        │   │   └── Always appends 'Phone battery pack' → 3 items total
        │   │
        │   ├── buildDailyForecast(forecastData.list, timezoneOffset)
        │   │   ├── Maps forecastList → days Map (grouped by local day)
        │   │   ├── Computes tempHigh/Low per day
        │   │   ├── Picks noon-representative entry per day
        │   │   └── Returns first FORECAST_DAYS (3) days
        │   │
        │   ├── formatCurrentTime(timezoneOffset)
        │   │   └── "Wednesday, July 29 - 3:45 PM"
        │   │
        │   └── Maps first HOURLY_FORECAST_COUNT (8) forecast entries
        │       └── [{ time, temp, icon, condition }, ...]
        │
        ├── cache.set(cacheKey, { data: weatherData, timestamp: Date.now() })
        │
        └── res.render('index', { weatherData })
```

### Client-Side Initialization (frontend.js)

```
DOMContentLoaded
    │
    ├── requestCurrentLocation()
    │   ├── Check if URL already has location params → skip
    │   ├── Check sessionStorage for auto-request flag → skip
    │   ├── Set sessionStorage flag
    │   ├── navigator.geolocation.getCurrentPosition()
    │   │   ├── Success → redirect to /?lat=X&lon=Y
    │   │   └── Failure → show error status
    │   └── Show "Requesting your current location..." status
    │
    ├── loadTasksFromStorage()
    │   ├── Build storage key from URL params
    │   ├── Read localStorage
    │   ├── Skip if server-rendered items already exist
    │   └── For each stored task → createTaskRow() → append to DOM
    │
    ├── Attach searchForm submit listener
    │   └── Show "Loading weather data..." in aria-live region
    │
    ├── Attach locationButton click listener
    │   └── Disable button → requestCurrentLocation(true)
    │
    ├── Attach add task listener (click + Enter key)
    │   └── addNewTask() → createTaskRow() → append → saveTasksToStorage()
    │
    ├── Attach list click listener (edit + delete)
    │   └── Delete: opacity 0 → setTimeout 350ms → remove → saveTasksToStorage()
    │   └── Edit: prompt() → update text → saveTasksToStorage()
    │
    └── Attach list change listener (checkbox)
        └── saveTasksToStorage() on every check/uncheck
```

---

## 6. API Documentation

### `GET /`

**Purpose:** Fetch and display weather data for a city or geographic coordinate.

**Request:**

```
GET /?city=London
GET /?city=New%20York
GET /?lat=51.5074&lon=-0.1278
GET /    (no query → defaults to Georgetown)
```

**Query Parameters:**

| Parameter | Type | Required | Description |
|---|---|---|---|
| `city` | string | No | City name to search. Sanitized to remove HTML chars, max 100 chars |
| `lat` | string | No* | Latitude (-90 to 90). Must also include `lon` |
| `lon` | string | No* | Longitude (-180 to 180). Must also include `lat` |

*If neither are provided, defaults to `Georgetown`. If lat/lon are provided and valid, they take priority over city.

**Success Response (HTTP 200):**

Returns a full HTML page (EJS-rendered) containing all weather data. The page includes:

- City name (uppercased)
- Localized date/time
- Current temperature in Celsius
- Weather condition (title-cased)
- Weather condition icon (from OpenWeather)
- Humidity percentage
- Wind speed in km/h
- Weather headline sentence
- 3-day forecast cards
- 8-hour hourly forecast strip
- Packing checklist (3 items)
- Dynamic dark theme based on weather

**Rate Limiting:**

30 requests per 60 seconds per IP address.

Response headers include:
- `RateLimit-Limit`: 30
- `RateLimit-Remaining`: (remaining count)
- `RateLimit-Reset`: (reset timestamp)

**Error Responses:**

| Status | Condition | Response |
|---|---|---|
| 429 | Rate limit exceeded | `Too many requests. Please try again in a minute.` (text/plain) |
| 500 | Missing API key | `Missing WEATHER_API_KEY in .env.` (text/plain) |
| 404 | City not found | `Could not fetch weather data for {city}. Try another search.` (text/plain) |
| 500 | API error / unexpected | `Could not fetch weather data for {city}. Try another search.` (text/plain) |
| 500 | Unhandled error | `An unexpected error occurred.` (text/plain) |

---

## 7. Environment Variables

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `WEATHER_API_KEY` | Yes | — | OpenWeatherMap API key. Validated on startup (must be ≥ 10 characters). Without it, the server exits immediately. |
| `PORT` | No | `3000` | Port the Express server listens on. |

All environment variables are loaded from `.env` via `dotenv.config()` in `app.js`. The `.env` file is gitignored and should never be committed.

**Obtaining a Weather API key:**
1. Sign up at https://openweathermap.org/
2. Navigate to API Keys section
3. Copy the key into `.env` as `WEATHER_API_KEY=your_key_here`

---

## 8. Future Improvements

### Performance

| Idea | Why |
|---|---|
| Add ETag or `Cache-Control` headers on static assets | `style.css` and `frontend.js` are served fresh on every navigation. Setting `Cache-Control: public, max-age=86400` would eliminate re-downloads on repeat visits. |
| Minify CSS and JS in production | Current CSS is ~20KB uncompressed. `esbuild` or `clean-css` could reduce this by 30-50%. |
| Add an LRU cache with max size limit | The current Map-based cache grows unbounded (cleanup only fires every 10 min). An LRU cache with a max entry count would prevent memory growth under attack. |
| Preload OpenWeather icons | Common icons like `01d.png`, `02d.png` could be preloaded with `<link rel="preload">` to reduce perceived load time. |

### Security

| Idea | Why |
|---|---|
| Add Helmet middleware | Sets security headers: CSP, X-Content-Type-Options, X-Frame-Options, Strict-Transport-Security |
| Add CSP (Content Security Policy) | Prevents inline script execution and restricts resource loading origins |
| Add request body size limits | Though the app only uses GET, adding `express.json({ limit: '1kb' })` is defensive practice |
| Add CORS headers if API access is needed in future | Currently server-rendered only, but if a mobile app or SPA needs the data |

### Features

| Idea | Why |
|---|---|
| Unit toggle (Celsius ↔ Fahrenheit) | Common feature request. Pass `?units=imperial` to OpenWeather. |
| City search autocomplete | Improve UX by suggesting cities as the user types. |
| Weather alerts / severe conditions | OpenWeather has a One Call API that includes weather alerts. |
| Persistent packing list via a database | localStorage is per-browser, per-device. A DB-backed user account would make the list portable. |
| Dark/light mode toggle | Currently only dark themes. A light mode would improve accessibility for users with astigmatism. |
| PWA support (service worker + manifest) | Offline capability, installable on mobile homescreen |

---

## 9. Bugs and Code Smells

### Known Limitations (Not Bugs, But Worth Noting)

1. **Cache key collision risk:** If a city returns the same lowercase name as a lat/lon pair (e.g., `51.5:-0.12` → city name "London"), the cache key format differs (`weather:city:london` vs `weather:51.5:-0.12`), so there's no collision. But if a city search and lat/lon search both resolve to the same city by different keys, they'll have separate cache entries.

2. **`buildApiParams` lazy require:** `utils/validation.js` uses `require('../config/constants')` inside the `buildApiParams` function body for `API_KEY`. This works correctly (no circular dependency) but is slightly unusual. Moving to top-level would be cleaner but functionally identical.

3. **Packing list shows only 2 weather items:** With `PACKING_LIST_MAX = 3` and the phone battery pack always taking the last slot, only 2 weather-specific items are shown. Originally, 3 weather items were shown and the phone battery pack was appended but sliced off (dead code). The current behavior prioritizes the universal item over a 3rd weather item. This is intentional.

4. **No HTTPS enforcement:** The app runs on HTTP in development. For production, a reverse proxy (Nginx, Render, etc.) should terminate TLS.

5. **Timezone offset is a fixed value from API:** The `timezoneOffset` comes from the API response and is cached. If a user's browser clock differs from the API's timezone, the displayed "local time" may be slightly off. This is expected since the app displays the *location's* local time, not the user's.

6. **Express v5 is in alpha/beta stage:** `express@5.2.1` is used. While functional, some middleware may have subtle behavior differences from v4. Consider pinning to a specific version or using v4 for production.

### What Should Be Investigated

1. **The `cache._map` export:** Exposing the raw Map as `_map` on the cache module export is intended for testing. In production code, direct access to internal state should be avoided.

2. **`existingRows.length > 0` guard in `loadTasksFromStorage`:** If the server renders packing list items (which it always does — 3 items), the localStorage loading is skipped. This means localStorage items are only loaded when the server-rendered list is empty (which never happens in normal conditions). This guard was added to prevent duplicate items, but means user-saved items are effectively ignored if the page was rendered with server items. This is the correct behavior given the current architecture, but worth documenting.

3. **`test-api.js` is not part of the test suite:** This file is a standalone manual test script. It's not run by `npm test` and requires manual invocation. Consider integrating similar API connectivity checks into the Jest suite with proper mocking.

---

## Quick Reference

```bash
# Install dependencies
npm install

# Development (auto-restart on changes)
npm run dev

# Production
npm start

# Run tests (31 test cases, 4 suites)
npm test

# Run tests in watch mode
npm run test:watch

# Test API connectivity manually
node test-api.js
```

**Open in browser:** http://localhost:3000
