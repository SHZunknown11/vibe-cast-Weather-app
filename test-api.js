require('dotenv').config();
const axios = require('axios');

const API_KEY = process.env.WEATHER_API_KEY;
const city = "Chandigarh"; // testing with Chandigarh!

// Clean OpenWeatherMap syntax with units=metric
const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`;

async function testWeatherAPI() {
    console.log("-----------------------------------------");
    console.log("Target URL:", url);
    console.log("-----------------------------------------");

    try {
        console.log("Sending request to OpenWeatherMap...");
        const response = await axios.get(url);
        const data = response.data;
        
        console.log("\n✅ SUCCESS! Connected to OpenWeatherMap successfully.");
        console.log("=========================================");
        console.log(`City: ${data.name}, Country: ${data.sys?.country || 'IN'}`);
        console.log(`Current Temp: ${data.main.temp}°C`);
        console.log(`Humidity: ${data.main.humidity}%`);
        console.log(`Condition: ${data.weather[0].main} (${data.weather[0].description})`);
        console.log("=========================================");
        
    } catch (error) {
        console.error("\n❌ API Connection Failed!");
        if (error.response) {
            console.error(`Status Code: ${error.response.status}`);
            console.error("Error Message:", error.response.data.message);
        } else {
            console.error("Error Details:", error.message);
        }
    }
}

testWeatherAPI();