const API_KEY = '63078b75a6bc9a58c880fc52eefeae25';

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

function getTimeLabel(timestamp, timezoneOffset) {
  const date = new Date((timestamp + timezoneOffset) * 1000);
  return date.toLocaleTimeString('en-US', { hour: 'numeric' });
}

function formatDate(timestamp, timezoneOffset) {
  const date = new Date((timestamp + timezoneOffset) * 1000);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function formatTime(timestamp, timezoneOffset) {
  const date = new Date((timestamp + timezoneOffset) * 1000);
  return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

async function getWeatherDataByCity(city) {
  const response = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`,
  );

  if (!response.ok) {
    throw new Error('City not found. Please try another place.');
  }

  const current = await response.json();
  const forecastResponse = await fetch(
    `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`,
  );

  if (!forecastResponse.ok) {
    throw new Error('Unable to load forecast data.');
  }

  const forecastData = await forecastResponse.json();

  return {
    current: {
      city: current.name,
      country: current.sys.country,
      temp: current.main.temp,
      feelsLike: current.main.feels_like,
      description: current.weather[0].description,
      main: current.weather[0].main,
      humidity: current.main.humidity,
      wind: Math.round(current.wind.speed * 3.6),
      visibility: (current.visibility / 1000).toFixed(1),
      pressure: current.main.pressure,
      tempMin: current.main.temp_min,
      tempMax: current.main.temp_max,
      sunrise: formatTime(current.sys.sunrise, current.timezone),
      sunset: formatTime(current.sys.sunset, current.timezone),
      date: formatDate(current.dt, current.timezone),
    },
    forecast: {
      hourly: forecastData.list.slice(0, 6).map((item) => ({
        time: getTimeLabel(item.dt, current.timezone),
        icon: weatherIcons[item.weather[0].main] || '🌡️',
        temp: item.main.temp,
      })),
      daily: forecastData.list.filter((_, index) => index % 8 === 0).slice(0, 5).map((item) => ({
        day: new Date(item.dt * 1000).toLocaleDateString('en-US', { weekday: 'short' }),
        icon: weatherIcons[item.weather[0].main] || '🌡️',
        temp: item.main.temp,
      })),
    },
  };
}

async function getWeatherDataByLocation(lat, lon) {
  const response = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`,
  );

  if (!response.ok) {
    throw new Error('Unable to read your location weather.');
  }

  const current = await response.json();
  const forecastResponse = await fetch(
    `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`,
  );

  if (!forecastResponse.ok) {
    throw new Error('Unable to load forecast data.');
  }

  const forecastData = await forecastResponse.json();

  return {
    current: {
      city: current.name,
      country: current.sys.country,
      temp: current.main.temp,
      feelsLike: current.main.feels_like,
      description: current.weather[0].description,
      main: current.weather[0].main,
      humidity: current.main.humidity,
      wind: Math.round(current.wind.speed * 3.6),
      visibility: (current.visibility / 1000).toFixed(1),
      pressure: current.main.pressure,
      tempMin: current.main.temp_min,
      tempMax: current.main.temp_max,
      sunrise: formatTime(current.sys.sunrise, current.timezone),
      sunset: formatTime(current.sys.sunset, current.timezone),
      date: formatDate(current.dt, current.timezone),
    },
    forecast: {
      hourly: forecastData.list.slice(0, 6).map((item) => ({
        time: getTimeLabel(item.dt, current.timezone),
        icon: weatherIcons[item.weather[0].main] || '🌡️',
        temp: item.main.temp,
      })),
      daily: forecastData.list.filter((_, index) => index % 8 === 0).slice(0, 5).map((item) => ({
        day: new Date(item.dt * 1000).toLocaleDateString('en-US', { weekday: 'short' }),
        icon: weatherIcons[item.weather[0].main] || '🌡️',
        temp: item.main.temp,
      })),
    },
  };
}

export { getWeatherDataByCity, getWeatherDataByLocation };
