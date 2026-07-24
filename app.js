require('dotenv').config();
const express = require('express');
const path = require('path');
const compression = require('compression');
const { PORT, API_KEY } = require('./config/constants');
const cache = require('./cache');

const app = express();

app.use(compression());
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', require('./routes/weather'));

app.use((err, req, res, next) => {
    console.error('Unhandled error:', err.message || err);
    res.status(500).type('text/plain').send('An unexpected error occurred.');
});

function validateApiKey() {
    if (!API_KEY) {
        console.error('FATAL: WEATHER_API_KEY is not set in .env');
        process.exit(1);
    }
    if (API_KEY.length < 10) {
        console.error('FATAL: WEATHER_API_KEY appears invalid (too short)');
        process.exit(1);
    }
}

validateApiKey();

app.listen(PORT, () => {
    console.log(`Server is running smoothly on http://localhost:${PORT}`);
});

process.on('SIGTERM', () => {
    cache.clear();
    process.exit(0);
});