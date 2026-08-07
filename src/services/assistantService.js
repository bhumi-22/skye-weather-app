function formatWeatherContext(weather) {
  if (!weather) return null;

  return {
    summary: `Current weather in ${weather.city}, ${weather.country}: ${weather.description.toLowerCase()} with ${Math.round(weather.temp)}°C (feels like ${Math.round(weather.feelsLike)}°C). Humidity ${weather.humidity}%, wind ${weather.wind} km/h, and visibility ${weather.visibility} km.`,
    isRainy: ['rain', 'drizzle', 'thunderstorm', 'snow'].some((term) => weather.description.toLowerCase().includes(term)),
    isWindy: weather.wind >= 25,
    isCold: weather.temp <= 12,
    isWarm: weather.temp >= 22,
    isMild: weather.temp > 12 && weather.temp < 22,
  };
}

function generateAssistantResponse(weather, prompt) {
  if (!weather) {
    return 'Search for a city first so Skye can answer with weather-aware recommendations.';
  }

  const normalized = (prompt || '').trim().toLowerCase();
  const context = formatWeatherContext(weather);
  const base = context.summary;

  if (!normalized || normalized === 'summary') {
    return `Skye says: ${base}`;
  }

  if (normalized.includes('umbrella') || normalized.includes('rain')) {
    if (context.isRainy) {
      return `Yes, you should carry an umbrella. It is ${weather.description.toLowerCase()} in ${weather.city} right now.`;
    }
    return `No umbrella is needed at the moment. The sky is ${weather.description.toLowerCase()} and conditions are stable.`;
  }

  if (normalized.includes('wear') || normalized.includes('outfit') || normalized.includes('clothes')) {
    if (context.isWarm) {
      return `It is warm in ${weather.city}. Wear lightweight layers, a t-shirt, and sunglasses.`;
    }
    if (context.isMild) {
      return `Opt for a light jacket or sweater in ${weather.city}. Comfortable layers are a good choice.`;
    }
    if (context.isCold) {
      return `It is chilly in ${weather.city}. Wear a warm coat, scarf, and comfortable shoes.`;
    }
    return `Dress for the current weather in ${weather.city} with layers and a light jacket if needed.`;
  }

  if (normalized.includes('outdoor') || normalized.includes('activity') || normalized.includes('outside')) {
    if (context.isRainy || context.isWindy) {
      return `I would recommend a quiet indoor activity for now. The weather in ${weather.city} is ${weather.description.toLowerCase()} and a bit unsettled.`;
    }
    return `The weather is suitable for outdoor activities. ${weather.description} conditions should make it pleasant to spend time outside.`;
  }

  if (normalized.includes('travel') || normalized.includes('drive') || normalized.includes('journey')) {
    if (context.isRainy || context.isWindy) {
      return `Travel is possible, but take precautions. Roads may be slippery if it is ${weather.description.toLowerCase()} and wind conditions are strong.`;
    }
    return `Travel looks fine today. Conditions in ${weather.city} are moderate and should not interfere with a normal journey.`;
  }

  return `Skye says: ${base}`;
}

function createAssistantPayload(weather, prompt) {
  return {
    prompt,
    weatherContext: weather ? formatWeatherContext(weather) : null,
  };
}

export { generateAssistantResponse, createAssistantPayload };
