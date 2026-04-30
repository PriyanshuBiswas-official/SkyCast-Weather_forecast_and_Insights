import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, MapPin, Droplets, Wind, Thermometer, Cloud, Sun, CloudRain, Zap, Snowflake } from 'lucide-react';
import './index.css';

// const API_KEY = 'b0b8a89df9338cd9eb0ad5a2a754dbf3'; 
const API_KEY = 'YOUR_OPENWEATHER_API_KEY'; // User should replace this

const App = () => {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [background, setBackground] = useState('/clips/clearSky_day.mp4');

  const weatherVideos = {
    Clear: {
      day: '/clips/clearSky_day.mp4',
      night: '/clips/clearSky_night.mp4'
    },
    Clouds: '/clips/cloudy.mp4',
    Rain: '/clips/rain.mp4',
    Drizzle: '/clips/rain.mp4',
    Thunderstorm: '/clips/thunderstorm.mp4',
    Snow: {
      day: '/clips/snow_day.mp4',
      night: '/clips/snow_night.mp4'
    },
    Default: '/clips/cloudy.mp4'
  };

  const getBackground = (condition, icon) => {
    const isNight = icon.includes('n');
    const mapping = weatherVideos[condition] || weatherVideos.Default;

    if (typeof mapping === 'object') {
      return isNight ? mapping.night : mapping.day;
    }
    return mapping;
  };

  const fetchWeather = async (searchCity) => {
    if (!searchCity) return;

    setLoading(true);
    setError('');

    try {
      // If API_KEY is placeholder, use mock data for demo
      if (API_KEY === 'YOUR_OPENWEATHER_API_KEY') {
        setTimeout(() => {
          const mockData = getMockData(searchCity);
          setWeather(mockData);
          setBackground(getBackground(mockData.weather[0].main, mockData.weather[0].icon));
          setLoading(false);
        }, 1000);
        return;
      }

      const response = await axios.get(
        `https://api.openweathermap.org/data/2.5/weather?q=${searchCity}&units=metric&appid=${API_KEY}`
      );

      setWeather(response.data);
      setBackground(getBackground(response.data.weather[0].main, response.data.weather[0].icon));
    } catch (err) {
      console.error('Weather API Error:', err);
      if (err.response) {
        if (err.response.status === 401) {
          setError('Invalid API Key. Please check your OpenWeatherMap key.');
        } else if (err.response.status === 404) {
          setError('City not found. Please check the spelling.');
        } else {
          setError('An error occurred. Please try again later.');
        }
      } else {
        setError('Network error. Please check your connection.');
      }
    } finally {
      if (API_KEY !== 'YOUR_OPENWEATHER_API_KEY') setLoading(false);
    }
  };

  const getMockData = (cityName) => {
    const conditions = ['Clear', 'Clouds', 'Rain', 'Thunderstorm', 'Snow'];
    const icons = ['01d', '02d', '10d', '11d', '13d', '01n', '13n'];
    const randomIndex = Math.floor(Math.random() * conditions.length);
    const randomIcon = icons[Math.floor(Math.random() * icons.length)];

    return {
      name: cityName.charAt(0).toUpperCase() + cityName.slice(1),
      main: {
        temp: Math.floor(Math.random() * 35),
        humidity: Math.floor(Math.random() * 100),
        feels_like: Math.floor(Math.random() * 35),
      },
      wind: {
        speed: (Math.random() * 15).toFixed(1),
      },
      weather: [{
        main: conditions[randomIndex],
        description: `scattered ${conditions[randomIndex].toLowerCase()}`,
        icon: randomIcon
      }],
      dt: Math.floor(Date.now() / 1000)
    };
  };

  useEffect(() => {
    fetchWeather('London');
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchWeather(city);
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
  };

  return (
    <div className="app-container">
      <video
        key={background}
        autoPlay
        loop
        muted
        playsInline
        className="video-background"
      >
        <source src={background} type="video/mp4" />
      </video>
      <div className="video-overlay"></div>

      <div className="weather-card">
        <form onSubmit={handleSearch} className="search-container">
          <input
            type="text"
            placeholder="Search city..."
            className="search-input"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
          <button type="submit" className="search-button">
            <Search size={20} />
          </button>
        </form>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
            <div className="loading-spinner"></div>
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', color: '#ff6b6b', padding: '20px' }}>
            {error}
          </div>
        ) : weather ? (
          <div className="weather-info">
            <div className="location-name">
              <MapPin size={24} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
              {weather.name}
            </div>
            <div className="weather-date">{formatDate(weather.dt)}</div>

            <div className="temp-container">
              <span className="temperature">{Math.round(weather.main.temp)}</span>
              <span className="temp-unit">°C</span>
            </div>

            <div className="condition-text">
              {weather.weather[0].description}
            </div>

            <div className="details-grid">
              <div className="detail-item">
                <Thermometer className="detail-icon" size={20} />
                <span className="detail-label">Feels Like</span>
                <span className="detail-value">{Math.round(weather.main.feels_like)}°C</span>
              </div>
              <div className="detail-item">
                <Droplets className="detail-icon" size={20} />
                <span className="detail-label">Humidity</span>
                <span className="detail-value">{weather.main.humidity}%</span>
              </div>
              <div className="detail-item">
                <Wind className="detail-icon" size={20} />
                <span className="detail-label">Wind Speed</span>
                <span className="detail-value">{weather.wind.speed} km/h</span>
              </div>
              <div className="detail-item">
                <Cloud className="detail-icon" size={20} />
                <span className="detail-label">Condition</span>
                <span className="detail-value">{weather.weather[0].main}</span>
              </div>
            </div>
          </div>
        ) : null}

        {API_KEY === 'YOUR_OPENWEATHER_API_KEY' && (
          <div style={{
            marginTop: '20px',
            fontSize: '0.7rem',
            color: 'rgba(255,255,255,0.4)',
            textAlign: 'center'
          }}>
            Demo Mode: Using mock data. Add API Key to App.jsx for real data.
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
