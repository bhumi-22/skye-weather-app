import { motion } from 'framer-motion';
import { FiDroplet, FiWind, FiEye, FiThermometer, FiCompass } from 'react-icons/fi';

const weatherIcons = {
  Clear: '☀️',
  Clouds: '☁️',
  Rain: '🌧️',
  Drizzle: '🌦️',
  Thunderstorm: '⛈️',
  Snow: '❄️',
  Mist: '🌫️',
  Fog: '🌫️',
  Haze: '🌫️',
  Smoke: '🌫️',
  Dust: '🌪️',
  Sand: '🌪️',
  Tornado: '🌪️',
};

function WeatherCard({ weather }) {
  if (!weather) return null;

  return (
    <motion.section className="weather-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <div className="weather-top">
        <div>
          <div className="meta-pill">{weather.city}, {weather.country}</div>
          <h2 style={{ margin: '8px 0 4px' }}>{weather.city}</h2>
          <p style={{ margin: 0, color: '#9db3d2' }}>{weather.date}</p>
        </div>
        <div className="meta-pill">{weather.description}</div>
      </div>

      <div className="weather-main">
        <div className="weather-icon">{weatherIcons[weather.main] || '🌡️'}</div>
        <div className="temp-block">
          <div className="temp-main">{Math.round(weather.temp)}°C</div>
          <div className="feels-like">Feels like {Math.round(weather.feelsLike)}°C</div>
        </div>
      </div>

      <div className="weather-grid">
        <div className="stat-card">
          <div className="stat-label"><FiDroplet /> Humidity</div>
          <div className="stat-value">{weather.humidity}%</div>
        </div>
        <div className="stat-card">
          <div className="stat-label"><FiWind /> Wind</div>
          <div className="stat-value">{weather.wind} km/h</div>
        </div>
        <div className="stat-card">
          <div className="stat-label"><FiEye /> Visibility</div>
          <div className="stat-value">{weather.visibility} km</div>
        </div>
        <div className="stat-card">
          <div className="stat-label"><FiThermometer /> Pressure</div>
          <div className="stat-value">{weather.pressure} hPa</div>
        </div>
      </div>

      <div className="weather-grid">
        <div className="stat-card">
          <div className="stat-label"><FiCompass /> Min</div>
          <div className="stat-value">{Math.round(weather.tempMin)}°C</div>
        </div>
        <div className="stat-card">
          <div className="stat-label"><FiCompass /> Max</div>
          <div className="stat-value">{Math.round(weather.tempMax)}°C</div>
        </div>
        <div className="stat-card">
          <div className="stat-label"><FiCompass /> Sunrise</div>
          <div className="stat-value">{weather.sunrise}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label"><FiCompass /> Sunset</div>
          <div className="stat-value">{weather.sunset}</div>
        </div>
      </div>
    </motion.section>
  );
}

export default WeatherCard;
