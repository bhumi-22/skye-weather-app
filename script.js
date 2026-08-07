
const API_KEY = "63078b75a6bc9a58c880fc52eefeae25";

const weatherIcons = {
  Clear: "☀️",
  Clouds: "☁️",
  Rain: "🌧️",
  Drizzle: "🌦️",
  Thunderstorm: "⛈️",
  Snow: "❄️",
  Mist: "🌫️",
  Fog: "🌫️",
  Haze: "🌫️",
  Smoke: "🌫️",
  Dust: "🌪️",
  Sand: "🌪️",
  Tornado: "🌪️",
};

let recentSearches = JSON.parse(localStorage.getItem("skye_recent") || "[]");
let currentWeatherSnapshot = null;

function renderRecent() {
  const section = document.getElementById("recentSection");
  const chips = document.getElementById("recentChips");

  if (recentSearches.length === 0) {
    section.style.display = "none";
    return;
  }

  section.style.display = "block";

  chips.innerHTML = recentSearches
    .map((c) => `<span class="chip" onclick="searchCity('${c}')">${c}</span>`)
    .join("");
}

function addRecent(city) {
  recentSearches = [
    city,
    ...recentSearches.filter((c) => c.toLowerCase() !== city.toLowerCase()),
  ].slice(0, 6);
  localStorage.setItem("skye_recent", JSON.stringify(recentSearches));
  renderRecent();
}

function searchCity(city) {
  document.getElementById("cityInput").value = city;
  fetchWeather();
}

function formatWeatherSummary() {
  if (!currentWeatherSnapshot) {
    return "Search for a city first so I can help you plan around the weather.";
  }

  const { city, country, temp, feelsLike, desc, humidity, wind, visibility } = currentWeatherSnapshot;
  return `In ${city}, ${country}, it is ${desc.toLowerCase()} with ${Math.round(temp)}°C and feels like ${Math.round(feelsLike)}°C. Humidity is ${humidity}%, wind is ${wind} km/h, and visibility is ${visibility} km.`;
}

function getAgentResponse(prompt) {
  const normalized = (prompt || "").toLowerCase();

  if (!currentWeatherSnapshot) {
    return "Search for a city first so I can help you plan around the weather.";
  }

  if (normalized.includes("wear") || normalized.includes("outfit") || normalized.includes("clothes")) {
    if (currentWeatherSnapshot.temp >= 25) {
      return `A light shirt, shorts, and sunglasses would feel right in ${currentWeatherSnapshot.city} today.`;
    }
    if (currentWeatherSnapshot.temp >= 15) {
      return `A light jacket and comfortable layers would work well in ${currentWeatherSnapshot.city} today.`;
    }
    return `A warm coat, scarf, and boots would be smart in ${currentWeatherSnapshot.city} today.`;
  }

  if (normalized.includes("plan") || normalized.includes("activity") || normalized.includes("outside")) {
    if (currentWeatherSnapshot.desc.includes("rain") || currentWeatherSnapshot.desc.includes("cloud")) {
      return `It looks better for an indoor plan in ${currentWeatherSnapshot.city}, though a compact umbrella would still be handy.`;
    }
    return `The conditions look friendly for a walk, picnic, or outdoor time in ${currentWeatherSnapshot.city}.`;
  }

  return `Skye says: ${formatWeatherSummary()}`;
}

function updateAgentResponse(message) {
  const responseBox = document.getElementById("agentResponse");
  if (responseBox) {
    responseBox.textContent = message;
  }
}

function handleAgentPrompt() {
  const input = document.getElementById("agentPrompt");
  if (!input) return;

  const prompt = input.value.trim();
  if (!prompt) return;

  updateAgentResponse(getAgentResponse(prompt));
  input.value = "";
}

function getDateTime() {
  const now = new Date();
  return (
    now.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    }) +
    "<br>" +
    now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
  );
}

async function fetchWeather() {
  const city = document.getElementById("cityInput").value.trim();
  if (!city) return;

  const error = document.getElementById("errorMsg");
  const loader = document.getElementById("loader");
  const card = document.getElementById("weatherCard");

  error.style.display = "none";
  loader.style.display = "block";
  card.style.display = "none";

  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`,
    );

    if (!res.ok) throw new Error("City not found");

    const data = await res.json();

    document.getElementById("cityName").textContent = data.name;
    document.getElementById("countryName").textContent = data.sys.country;
    document.getElementById("dateTime").innerHTML = getDateTime();
    document.getElementById("weatherIcon").textContent =
      weatherIcons[data.weather[0].main] || "🌡️";
    document.getElementById("tempMain").textContent =
      Math.round(data.main.temp) + "°C";
    document.getElementById("feelsLike").textContent =
      `Feels like ${Math.round(data.main.feels_like)}°C`;
    document.getElementById("feelsLike2").textContent =
      Math.round(data.main.feels_like) + "°C";
    document.getElementById("weatherDesc").textContent =
      data.weather[0].description;
    document.getElementById("humidity").textContent = data.main.humidity + "%";
    document.getElementById("windSpeed").textContent =
      Math.round(data.wind.speed * 3.6) + " km/h";
    document.getElementById("visibility").textContent =
      (data.visibility / 1000).toFixed(1) + " km";
    document.getElementById("pressure").textContent =
      data.main.pressure + " hPa";
    document.getElementById("tempMin").textContent =
      Math.round(data.main.temp_min) + "°C";
    document.getElementById("tempMax").textContent =
      Math.round(data.main.temp_max) + "°C";

    currentWeatherSnapshot = {
      city: data.name,
      country: data.sys.country,
      temp: data.main.temp,
      feelsLike: data.main.feels_like,
      desc: data.weather[0].description,
      humidity: data.main.humidity,
      wind: Math.round(data.wind.speed * 3.6),
      visibility: (data.visibility / 1000).toFixed(1),
    };

    updateAgentResponse(getAgentResponse("summary"));

    loader.style.display = "none";
    card.style.display = "block";

    addRecent(data.name);
  } catch (e) {
    loader.style.display = "none";
    error.style.display = "block";
  }
}
async function getLocationWeather() {
  const error = document.getElementById("errorMsg");
  const loader = document.getElementById("loader");
  const card = document.getElementById("weatherCard");

  error.style.display = "none";
  loader.style.display = "block";
  card.style.display = "none";

  if (!navigator.geolocation) {
    error.textContent = "Geolocation not supported";
    error.style.display = "block";
    return;
  }

  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      try {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;

        const res = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`,
        );

        if (!res.ok) throw new Error();

        const data = await res.json();

    
        document.getElementById("cityName").textContent = data.name;
        document.getElementById("countryName").textContent = data.sys.country;
        document.getElementById("dateTime").innerHTML =
          new Date().toLocaleString();
        document.getElementById("weatherIcon").textContent =
          weatherIcons[data.weather[0].main] || "🌡️";
        document.getElementById("tempMain").textContent =
          Math.round(data.main.temp) + "°C";
        document.getElementById("feelsLike").textContent =
          `Feels like ${Math.round(data.main.feels_like)}°C`;
        document.getElementById("feelsLike2").textContent =
          Math.round(data.main.feels_like) + "°C";
        document.getElementById("weatherDesc").textContent =
          data.weather[0].description;
        document.getElementById("humidity").textContent =
          data.main.humidity + "%";
        document.getElementById("windSpeed").textContent =
          Math.round(data.wind.speed * 3.6) + " km/h";
        document.getElementById("visibility").textContent =
          (data.visibility / 1000).toFixed(1) + " km";
        document.getElementById("pressure").textContent =
          data.main.pressure + " hPa";
        document.getElementById("tempMin").textContent =
          Math.round(data.main.temp_min) + "°C";
        document.getElementById("tempMax").textContent =
          Math.round(data.main.temp_max) + "°C";

        currentWeatherSnapshot = {
          city: data.name,
          country: data.sys.country,
          temp: data.main.temp,
          feelsLike: data.main.feels_like,
          desc: data.weather[0].description,
          humidity: data.main.humidity,
          wind: Math.round(data.wind.speed * 3.6),
          visibility: (data.visibility / 1000).toFixed(1),
        };

        updateAgentResponse(getAgentResponse("summary"));

        loader.style.display = "none";
        card.style.display = "block";
      } catch {
        loader.style.display = "none";
        error.style.display = "block";
      }
    },
    () => {
      loader.style.display = "none";
      error.textContent = "Location permission denied";
      error.style.display = "block";
    },
  );
}
document.getElementById("cityInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") fetchWeather();
});

document.getElementById("agentSend").addEventListener("click", handleAgentPrompt);
document.getElementById("agentPrompt").addEventListener("keydown", (e) => {
  if (e.key === "Enter") handleAgentPrompt();
});

renderRecent();
