import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import SearchBar from './components/SearchBar';
import WeatherCard from './components/WeatherCard';
import ForecastSection from './components/ForecastSection';
import RecentSearches from './components/RecentSearches';
import AssistantPanel from './components/AssistantPanel';
import { getWeatherDataByCity, getWeatherDataByLocation } from './services/weatherService';
import { generateAssistantResponse, createAssistantPayload } from './services/assistantService';

function App() {
  const [query, setQuery] = useState('London');
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState({ hourly: [], daily: [] });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [recentSearches, setRecentSearches] = useState(() => {
    if (typeof window === 'undefined') return [];
    return JSON.parse(localStorage.getItem('skye_recent') || '[]');
  });
  const [assistantInput, setAssistantInput] = useState('');
  const [assistantMessage, setAssistantMessage] = useState(
    'Ask me about outfits, plans, or today’s weather.',
  );

  const addRecentSearch = (city) => {
    if (!city) return;
    const next = [city, ...recentSearches.filter((item) => item.toLowerCase() !== city.toLowerCase())].slice(0, 6);
    setRecentSearches(next);
    localStorage.setItem('skye_recent', JSON.stringify(next));
  };

  const removeRecentSearch = (city) => {
    const next = recentSearches.filter((item) => item.toLowerCase() !== city.toLowerCase());
    setRecentSearches(next);
    localStorage.setItem('skye_recent', JSON.stringify(next));
  };

  const updateAssistant = (weatherData, prompt = 'summary') => {
    const response = generateAssistantResponse(weatherData, prompt);
    setAssistantMessage(response);
  };

  const loadWeather = async (city) => {
    if (!city) return;
    setIsLoading(true);
    setError('');

    try {
      const data = await getWeatherDataByCity(city);
      setWeather(data.current);
      setForecast(data.forecast);
      setQuery(data.current.city);
      addRecentSearch(data.current.city);
      updateAssistant(data.current, 'summary');
    } catch (err) {
      setError(err.message || 'Unable to fetch weather details.');
      setWeather(null);
    } finally {
      setIsLoading(false);
    }
  };

  const loadLocationWeather = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported in this browser.');
      return;
    }

    const isSecureContext = window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    if (!isSecureContext) {
      setError('Location access requires HTTPS or localhost. Run this app with `npm run dev` and open it from localhost.');
      return;
    }

    setIsLoading(true);
    setError('');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const data = await getWeatherDataByLocation(position.coords.latitude, position.coords.longitude);
          setWeather(data.current);
          setForecast(data.forecast);
          setQuery(data.current.city);
          addRecentSearch(data.current.city);
          updateAssistant(data.current, 'summary');
        } catch (err) {
          setError(err.message || 'Unable to fetch weather for your location.');
        } finally {
          setIsLoading(false);
        }
      },
      (locationError) => {
        const errorMessage =
          locationError.code === 1
            ? 'Location permission denied. Allow location access or search manually.'
            : locationError.code === 2
            ? 'Unable to retrieve your location. Try again or use the search box.'
            : locationError.code === 3
            ? 'Location request timed out. Try again.'
            : 'Unable to fetch location. Use the search field instead.';

        setError(errorMessage);
        setIsLoading(false);
      },
      { timeout: 10000 },
    );
  };

  useEffect(() => {
    loadWeather(query);
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!query.trim()) return;
    loadWeather(query.trim());
  };

  const handleAssistantSubmit = (event) => {
    event.preventDefault();
    const prompt = assistantInput.trim();
    if (!prompt) return;

    const payload = createAssistantPayload(weather, prompt);
    console.log('Assistant payload', payload);
    setAssistantMessage(generateAssistantResponse(weather, prompt));
    setAssistantInput('');
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <div className="topbar-brand">Skye</div>
          <p className="topbar-tagline">A polished weather dashboard built for your next software portfolio.</p>
        </div>
        <div className="topbar-meta">React · Vite · Framer Motion · OpenWeatherMap</div>
      </header>

      <div className="dashboard-shell">
        <main className="dashboard-main">
          <motion.div className="hero-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div>
              <p className="eyebrow">Weather intelligence</p>
              <h1>Real-time insights with a polished portfolio-ready interface.</h1>
              <p className="hero-copy">
                Track live weather, review forecasts, and ask Skye for practical outfit and travel guidance with confidence.
              </p>
            </div>
          </motion.div>

          <SearchBar
            query={query}
            onQueryChange={setQuery}
            onSubmit={handleSubmit}
            onUseLocation={loadLocationWeather}
          />

          {error ? <div className="error-banner">{error}</div> : null}

          {isLoading ? (
            <div className="loading-shell">
              <div className="loading-ring" />
              <p>Gathering the latest conditions...</p>
            </div>
          ) : null}

          {weather ? (
            <>
              <WeatherCard weather={weather} />
              <ForecastSection hourly={forecast.hourly} daily={forecast.daily} />
              <RecentSearches
                searches={recentSearches}
                onSelect={(city) => loadWeather(city)}
                onRemove={(city) => removeRecentSearch(city)}
              />
            </>
          ) : null}
        </main>

        <aside className="assistant-sidebar">
          <AssistantPanel
            value={assistantInput}
            onChange={setAssistantInput}
            onSubmit={handleAssistantSubmit}
            message={assistantMessage}
          />
        </aside>
      </div>
    </div>
  );
}

export default App;
