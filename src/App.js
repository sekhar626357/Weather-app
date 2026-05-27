import React, { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API_KEY = "d0b84ac53dc7948e744f669b1a77c781";

function App() {
  const [city, setCity] = useState("Bangalore");
  const [input, setInput] = useState("");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [darkMode, setDarkMode] = useState(false);
  const [time, setTime] = useState(new Date());

  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  /* LIVE CLOCK */
  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  /* FETCH WEATHER */
  const fetchWeather = async (cityName) => {
    try {
      const weatherURL = `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&units=metric&appid=${API_KEY}`;
      const forecastURL = `https://api.openweathermap.org/data/2.5/forecast?q=${cityName}&units=metric&appid=${API_KEY}`;

      const weatherRes = await axios.get(weatherURL);
      const forecastRes = await axios.get(forecastURL);

      setWeather(weatherRes.data);

      const dailyForecast = forecastRes.data.list.filter((item) =>
        item.dt_txt.includes("12:00:00"),
      );

      setForecast(dailyForecast);
    } catch (err) {
      alert("City not found");
    }
  };

  /* CURRENT LOCATION */
  const getCurrentLocationWeather = () => {
    navigator.geolocation.getCurrentPosition(async (position) => {
      const { latitude, longitude } = position.coords;

      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&units=metric&appid=${API_KEY}`;

      const res = await axios.get(url);

      setCity(res.data.name);
      fetchWeather(res.data.name);
    });
  };

  /* INITIAL LOAD */
  useEffect(() => {
    fetchWeather(city);
  }, []);

  /* SEARCH */
  const handleSearch = () => {
    if (input.trim() !== "") {
      setCity(input);
      fetchWeather(input);
      setShowSuggestions(false);
    }
  };

  /* AUTO SUGGESTIONS (DEBOUNCE) */
  useEffect(() => {
    if (input.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const delay = setTimeout(() => {
      fetchSuggestions(input);
    }, 400);

    return () => clearTimeout(delay);
  }, [input]);

  const fetchSuggestions = async (query) => {
    try {
      const url = `https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=5&appid=${API_KEY}`;
      const res = await axios.get(url);
      setSuggestions(res.data);
      setShowSuggestions(true);
    } catch (err) {
      console.log(err);
    }
  };

  /* BACKGROUND */
  const getBackgroundClass = () => {
    if (!weather) return "default";

    const condition = weather.weather[0].main.toLowerCase();

    if (condition.includes("cloud")) return "clouds";
    if (condition.includes("rain")) return "rain";
    if (condition.includes("clear")) return "clear";
    if (condition.includes("snow")) return "snow";

    return "default";
  };

  return (
    <div className={`app ${getBackgroundClass()} ${darkMode ? "dark" : ""}`}>
      <div className="overlay">
        {/* TOP BAR */}
        <div className="top-bar">
          <h1>🌤 Weather Dashboard</h1>

          <button className="dark-btn" onClick={() => setDarkMode(!darkMode)}>
            {darkMode ? "☀ Light" : "🌙 Dark"}
          </button>
        </div>

        {/* SEARCH */}
        <div className="search-bar">
          <div className="search-wrapper">
            <input
              type="text"
              placeholder="Search city..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onFocus={() => setShowSuggestions(true)}
            />

            {/* SUGGESTIONS */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="suggestions-box">
                {suggestions.map((item, index) => (
                  <div
                    key={index}
                    className="suggestion-item"
                    onClick={() => {
                      setInput(item.name);
                      setCity(item.name);
                      fetchWeather(item.name);
                      setShowSuggestions(false);
                    }}
                  >
                    📍 {item.name}, {item.country}
                  </div>
                ))}
              </div>
            )}
          </div>

          <button onClick={handleSearch}>🔍 Search</button>
          <button onClick={getCurrentLocationWeather}>📍 Location</button>
        </div>

        {/* TIME */}
        <div className="time-box">
          <h2>{time.toLocaleTimeString()}</h2>
          <p>{time.toDateString()}</p>
        </div>

        {/* WEATHER CARD */}
        {weather && (
          <div className="weather-card">
            <h2>
              📍 {weather.name}, {weather.sys.country}
            </h2>

            <img
              src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@4x.png`}
              alt="weather"
            />

            <h1>{Math.round(weather.main.temp)}°C</h1>

            <p className="desc">
              {weather.weather[0].main} • {weather.weather[0].description}
            </p>

            <div className="details">
              <div className="detail-box">
                <span>🌡 Temp</span>
                <h3>{weather.main.temp}°C</h3>
              </div>

              <div className="detail-box">
                <span>🤒 Feels</span>
                <h3>{weather.main.feels_like}°C</h3>
              </div>

              <div className="detail-box">
                <span>💧 Humidity</span>
                <h3>{weather.main.humidity}%</h3>
              </div>

              <div className="detail-box">
                <span>🌬 Wind</span>
                <h3>{weather.wind.speed} m/s</h3>
              </div>

              <div className="detail-box">
                <span>🧭 Pressure</span>
                <h3>{weather.main.pressure} hPa</h3>
              </div>

              <div className="detail-box">
                <span>👀 Visibility</span>
                <h3>{weather.visibility / 1000} km</h3>
              </div>

              <div className="detail-box">
                <span>☁ Clouds</span>
                <h3>{weather.clouds.all}%</h3>
              </div>

              <div className="detail-box">
                <span>🌅 Sunrise</span>
                <h3>
                  {new Date(weather.sys.sunrise * 1000).toLocaleTimeString()}
                </h3>
              </div>

              <div className="detail-box">
                <span>🌇 Sunset</span>
                <h3>
                  {new Date(weather.sys.sunset * 1000).toLocaleTimeString()}
                </h3>
              </div>

              <div className="detail-box">
                <span>📍 Lat</span>
                <h3>{weather.coord.lat}</h3>
              </div>

              <div className="detail-box">
                <span>📍 Lon</span>
                <h3>{weather.coord.lon}</h3>
              </div>

              <div className="detail-box">
                <span>🕒 Timezone</span>
                <h3>UTC {weather.timezone / 3600}</h3>
              </div>
            </div>
          </div>
        )}

        {/* FORECAST */}
        <div className="forecast-section">
          <h2>📅 5-Day Forecast</h2>

          <div className="forecast-container">
            {forecast.map((item, index) => (
              <div className="forecast-card" key={index}>
                <h3>
                  {new Date(item.dt_txt).toLocaleDateString("en-US", {
                    weekday: "short",
                  })}
                </h3>

                <img
                  src={`https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`}
                  alt=""
                />

                <p>{Math.round(item.main.temp)}°C</p>

                <small>{item.weather[0].description}</small>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
