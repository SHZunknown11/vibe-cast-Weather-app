require('dotenv').config();
const express = require('express');
const path = require('path');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.WEATHER_API_KEY;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

// MAIN ROUTE: Fetches live data and renders the page
app.get('/', async (req, res) => {
    const city = req.query.city || 'Georgetown'; // Default city if none provided
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`;
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API_KEY}`;
    try {
        // 1. Fetch live current weather
        const response = await axios.get(url);
        const liveData = response.data;

        // 2. Fetch forecast data
        const forecastResponse = await axios.get(forecastUrl);
        const forecastData = forecastResponse.data;

        const hourlyForecast = forecastData.list
            .slice(0, 8)
            .map(item => ({
                time: new Date(item.dt_txt).toLocaleTimeString("en-US", {
                    hour: "numeric",
                    minute: "2-digit",
                    hour12: false
                }),
                temp: Math.round(item.main.temp),
                icon: item.weather[0].icon,
                condition: item.weather[0].main
            }));

        let headline;

        switch (liveData.weather[0].main) {
            case "Rain":
                headline = "Rain is expected today. Don't forget your umbrella.";
                break;
            case "Clear":
                headline = "Clear skies ahead. Great day to be outside.";
                break;
            case "Clouds":
                headline = "Cloudy but pleasant. A light layer should be enough.";
                break;
            case "Thunderstorm":
                headline = "Stormy conditions. Best to stay indoors if possible.";
                break;
            default:
                headline = "Stay prepared for today's weather.";
        }

        // 3. Build the final data object for EJS
        const weatherData = {
            themeClass:
                liveData.weather[0].main === "Rain"
                    ? "theme-rainy"
                    : liveData.main.temp < 20
                        ? "theme-cloudy"
                        : "theme-sunny",
            city: liveData.name,
            temp: Math.round(liveData.main.temp),
            condition: liveData.weather[0].main,
            humidity: liveData.main.humidity,
            windSpeed: Math.round(liveData.wind.speed * 3.6), // km/h
            headline,
            hourlyForecast,
            packingList: [
                "Bring an Umbrella",
                "Waterproof shell layer",
                "Water-resistant ANC earbuds"
            ],
            forecast: (() => {
                const forecast = forecastData.list.filter(item => item.dt_txt.includes("12:00:00"));

                if (forecast.length < 3) {
                    forecast.push(...forecastData.list.filter(item => !item.dt_txt.includes("12:00:00")));
                }

                return forecast.slice(0, 3).map(item => ({
                    dayLongName: new Date(item.dt_txt).toLocaleDateString("en-US", {
                        weekday: "short"
                    }),
                    icon: item.weather[0].icon,
                    tempHigh: Math.round(item.main.temp_max),
                    tempLow: Math.round(item.main.temp_min),
                    condition: item.weather[0].main
                }));
            })()
        };

        // 3. Render the page
        res.render('index', { weatherData: weatherData });

    } catch (error) {
        console.error("API Error:", error.message);
        res.status(500).send("Could not fetch weather data. Try again!");
    }
});

app.listen(PORT, () => {
    console.log(`Server is running smoothly on http://localhost:${PORT}`);
});