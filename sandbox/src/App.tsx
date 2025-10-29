import React, { useState } from "react";

// Define types for API responses
interface Coordinates {
  lat: string;
  lon: string;
}

interface WeatherData {
  temperature: number;
  weathercode: number;
  windspeed: number;
}

function App(): JSX.Element {
  const [city, setCity] = useState<string>("");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  // Get coordinates from city name
  const getCoordinates = async (cityName: string): Promise<Coordinates> => {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
        cityName
      )}`
    );
    const data: any[] = await response.json();
    if (data.length === 0) throw new Error("City not found");
    return { lat: data[0].lat, lon: data[0].lon };
  };

  // Get weather data from Open-Meteo API
  const getWeather = async (lat: string, lon: string): Promise<WeatherData> => {
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`
    );
    const data: { current_weather: WeatherData } = await response.json();
    return data.current_weather;
  };

  // Map weather codes to descriptions
  const getWeatherDescription = (code: number): string => {
    const descriptions: Record<number, string> = {
      0: "Clear sky",
      1: "Mainly clear",
      2: "Partly cloudy",
      3: "Overcast",
      45: "Fog",
      48: "Depositing rime fog",
      51: "Light drizzle",
      53: "Moderate drizzle",
      55: "Dense drizzle",
      56: "Light freezing drizzle",
      57: "Dense freezing drizzle",
      61: "Slight rain",
      63: "Moderate rain",
      65: "Heavy rain",
      66: "Light freezing rain",
      67: "Heavy freezing rain",
      71: "Slight snow fall",
      73: "Moderate snow fall",
      75: "Heavy snow fall",
      77: "Snow grains",
      80: "Slight rain showers",
      81: "Moderate rain showers",
      82: "Violent rain showers",
      85: "Slight snow showers",
      86: "Heavy snow showers",
      95: "Thunderstorm",
      96: "Thunderstorm with slight hail",
      99: "Thunderstorm with heavy hail",
    };
    return descriptions[code] || "Unknown";
  };

  // Handle form submit
  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ): Promise<void> => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setWeather(null);
    try {
      const { lat, lon } = await getCoordinates(city);
      const weatherData = await getWeather(lat, lon);
      setWeather(weatherData);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 via-cyan-400 to-indigo-500 flex items-center justify-center p-4 font-sans">
      <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-2xl p-8 w-full max-w-md transition-transform transform hover:scale-[1.02]">
        {/* App Header */}
        <div className="flex flex-col items-center mb-6">
          <img
            src="https://cdn-icons-png.flaticon.com/512/1163/1163624.png"
            alt="Weather Logo"
            className="w-20 h-20 mb-3"
          />
          <h1 className="text-4xl font-extrabold text-blue-700 drop-shadow-md">
            WeatherNow
          </h1>
          <p className="text-gray-600 mt-1 text-sm">
            Get instant weather updates 🌦️
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mb-4">
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Enter city name (e.g., New York)"
            className="w-full p-3 border border-gray-300 rounded-lg mb-3 text-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            required
          />
          <button
            type="submit"
            className="w-full bg-blue-600 text-white p-3 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-all"
            disabled={loading}
          >
            {loading ? "Fetching Weather..." : "Get Weather"}
          </button>
        </form>

        {/* Error */}
        {error && (
          <p className="text-red-600 text-center text-sm mb-2">{error}</p>
        )}

        {/* Weather Result */}
        {weather && (
          <div className="text-center mt-6">
            <h2 className="text-2xl font-bold text-blue-700 mb-2">
              {city.toUpperCase()}
            </h2>
            <p className="text-5xl font-extrabold text-indigo-600 drop-shadow-md">
              {weather.temperature}°C
            </p>
            <p className="text-gray-700 text-lg mt-2">
              {getWeatherDescription(weather.weathercode)}
            </p>
            <p className="text-gray-600 text-sm mt-1">
              💨 Wind Speed: {weather.windspeed} km/h
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
