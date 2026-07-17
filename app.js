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

    try {
        // 1. Fetch live current weather
        const response = await axios.get(url);
        const liveData = response.data;

        // 2. Build the final data object for EJS
        const weatherData = {
            themeClass: liveData.main.temp < 20 ? 'theme-rainy' : 'theme-sunny',
            city: liveData.name,
            temp: Math.round(liveData.main.temp), // Round to a clean number
            condition: liveData.weather[0].main,
            headline: "It's a perfect evening for an outdoor run. Grab your light jacket.",
            packingList: [
                'Bring an Umbrella', 
                'Waterproof shell layer', 
                'Water-resistant ANC earbuds'
            ],
            // Hardcoded 3-day mock data until we upgrade the API tier later
            forecast: [
                { day: 'Wed', icon: '☀️', high: 22, low: 14 },
                { day: 'Thu', icon: '☁️', high: 21, low: 13 },
                { day: 'Fri', icon: '🌧️', high: 11, low: 14 }
            ]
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