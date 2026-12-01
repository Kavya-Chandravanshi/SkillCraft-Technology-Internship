# SkyPulse — Real-Time Weather Application

SkyPulse is a responsive, modern web application that fetches and displays live weather forecasts based on the user's current geolocation or any user-inputted location worldwide.

🔗 **Live Demo:** [https://skillcraft-technology-internship-ta-topaz.vercel.app/](https://skillcraft-technology-internship-ta-topaz.vercel.app/)

---

## 🌟 Key Features

### 1. Dual Location Resolution
- **Current Device Geolocation (`navigator.geolocation`)**:
  - One-click **"My Location"** button automatically detects latitude and longitude with reverse geocoding to resolve the local city and country name.
  - Graceful fallback with IP-based geolocation lookup if browser permission is denied or unavailable.
- **Search & Live Autocomplete**:
  - Search any city, state, or country worldwide.
  - Live debounced autocomplete dropdown showing matching locations with region and country code.
  - Full keyboard navigation (Arrow Up, Arrow Down, Enter, Escape).
- **Popular Quick-Pick Cities**:
  - Direct access chips for global cities: London, New York, Tokyo, Paris, Sydney, Mumbai, Dubai, and Singapore.

### 2. Live Weather API (Powered by Open-Meteo)
- Zero API key configuration required — works out of the box with open-access, high-precision meteorology data.
- Standard WMO Weather Interpretation Code mapping with custom animated SVG icons for all sky and precipitation conditions.
- Real-time offline fallback mode: If network access is offline or blocked, SkyPulse automatically provides high-fidelity simulated weather data for testing.

### 3. Comprehensive Weather Overview
- **Hero Display**:
  - Current temperature, "Feels like" apparent temperature, today's high and low extremes.
  - Weather condition badge (e.g. *Clear Sky*, *Light Drizzle*, *Partly Cloudy*, *Thunderstorm*).
  - Dynamic weather summary advice tailored to conditions (rain advice, sunscreen reminder, etc.).
  - Local time display.

### 4. Detailed Atmospheric Metrics Grid (8 Cards)
1. **Humidity**: Current relative humidity percentage with comfort indicator (*Comfortable*, *Dry*, *Humid & sticky*) and progress gauge.
2. **Wind & Gusts**: Wind speed, maximum gusts, and a compass dial that rotates in real-time to the exact wind angle with compass heading (e.g., *SW (230°)*).
3. **UV Index**: Live UV index with multi-tier risk classification (*Low*, *Moderate*, *High*, *Very High*, *Extreme*) and advice.
4. **Atmospheric Pressure**: Current pressure in hPa with atmospheric trend indicator.
5. **Precipitation**: Daily precipitation total (mm or in) and maximum probability percentage gauge.
6. **Cloud Cover**: Total cloud coverage percentage with visual status (*Clear skies*, *Partly cloudy*, *Overcast*).
7. **Visibility**: Visual clarity distance with rating.
8. **Sun Cycle**: Sunrise & sunset times with daylight progress track showing hours of daylight remaining.

### 5. Hourly & Extended Forecasts
- **24-Hour Hourly Forecast**:
  - Smooth horizontal scrolling timeline displaying hourly temperatures, weather icons, time label, and precipitation chance.
  - Current hour automatically highlighted.
- **7-Day Extended Forecast**:
  - Day of the week (*Today*, *Tomorrow*, *Wed*, etc.), calendar date, weather condition description, and rain probability.
  - Visual normalized temperature range bar showing min-to-max gradient.

### 6. Personalization & Convenience
- **Temperature Unit Toggle**: Instant switch between **Celsius (°C, km/h, mm)** and **Fahrenheit (°F, mph, in)** with live dynamic recalculation. Preference saved in `localStorage`.
- **Saved Locations (Favorites)**: Bookmark favorite cities for one-click access via the saved locations drawer.
- **Dynamic Atmospheric Backdrop**: Background themes automatically transition between *Day*, *Night*, *Rain*, *Clouds*, *Thunder*, and *Snow* to mirror current conditions.

---

## 🚀 How to Run

### Option 1: Direct File Launch
Double-click `index.html` or open it directly in any modern browser (Chrome, Edge, Firefox, Safari).

### Option 2: Local Web Server
You can run a lightweight local server from the project directory:

```bash
# Using Python
python -m http.server 8000

# Using Node.js
npx serve .
```

Then navigate to `http://localhost:8000` in your web browser.

---

## 🛠️ Technology Stack
- **HTML5**: Semantic elements, accessible ARIA attributes, SVG graphics.
- **CSS3**: Modern glassmorphism, CSS custom properties (variables), responsive flexbox and grid, smooth animations.
- **Vanilla JavaScript (ES6+)**: Zero external JavaScript dependencies, lightweight, fast, asynchronous `fetch` with error resilience.
- **Open-Meteo API**: Global weather forecast and geocoding services.
