/**
 * SkyPulse Weather Application
 * Real-time weather dashboard powered by Open-Meteo API
 */

// ============================================================
// State Management
// ============================================================
const state = {
  currentUnit: localStorage.getItem('skypulse_unit') || 'metric', // 'metric' (°C, km/h) or 'imperial' (°F, mph)
  currentLocation: {
    name: 'London',
    country: 'United Kingdom',
    admin1: 'England',
    latitude: 51.5074,
    longitude: -0.1278,
    timezone: 'auto'
  },
  weatherData: null,
  favorites: JSON.parse(localStorage.getItem('skypulse_favorites') || '[]'),
  isOfflineMode: false,
  searchTimeout: null,
  highlightedIndex: -1,
  suggestions: []
};

// ============================================================
// WMO Weather Code Mappings & SVG Icon Definitions
// ============================================================
const WMO_MAP = {
  0: { label: 'Clear Sky', icon: 'clear', theme: 'day' },
  1: { label: 'Mainly Clear', icon: 'partly-cloudy', theme: 'day' },
  2: { label: 'Partly Cloudy', icon: 'partly-cloudy', theme: 'day' },
  3: { label: 'Overcast', icon: 'overcast', theme: 'clouds' },
  45: { label: 'Fog', icon: 'fog', theme: 'clouds' },
  48: { label: 'Depositing Rime Fog', icon: 'fog', theme: 'clouds' },
  51: { label: 'Light Drizzle', icon: 'drizzle', theme: 'rain' },
  53: { label: 'Moderate Drizzle', icon: 'drizzle', theme: 'rain' },
  55: { label: 'Dense Drizzle', icon: 'drizzle', theme: 'rain' },
  56: { label: 'Light Freezing Drizzle', icon: 'sleet', theme: 'snow' },
  57: { label: 'Dense Freezing Drizzle', icon: 'sleet', theme: 'snow' },
  61: { label: 'Slight Rain', icon: 'rain-light', theme: 'rain' },
  63: { label: 'Moderate Rain', icon: 'rain', theme: 'rain' },
  65: { label: 'Heavy Rain', icon: 'rain-heavy', theme: 'rain' },
  66: { label: 'Light Freezing Rain', icon: 'sleet', theme: 'snow' },
  67: { label: 'Heavy Freezing Rain', icon: 'sleet', theme: 'snow' },
  71: { label: 'Slight Snow Fall', icon: 'snow', theme: 'snow' },
  73: { label: 'Moderate Snow Fall', icon: 'snow', theme: 'snow' },
  75: { label: 'Heavy Snow Fall', icon: 'snow-heavy', theme: 'snow' },
  77: { label: 'Snow Grains', icon: 'snow', theme: 'snow' },
  80: { label: 'Slight Rain Showers', icon: 'rain-light', theme: 'rain' },
  81: { label: 'Moderate Rain Showers', icon: 'rain', theme: 'rain' },
  82: { label: 'Violent Rain Showers', icon: 'rain-heavy', theme: 'rain' },
  85: { label: 'Slight Snow Showers', icon: 'snow', theme: 'snow' },
  86: { label: 'Heavy Snow Showers', icon: 'snow-heavy', theme: 'snow' },
  95: { label: 'Thunderstorm', icon: 'thunderstorm', theme: 'thunder' },
  96: { label: 'Thunderstorm with Slight Hail', icon: 'thunderstorm-hail', theme: 'thunder' },
  99: { label: 'Thunderstorm with Heavy Hail', icon: 'thunderstorm-hail', theme: 'thunder' }
};

function getWeatherDetails(code, isDay = 1) {
  const details = WMO_MAP[code] || { label: 'Partly Cloudy', icon: 'partly-cloudy', theme: 'day' };
  let theme = details.theme;
  let iconName = details.icon;

  if (!isDay && (theme === 'day' || code === 0 || code === 1 || code === 2)) {
    theme = 'night';
    iconName = code === 0 ? 'moon-clear' : 'moon-cloudy';
  }

  return {
    ...details,
    theme,
    iconSvg: getSvgIcon(iconName, isDay)
  };
}

// Generate rich, responsive SVG weather icons
function getSvgIcon(name, isDay = 1) {
  switch (name) {
    case 'clear':
      return `
        <svg viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="32" r="14" fill="#FBBF24" filter="drop-shadow(0 0 10px rgba(251, 191, 36, 0.7))"/>
          <g stroke="#F59E0B" stroke-width="3" stroke-linecap="round">
            <line x1="32" y1="6" x2="32" y2="12"/>
            <line x1="32" y1="52" x2="32" y2="58"/>
            <line x1="6" y1="32" x2="12" y2="32"/>
            <line x1="52" y1="32" x2="58" y2="32"/>
            <line x1="13.6" y1="13.6" x2="17.8" y2="17.8"/>
            <line x1="46.2" y1="46.2" x2="50.4" y2="50.4"/>
            <line x1="13.6" y1="50.4" x2="17.8" y2="46.2"/>
            <line x1="46.2" y1="17.8" x2="50.4" y2="13.6"/>
          </g>
        </svg>
      `;

    case 'moon-clear':
      return `
        <svg viewBox="0 0 64 64" fill="none">
          <path d="M42 34A18 18 0 1 1 24 16a14 14 0 0 0 18 18Z" fill="#FDE047" filter="drop-shadow(0 0 12px rgba(253, 224, 71, 0.5))"/>
          <circle cx="48" cy="18" r="1.5" fill="#E2E8F0"/>
          <circle cx="52" cy="28" r="1.5" fill="#E2E8F0"/>
          <circle cx="16" cy="46" r="1.5" fill="#E2E8F0"/>
        </svg>
      `;

    case 'partly-cloudy':
      return `
        <svg viewBox="0 0 64 64" fill="none">
          <circle cx="24" cy="24" r="10" fill="#FBBF24"/>
          <path d="M46 44H20a10 10 0 0 1-1.3-19.9A14 14 0 0 1 45 28.5 8 8 0 0 1 46 44Z" fill="#CBD5E1" filter="drop-shadow(0 4px 6px rgba(0,0,0,0.2))"/>
          <path d="M46 44H20a10 10 0 0 1-1.3-19.9A14 14 0 0 1 45 28.5 8 8 0 0 1 46 44Z" fill="url(#cloudGrad)"/>
          <defs>
            <linearGradient id="cloudGrad" x1="20" y1="20" x2="46" y2="44" gradientUnits="userSpaceOnUse">
              <stop stop-color="#FFFFFF"/>
              <stop offset="1" stop-color="#94A3B8"/>
            </linearGradient>
          </defs>
        </svg>
      `;

    case 'moon-cloudy':
      return `
        <svg viewBox="0 0 64 64" fill="none">
          <path d="M36 26a12 12 0 1 1-12-12 10 10 0 0 0 12 12Z" fill="#FDE047"/>
          <path d="M48 46H22a10 10 0 0 1-1.3-19.9A14 14 0 0 1 47 30.5 8 8 0 0 1 48 46Z" fill="#94A3B8"/>
          <path d="M48 46H22a10 10 0 0 1-1.3-19.9A14 14 0 0 1 47 30.5 8 8 0 0 1 48 46Z" fill="url(#nightCloudGrad)"/>
          <defs>
            <linearGradient id="nightCloudGrad" x1="22" y1="20" x2="48" y2="46" gradientUnits="userSpaceOnUse">
              <stop stop-color="#E2E8F0"/>
              <stop offset="1" stop-color="#64748B"/>
            </linearGradient>
          </defs>
        </svg>
      `;

    case 'overcast':
      return `
        <svg viewBox="0 0 64 64" fill="none">
          <path d="M38 32H18a8 8 0 0 1-1-15.9A11 11 0 0 1 37 19.5 6.5 6.5 0 0 1 38 32Z" fill="#64748B" opacity="0.6"/>
          <path d="M48 46H20a11 11 0 0 1-1.4-21.9A15 15 0 0 1 47 28.5 9 9 0 0 1 48 46Z" fill="#94A3B8"/>
          <path d="M48 46H20a11 11 0 0 1-1.4-21.9A15 15 0 0 1 47 28.5 9 9 0 0 1 48 46Z" fill="url(#overcastGrad)"/>
          <defs>
            <linearGradient id="overcastGrad" x1="20" y1="22" x2="48" y2="46" gradientUnits="userSpaceOnUse">
              <stop stop-color="#F1F5F9"/>
              <stop offset="1" stop-color="#64748B"/>
            </linearGradient>
          </defs>
        </svg>
      `;

    case 'rain-light':
    case 'drizzle':
      return `
        <svg viewBox="0 0 64 64" fill="none">
          <path d="M46 36H20a10 10 0 0 1-1.3-19.9A14 14 0 0 1 45 20.5 8 8 0 0 1 46 36Z" fill="#94A3B8"/>
          <g stroke="#38BDF8" stroke-width="2.5" stroke-linecap="round">
            <line x1="24" y1="42" x2="22" y2="48"/>
            <line x1="34" y1="42" x2="32" y2="48"/>
            <line x1="44" y1="42" x2="42" y2="48"/>
          </g>
        </svg>
      `;

    case 'rain':
    case 'rain-heavy':
      return `
        <svg viewBox="0 0 64 64" fill="none">
          <path d="M48 34H18a11 11 0 0 1-1.4-21.9A15 15 0 0 1 47 16.5 9 9 0 0 1 48 34Z" fill="url(#rainCloudGrad)"/>
          <g stroke="#0284C7" stroke-width="3" stroke-linecap="round">
            <line x1="22" y1="42" x2="18" y2="52"/>
            <line x1="32" y1="42" x2="28" y2="52"/>
            <line x1="42" y1="42" x2="38" y2="52"/>
          </g>
          <defs>
            <linearGradient id="rainCloudGrad" x1="18" y1="12" x2="48" y2="34" gradientUnits="userSpaceOnUse">
              <stop stop-color="#94A3B8"/>
              <stop offset="1" stop-color="#334155"/>
            </linearGradient>
          </defs>
        </svg>
      `;

    case 'thunderstorm':
    case 'thunderstorm-hail':
      return `
        <svg viewBox="0 0 64 64" fill="none">
          <path d="M48 32H18a11 11 0 0 1-1.4-21.9A15 15 0 0 1 47 14.5 9 9 0 0 1 48 32Z" fill="#334155"/>
          <polygon points="32 30 24 44 32 44 28 58 42 40 34 40 38 30" fill="#FACC15" filter="drop-shadow(0 0 8px rgba(250, 204, 21, 0.8))"/>
        </svg>
      `;

    case 'snow':
    case 'snow-heavy':
    case 'sleet':
      return `
        <svg viewBox="0 0 64 64" fill="none">
          <path d="M48 34H18a11 11 0 0 1-1.4-21.9A15 15 0 0 1 47 16.5 9 9 0 0 1 48 34Z" fill="#94A3B8"/>
          <g fill="#E0F2FE">
            <circle cx="22" cy="46" r="2.5"/>
            <circle cx="34" cy="46" r="2.5"/>
            <circle cx="44" cy="46" r="2.5"/>
            <circle cx="28" cy="54" r="2.5"/>
            <circle cx="40" cy="54" r="2.5"/>
          </g>
        </svg>
      `;

    case 'fog':
      return `
        <svg viewBox="0 0 64 64" fill="none" stroke="#CBD5E1" stroke-width="3" stroke-linecap="round">
          <line x1="16" y1="26" x2="48" y2="26"/>
          <line x1="12" y1="34" x2="52" y2="34"/>
          <line x1="18" y1="42" x2="46" y2="42"/>
          <line x1="22" y1="50" x2="42" y2="50"/>
        </svg>
      `;

    default:
      return `
        <svg viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="32" r="14" fill="#38BDF8"/>
        </svg>
      `;
  }
}

// ============================================================
// Unit Conversion Helpers
// ============================================================
function toCelsius(c) {
  return Math.round(c);
}

function toFahrenheit(c) {
  return Math.round((c * 9) / 5 + 32);
}

function formatTemp(celsiusVal) {
  if (celsiusVal === undefined || celsiusVal === null || isNaN(celsiusVal)) return '--';
  return state.currentUnit === 'imperial' ? toFahrenheit(celsiusVal) : toCelsius(celsiusVal);
}

function formatWindSpeed(kmh) {
  if (kmh === undefined || kmh === null || isNaN(kmh)) return '--';
  if (state.currentUnit === 'imperial') {
    return Math.round(kmh * 0.621371); // mph
  }
  return Math.round(kmh); // km/h
}

function getWindUnit() {
  return state.currentUnit === 'imperial' ? 'mph' : 'km/h';
}

function formatPrecip(mm) {
  if (mm === undefined || mm === null || isNaN(mm)) return '0.0';
  if (state.currentUnit === 'imperial') {
    return (mm * 0.0393701).toFixed(2); // inches
  }
  return mm.toFixed(1); // mm
}

function getPrecipUnit() {
  return state.currentUnit === 'imperial' ? 'in' : 'mm';
}

function getWindDirectionCompass(degrees) {
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round((degrees % 360) / 22.5) % 16;
  return directions[index];
}

function getUvDetails(uv) {
  if (uv < 3) return { text: 'Low', class: 'low', advice: 'No protection required' };
  if (uv < 6) return { text: 'Moderate', class: 'moderate', advice: 'Wear sunglasses & hat' };
  if (uv < 8) return { text: 'High', class: 'high', advice: 'Use SPF 30+ sunscreen' };
  if (uv < 11) return { text: 'Very High', class: 'very-high', advice: 'Avoid midday sun' };
  return { text: 'Extreme', class: 'extreme', advice: 'Take full precautions' };
}

// Format local time from ISO string or timestamp
function formatTime(isoString, timezone = 'UTC') {
  try {
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
  } catch (e) {
    return '--:--';
  }
}

function formatDayName(isoDateString) {
  const date = new Date(isoDateString + 'T00:00:00');
  const today = new Date();
  
  if (date.toDateString() === today.toDateString()) {
    return 'Today';
  }
  
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  if (date.toDateString() === tomorrow.toDateString()) {
    return 'Tomorrow';
  }

  return date.toLocaleDateString([], { weekday: 'short' });
}

function formatDateFormatted(isoDateString) {
  const date = new Date(isoDateString + 'T00:00:00');
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

// ============================================================
// API Fetching & Reverse Geocoding
// ============================================================
async function fetchWeather(lat, lon, timezone = 'auto') {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m,uv_index&hourly=temperature_2m,relative_humidity_2m,weather_code,precipitation_probability,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max&timezone=${timezone || 'auto'}`;
  
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Weather API error: HTTP ${response.status}`);
  }
  return await response.json();
}

async function searchLocations(query) {
  if (!query || query.trim().length < 2) return [];
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query.trim())}&count=6&language=en&format=json`;
  
  const res = await fetch(url);
  if (!res.ok) throw new Error('Geocoding service unavailable');
  const data = await res.json();
  return data.results || [];
}

async function reverseGeocode(lat, lon) {
  try {
    // Attempt BigDataCloud client-side reverse geocode
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      return {
        name: data.city || data.locality || data.principalSubdivision || 'Current Location',
        country: data.countryName || '',
        admin1: data.principalSubdivision || ''
      };
    }
  } catch (e) {
    console.warn('Reverse geocode lookup fallback', e);
  }

  return {
    name: `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`,
    country: '',
    admin1: ''
  };
}

// ============================================================
// Realistic Mock / Offline Demo Generator
// ============================================================
function generateRealisticWeatherData(lat, lon, cityName = 'London') {
  // Generate consistent realistic data based on latitude and current hour
  const now = new Date();
  const currentHour = now.getHours();
  const isDay = currentHour >= 6 && currentHour < 19 ? 1 : 0;
  
  // Base temperature depending on rough latitude
  let baseTemp = 18 - Math.abs(lat) * 0.2;
  baseTemp = Math.round(baseTemp * 10) / 10;

  const hourlyTimes = [];
  const hourlyTemps = [];
  const hourlyCodes = [];
  const hourlyPrecipProbs = [];
  const hourlyWind = [];

  for (let i = 0; i < 24; i++) {
    const d = new Date(now.getTime() + i * 3600 * 1000);
    hourlyTimes.push(d.toISOString().substring(0, 16));
    const h = d.getHours();
    const diurnal = Math.sin(((h - 9) / 24) * 2 * Math.PI) * 4;
    hourlyTemps.push(Math.round((baseTemp + diurnal) * 10) / 10);
    hourlyCodes.push(i % 5 === 0 ? 2 : 1);
    hourlyPrecipProbs.push((i * 7) % 35);
    hourlyWind.push(10 + ((i * 3) % 15));
  }

  const dailyTimes = [];
  const dailyMaxTemps = [];
  const dailyMinTemps = [];
  const dailyCodes = [];
  const dailyPrecipProb = [];
  const dailySunrises = [];
  const dailySunsets = [];

  for (let d = 0; d < 7; d++) {
    const dayDate = new Date(now.getTime() + d * 86400 * 1000);
    const dateStr = dayDate.toISOString().substring(0, 10);
    dailyTimes.push(dateStr);
    dailyMaxTemps.push(baseTemp + 4 + (d % 3));
    dailyMinTemps.push(baseTemp - 3 - (d % 2));
    dailyCodes.push(d === 2 ? 61 : (d === 4 ? 3 : (d % 2 === 0 ? 0 : 2)));
    dailyPrecipProb.push(d === 2 ? 65 : 15);
    dailySunrises.push(`${dateStr}T06:24`);
    dailySunsets.push(`${dateStr}T18:48`);
  }

  return {
    latitude: lat,
    longitude: lon,
    timezone: 'UTC',
    current: {
      temperature_2m: baseTemp,
      relative_humidity_2m: 62,
      apparent_temperature: baseTemp + 1.2,
      is_day: isDay,
      precipitation: 0.0,
      weather_code: 1,
      cloud_cover: 25,
      pressure_msl: 1016,
      surface_pressure: 1014,
      wind_speed_10m: 14.5,
      wind_direction_10m: 230,
      wind_gusts_10m: 22.0,
      uv_index: isDay ? 4.8 : 0.0
    },
    hourly: {
      time: hourlyTimes,
      temperature_2m: hourlyTemps,
      weather_code: hourlyCodes,
      precipitation_probability: hourlyPrecipProbs,
      wind_speed_10m: hourlyWind
    },
    daily: {
      time: dailyTimes,
      weather_code: dailyCodes,
      temperature_2m_max: dailyMaxTemps,
      temperature_2m_min: dailyMinTemps,
      apparent_temperature_max: dailyMaxTemps.map(t => t + 1),
      apparent_temperature_min: dailyMinTemps.map(t => t - 1),
      sunrise: dailySunrises,
      sunset: dailySunsets,
      uv_index_max: [5, 6, 4, 5, 6, 7, 6],
      precipitation_sum: [0, 0, 3.2, 0, 0.4, 0, 0],
      precipitation_probability_max: dailyPrecipProb,
      wind_speed_10m_max: [16, 18, 22, 15, 14, 19, 12]
    }
  };
}

// ============================================================
// UI Rendering & Updates
// ============================================================
function renderAll() {
  if (!state.weatherData) return;
  const data = state.weatherData;
  const current = data.current;
  const loc = state.currentLocation;

  // 1. Atmosphere Theme
  const weatherDetails = getWeatherDetails(current.weather_code, current.is_day);
  document.body.className = `theme-${weatherDetails.theme}`;

  // 2. City & Location
  document.getElementById('cityName').textContent = loc.name;
  const countryParts = [loc.admin1, loc.country].filter(Boolean);
  document.getElementById('countryText').textContent = countryParts.join(', ') || 'Global Location';
  
  // Format live time
  const now = new Date();
  document.getElementById('localTime').textContent = now.toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit', 
    hour12: true 
  });

  // Bookmark icon status
  updateBookmarkButton();

  // Condition Badge
  document.getElementById('conditionText').textContent = weatherDetails.label;

  // 3. Current Temperature & Hero
  document.getElementById('currentTemp').textContent = formatTemp(current.temperature_2m);
  document.getElementById('feelsLikeTemp').textContent = `${formatTemp(current.apparent_temperature)}°`;
  
  if (data.daily && data.daily.temperature_2m_max && data.daily.temperature_2m_max.length > 0) {
    document.getElementById('todayHigh').textContent = `${formatTemp(data.daily.temperature_2m_max[0])}°`;
    document.getElementById('todayLow').textContent = `${formatTemp(data.daily.temperature_2m_min[0])}°`;
  }

  // Hero main weather icon
  document.getElementById('mainWeatherIcon').innerHTML = weatherDetails.iconSvg;

  // Dynamic Weather Summary
  generateSummaryText(current, weatherDetails);

  // 4. Metrics Grid
  // Humidity
  document.getElementById('humidityVal').textContent = Math.round(current.relative_humidity_2m);
  document.getElementById('humidityBar').style.width = `${Math.min(100, current.relative_humidity_2m)}%`;
  let humStatus = 'Comfortable';
  if (current.relative_humidity_2m < 30) humStatus = 'Dry air';
  else if (current.relative_humidity_2m > 70) humStatus = 'Humid & sticky';
  document.getElementById('humidityStatus').textContent = humStatus;

  // Wind
  document.getElementById('windSpeedVal').textContent = formatWindSpeed(current.wind_speed_10m);
  document.getElementById('windSpeedUnit').textContent = getWindUnit();
  document.getElementById('windGustsVal').textContent = `${formatWindSpeed(current.wind_gusts_10m)} ${getWindUnit()}`;
  const windDirText = getWindDirectionCompass(current.wind_direction_10m);
  document.getElementById('windDirectionText').textContent = `${windDirText} (${current.wind_direction_10m}°)`;
  document.getElementById('compassDial').style.transform = `rotate(${current.wind_direction_10m}deg)`;

  // UV Index
  const uvVal = current.uv_index || 0;
  document.getElementById('uvIndexVal').textContent = uvVal.toFixed(1);
  const uv = getUvDetails(uvVal);
  const uvBadge = document.getElementById('uvBadge');
  uvBadge.textContent = uv.text;
  uvBadge.className = `uv-badge ${uv.class}`;
  document.getElementById('uvAdvice').textContent = uv.advice;
  const uvPercent = Math.min(100, Math.max(0, (uvVal / 11) * 100));
  document.getElementById('uvNeedle').style.left = `${uvPercent}%`;

  // Pressure
  const pressure = Math.round(current.pressure_msl || current.surface_pressure || 1013);
  document.getElementById('pressureVal').textContent = pressure;
  const pressurePct = Math.min(100, Math.max(0, ((pressure - 960) / (1050 - 960)) * 100));
  document.getElementById('pressureFill').style.width = `${pressurePct}%`;
  let pressStatus = 'Normal atmospheric pressure';
  if (pressure > 1022) pressStatus = 'High pressure (calm weather)';
  else if (pressure < 1005) pressStatus = 'Low pressure (potential rain)';
  document.getElementById('pressureStatus').textContent = pressStatus;

  // Precipitation
  const precipSum = data.daily?.precipitation_sum?.[0] ?? current.precipitation ?? 0;
  document.getElementById('precipSumVal').textContent = formatPrecip(precipSum);
  document.getElementById('precipUnit').textContent = getPrecipUnit();
  const precipProb = data.daily?.precipitation_probability_max?.[0] ?? 0;
  document.getElementById('precipChanceVal').textContent = `${precipProb}%`;
  document.getElementById('precipBar').style.width = `${precipProb}%`;

  // Cloud Cover
  const cloudCover = Math.round(current.cloud_cover ?? 0);
  document.getElementById('cloudCoverVal').textContent = cloudCover;
  document.getElementById('cloudCoverBar').style.width = `${cloudCover}%`;
  let cloudStatus = 'Clear skies';
  if (cloudCover > 80) cloudStatus = 'Completely overcast';
  else if (cloudCover > 50) cloudStatus = 'Mostly cloudy';
  else if (cloudCover > 20) cloudStatus = 'Partly cloudy';
  document.getElementById('cloudCoverStatus').textContent = cloudStatus;

  // Visibility (estimated or standard)
  const visibilityKm = 10.0;
  const formattedVis = state.currentUnit === 'imperial' ? (visibilityKm * 0.621371).toFixed(1) : visibilityKm.toFixed(1);
  document.getElementById('visibilityVal').textContent = formattedVis;
  document.getElementById('visibilityUnit').textContent = state.currentUnit === 'imperial' ? 'miles' : 'km';

  // Sun Cycle & Daylight
  if (data.daily?.sunrise?.[0] && data.daily?.sunset?.[0]) {
    const sunriseStr = data.daily.sunrise[0];
    const sunsetStr = data.daily.sunset[0];
    document.getElementById('sunriseVal').textContent = formatTime(sunriseStr);
    document.getElementById('sunsetVal').textContent = formatTime(sunsetStr);

    const sunriseDate = new Date(sunriseStr);
    const sunsetDate = new Date(sunsetStr);
    const totalDaylightMs = sunsetDate - sunriseDate;
    const elapsedMs = now - sunriseDate;

    let daylightPct = 0;
    if (elapsedMs > 0 && totalDaylightMs > 0) {
      daylightPct = Math.min(100, Math.max(0, (elapsedMs / totalDaylightMs) * 100));
    }
    document.getElementById('sunArcFill').style.width = `${daylightPct}%`;

    const remainingMs = sunsetDate - now;
    if (remainingMs > 0) {
      const remainingHrs = (remainingMs / (1000 * 60 * 60)).toFixed(1);
      document.getElementById('daylightStatus').textContent = `${remainingHrs} hrs of daylight remaining`;
    } else {
      document.getElementById('daylightStatus').textContent = 'Sun has set for today';
    }
  }

  // 5. 24-Hour Hourly Forecast
  renderHourlyForecast(data.hourly);

  // 6. 7-Day Extended Forecast
  renderDailyForecast(data.daily);

  // 7. Update Quick Cities active chip
  updateQuickCitiesActiveState();
}

function generateSummaryText(current, details) {
  const temp = current.temperature_2m;
  let summary = '';
  
  if (current.weather_code >= 95) {
    summary = 'Thunderstorms reported in the area. Stay indoors if lightning is present.';
  } else if (current.weather_code >= 61 && current.weather_code <= 67) {
    summary = `Rainy conditions currently. Don't forget an umbrella if heading out.`;
  } else if (current.weather_code >= 71 && current.weather_code <= 77) {
    summary = `Snow conditions observed. Roads and walkways may be slippery.`;
  } else if (temp > 28) {
    summary = `Hot and warm weather today. Stay hydrated and seek shade during peak sun.`;
  } else if (temp < 5) {
    summary = `Cold temperatures. Dress warmly with layered clothing.`;
  } else if (current.is_day) {
    summary = `Pleasant ${details.label.toLowerCase()} conditions throughout the day.`;
  } else {
    summary = `Calm evening under ${details.label.toLowerCase()}.`;
  }

  document.getElementById('weatherSummaryText').textContent = summary;
}

function renderHourlyForecast(hourly) {
  const container = document.getElementById('hourlyList');
  if (!hourly || !hourly.time) {
    container.innerHTML = '<p class="subtext">Hourly forecast unavailable</p>';
    return;
  }

  // Find index of current hour
  const now = new Date();
  const currentHourIsoPrefix = now.toISOString().substring(0, 13);
  let startIndex = hourly.time.findIndex(t => t.startsWith(currentHourIsoPrefix));
  if (startIndex === -1) startIndex = 0;

  // Slice next 24 hours
  const hoursToShow = 24;
  let html = '';

  for (let i = startIndex; i < Math.min(hourly.time.length, startIndex + hoursToShow); i++) {
    const timeStr = hourly.time[i];
    const temp = hourly.temperature_2m[i];
    const code = hourly.weather_code[i];
    const precipProb = hourly.precipitation_probability ? hourly.precipitation_probability[i] : 0;
    const hourDate = new Date(timeStr);
    const isNow = i === startIndex;
    const hourLabel = isNow ? 'Now' : hourDate.toLocaleTimeString([], { hour: 'numeric', hour12: true });

    // Determine day or night for this specific hour
    const hourNum = hourDate.getHours();
    const isDayHour = hourNum >= 6 && hourNum < 20 ? 1 : 0;
    const details = getWeatherDetails(code, isDayHour);

    html += `
      <div class="hourly-card ${isNow ? 'active-hour' : ''}">
        <span class="hourly-time">${hourLabel}</span>
        <div class="hourly-icon-wrapper" title="${details.label}">
          ${details.iconSvg}
        </div>
        <span class="hourly-temp">${formatTemp(temp)}°</span>
        ${precipProb > 10 ? `
          <div class="hourly-precip" title="Precipitation Probability">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path></svg>
            <span>${precipProb}%</span>
          </div>
        ` : '<div style="height: 18px;"></div>'}
      </div>
    `;
  }

  container.innerHTML = html;
}

function renderDailyForecast(daily) {
  const container = document.getElementById('dailyList');
  if (!daily || !daily.time) {
    container.innerHTML = '<p class="subtext">Daily forecast unavailable</p>';
    return;
  }

  // Calculate global min and max among the 7 days for normalized bar graph
  const allMins = daily.temperature_2m_min.slice(0, 7);
  const allMaxs = daily.temperature_2m_max.slice(0, 7);
  const minPossible = Math.min(...allMins);
  const maxPossible = Math.max(...allMaxs);
  const totalRange = Math.max(1, maxPossible - minPossible);

  let html = '';

  for (let d = 0; d < Math.min(daily.time.length, 7); d++) {
    const dateStr = daily.time[d];
    const dayName = formatDayName(dateStr);
    const formattedDate = formatDateFormatted(dateStr);
    const code = daily.weather_code[d];
    const minTemp = daily.temperature_2m_min[d];
    const maxTemp = daily.temperature_2m_max[d];
    const precipProb = daily.precipitation_probability_max ? daily.precipitation_probability_max[d] : 0;
    const details = getWeatherDetails(code, 1);

    // Calculate bar position & width percentages
    const leftPct = Math.max(0, ((minTemp - minPossible) / totalRange) * 100);
    const widthPct = Math.max(12, (((maxTemp - minTemp)) / totalRange) * 100);

    html += `
      <div class="daily-card">
        <div class="daily-day-group">
          <span class="daily-day-name">${dayName}</span>
          <span class="daily-day-date">${formattedDate}</span>
        </div>

        <div class="daily-icon-wrapper" title="${details.label}">
          ${details.iconSvg}
        </div>

        <div class="daily-condition-text">
          ${details.label} ${precipProb > 20 ? `<span style="color: #60a5fa; font-weight: 600;">(${precipProb}% rain)</span>` : ''}
        </div>

        <div class="daily-temp-bar-group">
          <span class="daily-min-temp">${formatTemp(minTemp)}°</span>
          <div class="daily-bar-track">
            <div class="daily-bar-range" style="left: ${leftPct}%; width: ${widthPct}%;"></div>
          </div>
          <span class="daily-max-temp">${formatTemp(maxTemp)}°</span>
        </div>
      </div>
    `;
  }

  container.innerHTML = html;
}

// ============================================================
// Core Actions & Data Loading
// ============================================================
async function loadWeatherForLocation(locationObj) {
  state.currentLocation = locationObj;
  showSkeletonLoading(true);
  spinRefreshButton(true);

  try {
    const data = await fetchWeather(locationObj.latitude, locationObj.longitude, locationObj.timezone);
    state.weatherData = data;
    state.isOfflineMode = false;
    updateApiStatus('Live Data Connected', false);
    renderAll();
  } catch (err) {
    console.warn('Real-time weather API call failed, falling back to simulated live dataset:', err);
    state.isOfflineMode = true;
    updateApiStatus('Demo / Offline Mode', true);
    showNotification('Live network unavailable. Displaying simulated weather for this location.', 'info');
    state.weatherData = generateRealisticWeatherData(locationObj.latitude, locationObj.longitude, locationObj.name);
    renderAll();
  } finally {
    showSkeletonLoading(false);
    spinRefreshButton(false);
  }
}

// ============================================================
// Geolocation Handling
// ============================================================
function handleGeolocation() {
  if (!navigator.geolocation) {
    showNotification('Geolocation is not supported by your browser. Please search by city name.', 'warning');
    return;
  }

  showNotification('Detecting your location...', 'info');
  const geoBtn = document.getElementById('geoBtn');
  geoBtn.classList.add('loading');

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      geoBtn.classList.remove('loading');
      const { latitude, longitude } = position.coords;
      
      try {
        const geoInfo = await reverseGeocode(latitude, longitude);
        loadWeatherForLocation({
          name: geoInfo.name,
          country: geoInfo.country,
          admin1: geoInfo.admin1,
          latitude,
          longitude,
          timezone: 'auto'
        });
        showNotification(`Location detected: ${geoInfo.name}`, 'info');
      } catch (e) {
        loadWeatherForLocation({
          name: 'My Location',
          country: '',
          admin1: '',
          latitude,
          longitude,
          timezone: 'auto'
        });
      }
    },
    async (error) => {
      geoBtn.classList.remove('loading');
      let msg = 'Could not access your location.';
      if (error.code === error.PERMISSION_DENIED) {
        msg = 'Location permission was denied. Try searching for your city in the search bar.';
      } else if (error.code === error.TIMEOUT) {
        msg = 'Location request timed out.';
      }
      showNotification(msg, 'warning');

      // IP Fallback Attempt
      try {
        const ipRes = await fetch('https://get.geojs.io/v1/ip/geo.json');
        if (ipRes.ok) {
          const ipData = await ipRes.json();
          if (ipData.latitude && ipData.longitude) {
            loadWeatherForLocation({
              name: ipData.city || 'Detected Location',
              country: ipData.country || '',
              admin1: ipData.region || '',
              latitude: parseFloat(ipData.latitude),
              longitude: parseFloat(ipData.longitude),
              timezone: 'auto'
            });
            showNotification(`Approximated location via IP: ${ipData.city || 'Your Area'}`, 'info');
          }
        }
      } catch (ipErr) {
        console.warn('IP location fallback failed', ipErr);
      }
    },
    { timeout: 10000, enableHighAccuracy: true }
  );
}

// ============================================================
// Autocomplete & Search Input Logic
// ============================================================
function setupSearch() {
  const searchInput = document.getElementById('searchInput');
  const clearBtn = document.getElementById('clearSearchBtn');
  const dropdown = document.getElementById('suggestionsDropdown');

  searchInput.addEventListener('input', (e) => {
    const val = e.target.value.trim();
    clearBtn.style.display = val ? 'flex' : 'none';

    clearTimeout(state.searchTimeout);
    if (val.length < 2) {
      hideSuggestions();
      return;
    }

    state.searchTimeout = setTimeout(async () => {
      try {
        const results = await searchLocations(val);
        state.suggestions = results;
        state.highlightedIndex = -1;
        renderSuggestions(results);
      } catch (err) {
        console.warn('Geocoding search failed:', err);
      }
    }, 280);
  });

  clearBtn.addEventListener('click', () => {
    searchInput.value = '';
    clearBtn.style.display = 'none';
    hideSuggestions();
    searchInput.focus();
  });

  // Keyboard navigation
  searchInput.addEventListener('keydown', (e) => {
    const items = dropdown.querySelectorAll('.suggestion-item');
    if (!items.length) {
      if (e.key === 'Enter') {
        const q = searchInput.value.trim();
        if (q) performDirectSearch(q);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      state.highlightedIndex = (state.highlightedIndex + 1) % items.length;
      updateSuggestionHighlight(items);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      state.highlightedIndex = (state.highlightedIndex - 1 + items.length) % items.length;
      updateSuggestionHighlight(items);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (state.highlightedIndex >= 0 && state.suggestions[state.highlightedIndex]) {
        selectSuggestion(state.suggestions[state.highlightedIndex]);
      } else if (items.length > 0 && state.suggestions[0]) {
        selectSuggestion(state.suggestions[0]);
      }
    } else if (e.key === 'Escape') {
      hideSuggestions();
    }
  });

  // Close dropdown when clicking outside
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-container')) {
      hideSuggestions();
    }
  });
}

async function performDirectSearch(query) {
  try {
    const results = await searchLocations(query);
    if (results && results.length > 0) {
      selectSuggestion(results[0]);
    } else {
      showNotification(`City "${query}" not found. Please try another name.`, 'warning');
    }
  } catch (err) {
    showNotification(`Could not search for "${query}".`, 'warning');
  }
}

function renderSuggestions(results) {
  const dropdown = document.getElementById('suggestionsDropdown');
  if (!results || !results.length) {
    dropdown.innerHTML = '<div style="padding: 12px; color: var(--text-muted); font-size: 0.88rem; text-align: center;">No matching locations found</div>';
    dropdown.style.display = 'block';
    return;
  }

  let html = '';
  results.forEach((item, index) => {
    const adminStr = [item.admin1, item.country].filter(Boolean).join(', ');
    html += `
      <div class="suggestion-item" data-index="${index}">
        <div class="suggestion-main">
          <span class="suggestion-city">${item.name}</span>
          <span class="suggestion-region">${adminStr}</span>
        </div>
        ${item.country_code ? `<span class="suggestion-country-code">${item.country_code}</span>` : ''}
      </div>
    `;
  });

  dropdown.innerHTML = html;
  dropdown.style.display = 'block';

  // Attach click listeners to suggestions
  dropdown.querySelectorAll('.suggestion-item').forEach(el => {
    el.addEventListener('click', () => {
      const idx = parseInt(el.dataset.index, 10);
      if (results[idx]) {
        selectSuggestion(results[idx]);
      }
    });
  });
}

function selectSuggestion(item) {
  hideSuggestions();
  document.getElementById('searchInput').value = item.name;
  document.getElementById('clearSearchBtn').style.display = 'flex';

  loadWeatherForLocation({
    name: item.name,
    country: item.country || '',
    admin1: item.admin1 || '',
    latitude: item.latitude,
    longitude: item.longitude,
    timezone: item.timezone || 'auto'
  });
}

function updateSuggestionHighlight(items) {
  items.forEach((item, idx) => {
    if (idx === state.highlightedIndex) {
      item.classList.add('highlighted');
      item.scrollIntoView({ block: 'nearest' });
    } else {
      item.classList.remove('highlighted');
    }
  });
}

function hideSuggestions() {
  const dropdown = document.getElementById('suggestionsDropdown');
  dropdown.style.display = 'none';
  state.highlightedIndex = -1;
}

// ============================================================
// Unit Switcher (°C / °F)
// ============================================================
function setupUnitToggle() {
  const celsiusBtn = document.getElementById('celsiusBtn');
  const fahrenheitBtn = document.getElementById('fahrenheitBtn');

  function updateButtons() {
    if (state.currentUnit === 'metric') {
      celsiusBtn.classList.add('active');
      fahrenheitBtn.classList.remove('active');
    } else {
      fahrenheitBtn.classList.add('active');
      celsiusBtn.classList.remove('active');
    }
  }

  celsiusBtn.addEventListener('click', () => {
    if (state.currentUnit !== 'metric') {
      state.currentUnit = 'metric';
      localStorage.setItem('skypulse_unit', 'metric');
      updateButtons();
      renderAll();
    }
  });

  fahrenheitBtn.addEventListener('click', () => {
    if (state.currentUnit !== 'imperial') {
      state.currentUnit = 'imperial';
      localStorage.setItem('skypulse_unit', 'imperial');
      updateButtons();
      renderAll();
    }
  });

  updateButtons();
}

// ============================================================
// Favorites / Bookmarks System
// ============================================================
function setupFavorites() {
  const bookmarkBtn = document.getElementById('bookmarkCityBtn');
  const toggleBtn = document.getElementById('favoritesToggleBtn');
  const drawer = document.getElementById('favoritesDrawer');
  const closeBtn = document.getElementById('closeFavoritesBtn');

  bookmarkBtn.addEventListener('click', () => {
    toggleFavoriteCurrentCity();
  });

  toggleBtn.addEventListener('click', () => {
    const isVisible = drawer.style.display === 'block';
    drawer.style.display = isVisible ? 'none' : 'block';
    if (!isVisible) renderFavoritesList();
  });

  closeBtn.addEventListener('click', () => {
    drawer.style.display = 'none';
  });

  updateFavoritesBadge();
}

function toggleFavoriteCurrentCity() {
  const loc = state.currentLocation;
  const existingIdx = state.favorites.findIndex(
    f => f.name.toLowerCase() === loc.name.toLowerCase() && Math.abs(f.latitude - loc.latitude) < 0.1
  );

  if (existingIdx > -1) {
    state.favorites.splice(existingIdx, 1);
    showNotification(`Removed ${loc.name} from saved locations`, 'info');
  } else {
    state.favorites.push({ ...loc });
    showNotification(`Added ${loc.name} to saved locations!`, 'info');
  }

  localStorage.setItem('skypulse_favorites', JSON.stringify(state.favorites));
  updateBookmarkButton();
  updateFavoritesBadge();
  renderFavoritesList();
}

function updateBookmarkButton() {
  const loc = state.currentLocation;
  const btn = document.getElementById('bookmarkCityBtn');
  const isBookmarked = state.favorites.some(
    f => f.name.toLowerCase() === loc.name.toLowerCase() && Math.abs(f.latitude - loc.latitude) < 0.1
  );

  if (isBookmarked) {
    btn.classList.add('bookmarked');
    btn.title = 'Remove from saved locations';
  } else {
    btn.classList.remove('bookmarked');
    btn.title = 'Save this location';
  }
}

function updateFavoritesBadge() {
  const badge = document.getElementById('favoritesBadge');
  const count = state.favorites.length;
  if (count > 0) {
    badge.textContent = count;
    badge.style.display = 'flex';
  } else {
    badge.style.display = 'none';
  }
}

function renderFavoritesList() {
  const container = document.getElementById('favoritesList');
  if (!state.favorites.length) {
    container.innerHTML = `
      <div class="favorites-empty">
        <p>No saved locations yet.</p>
        <p class="subtext">Click the bookmark icon on any city to save it for instant access.</p>
      </div>
    `;
    return;
  }

  let html = '';
  state.favorites.forEach((fav, idx) => {
    html += `
      <div class="favorite-item-card" data-index="${idx}">
        <div class="fav-item-info">
          <span class="fav-city-name">${fav.name}</span>
          <span class="fav-country-name">${fav.country || fav.admin1 || ''}</span>
        </div>
        <button class="remove-fav-btn" data-index="${idx}" title="Remove location">&times;</button>
      </div>
    `;
  });

  container.innerHTML = html;

  // Add click handlers
  container.querySelectorAll('.favorite-item-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('.remove-fav-btn')) return;
      const idx = parseInt(card.dataset.index, 10);
      const chosen = state.favorites[idx];
      if (chosen) {
        document.getElementById('favoritesDrawer').style.display = 'none';
        loadWeatherForLocation(chosen);
      }
    });
  });

  container.querySelectorAll('.remove-fav-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = parseInt(btn.dataset.index, 10);
      state.favorites.splice(idx, 1);
      localStorage.setItem('skypulse_favorites', JSON.stringify(state.favorites));
      updateBookmarkButton();
      updateFavoritesBadge();
      renderFavoritesList();
    });
  });
}

// ============================================================
// Quick Cities Chips
// ============================================================
function setupQuickCities() {
  const chips = document.querySelectorAll('.quick-city-chip');
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      const city = chip.dataset.city;
      const lat = parseFloat(chip.dataset.lat);
      const lon = parseFloat(chip.dataset.lon);
      const country = chip.dataset.country;

      loadWeatherForLocation({
        name: city,
        country,
        admin1: '',
        latitude: lat,
        longitude: lon,
        timezone: 'auto'
      });
    });
  });
}

function updateQuickCitiesActiveState() {
  const curName = state.currentLocation.name.toLowerCase();
  document.querySelectorAll('.quick-city-chip').forEach(chip => {
    if (chip.dataset.city.toLowerCase() === curName) {
      chip.classList.add('active');
    } else {
      chip.classList.remove('active');
    }
  });
}

// ============================================================
// Notification / Toast Banner
// ============================================================
let notificationTimer = null;
function showNotification(message, type = 'info') {
  const banner = document.getElementById('notificationBanner');
  const textEl = document.getElementById('notificationText');
  const iconEl = document.getElementById('notificationIcon');

  banner.className = `notification-banner ${type}`;
  textEl.textContent = message;
  iconEl.textContent = type === 'warning' ? '⚠️' : 'ℹ️';
  banner.style.display = 'flex';

  clearTimeout(notificationTimer);
  notificationTimer = setTimeout(() => {
    banner.style.display = 'none';
  }, 5000);
}

function setupNotificationClose() {
  document.getElementById('notificationClose').addEventListener('click', () => {
    document.getElementById('notificationBanner').style.display = 'none';
  });
}

function updateApiStatus(text, isOffline) {
  const pill = document.getElementById('apiStatusPill');
  const textEl = document.getElementById('apiStatusText');
  textEl.textContent = text;
  if (isOffline) {
    pill.classList.add('offline');
  } else {
    pill.classList.remove('offline');
  }
}

function showSkeletonLoading(isLoading) {
  const skeleton = document.getElementById('skeletonLoader');
  const dashboard = document.getElementById('weatherDashboard');
  if (isLoading) {
    skeleton.style.display = 'flex';
    dashboard.style.opacity = '0.3';
  } else {
    skeleton.style.display = 'none';
    dashboard.style.opacity = '1';
  }
}

function spinRefreshButton(isSpinning) {
  const btn = document.getElementById('refreshBtn');
  if (isSpinning) btn.classList.add('spinning');
  else btn.classList.remove('spinning');
}

// ============================================================
// Initialization
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  // Initialize controls
  setupSearch();
  setupUnitToggle();
  setupFavorites();
  setupQuickCities();
  setupNotificationClose();

  // "My Location" GPS button
  document.getElementById('geoBtn').addEventListener('click', handleGeolocation);

  // Refresh button
  document.getElementById('refreshBtn').addEventListener('click', () => {
    loadWeatherForLocation(state.currentLocation);
  });

  // Reset to default
  document.getElementById('brandReset').addEventListener('click', () => {
    loadWeatherForLocation({
      name: 'London',
      country: 'United Kingdom',
      admin1: 'England',
      latitude: 51.5074,
      longitude: -0.1278,
      timezone: 'auto'
    });
  });

  // Auto-detect location on initial load if permitted, else load default
  if ('geolocation' in navigator) {
    navigator.permissions?.query?.({ name: 'geolocation' }).then(permissionStatus => {
      if (permissionStatus.state === 'granted') {
        handleGeolocation();
      } else {
        loadWeatherForLocation(state.currentLocation);
      }
    }).catch(() => {
      loadWeatherForLocation(state.currentLocation);
    });
  } else {
    loadWeatherForLocation(state.currentLocation);
  }
});
