# Vibe.cast Weather App

A modern weather dashboard built with Node.js, Express, EJS, and the OpenWeather API. The app delivers live weather conditions, a short forecast, and a packing checklist in a clean, minimalist interface.

## Overview

Vibe.cast is a small full-stack weather application designed to help users quickly understand current weather conditions and plan for the day ahead. It combines live weather data with a simple interactive to-do list for essentials such as umbrellas, layers, and earbuds.

Users can search for a city and view:
- current temperature and weather condition
- humidity and wind speed
- a dynamic headline tailored to the weather
- a short 3-day forecast
- an hourly forecast strip for the next few time slots
- a packing checklist with add, edit, and delete interactions

## Features

- Live weather lookup using OpenWeather API
- Search by city name
- Dynamic theme switching based on weather conditions
- Weather-sensitive headline generator
- Forecast cards for the next three days
- Hourly forecast strip for the upcoming hours
- Responsive layout for desktop and smaller screens
- Interactive packing list with CRUD-style UI behavior

## Tech Stack

- Node.js
- Express.js
- EJS templating
- Axios for API requests
- dotenv for environment configuration
- OpenWeatherMap API

## Project Structure

```text
vibe-cast-Weather-app/
├── app.js                 # Express app: middleware, routes, error handling
├── cache.js               # In-memory cache for API responses
├── config/constants.js    # Port, API key, default city
├── routes/weather.js      # The page route (search with ?city=), rate limited
├── services/              # OpenWeather calls: current weather and forecast
├── utils/                 # Formatting, input validation, weather themes and headlines
├── views/                 # EJS page and header/footer partials
├── public/                # CSS and browser JavaScript (packing list)
├── tests/                 # Jest tests
└── .env.example           # Copy to .env and add your key
```

## Prerequisites

Before running the app, make sure you have the following installed:

- Node.js (recommended: v18+)
- npm
- An OpenWeather API key

## Installation

1. Clone the repository:

```bash
git clone https://github.com/SHZunknown11/vibe-cast-Weather-app.git
cd vibe-cast-Weather-app
```

2. Install dependencies:

```bash
npm install
```

3. Copy `.env.example` to `.env` and add your OpenWeather API key (free from [openweathermap.org](https://openweathermap.org/api)). Never commit `.env`:

```env
WEATHER_API_KEY=your_openweather_api_key_here
PORT=3000
```

## Running the Application

You can run the app in development mode (restarts on changes) with:

```bash
npm run dev
```

Or start it directly with:

```bash
npm start
```

Run the tests with:

```bash
npm test
```

Then open the application in your browser at:

```text
http://localhost:3000
```

## Usage

Once the server is running:

1. Open the home page.
2. Use the search box in the header to look up another city.
3. Review the current weather snapshot, forecast cards, and hourly weather strip.
4. Add or remove items from the packing checklist as needed.

## API Notes

This application uses OpenWeather's current weather endpoint and forecast endpoint:

- Weather endpoint: `https://api.openweathermap.org/data/2.5/weather`
- Forecast endpoint: `https://api.openweathermap.org/data/2.5/forecast`

The app uses metric units (`units=metric`) so temperature values are displayed in Celsius.

## Environment Variables

| Variable | Description |
| --- | --- |
| `WEATHER_API_KEY` | Your OpenWeather API access key |
| `PORT` | Optional server port, defaults to `3000` |

## Notes on Behavior

- The app defaults to `Georgetown` if no city query is provided.
- Forecast entries are mapped into a clean UI structure before being rendered by EJS.
- A fallback is included in case the forecast API does not return enough noon-time entries.
- The heading and theme are generated dynamically from the returned weather condition.

## Future Improvements

Possible enhancements for this project include:

- city search autocomplete
- unit toggle for Celsius and Fahrenheit
- weather alerts or severe condition indicators
- persistent packing list using local storage or a database
- improved accessibility and keyboard support

## License

This project is licensed under the ISC License.

## Author

Built by [Mohammad Taha](https://github.com/SHZunknown11) with Node.js, Express and EJS.
