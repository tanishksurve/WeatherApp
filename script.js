const apiKey = '808e40098dd0e4b605ba14b47a865030'; // Your OpenWeatherMap API key

// Main weather function
async function getWeather(cityName, isInitialLoad = false) {
  const city = cityName || document.getElementById('cityInput').value.trim();

  if (!city) {
    if (!isInitialLoad) {
      showError('Please enter a city name');
    }
    return;
  }

  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log('API data:', data); // Debug output

    if (data.cod !== 200) {
      if (!isInitialLoad) {
        showError('City not found. Please check the spelling and try again.');
      }
      return;
    }

    // Temperature
    document.getElementById('temperature').textContent = `${Math.round(data.main.temp)}°C`;

    // Humidity
    document.getElementById('humidity').textContent = `Humidity: ${data.main?.humidity ?? '--'}%`;

    // Wind Speed (converted to km/h)
    document.getElementById('windSpeed').textContent =
      `Wind: ${data.wind?.speed ? Math.round(data.wind.speed * 3.6) : '--'} km/h`;

    // Clouds
    document.getElementById('clouds').textContent = `Clouds: ${data.clouds?.all ?? '--'}%`;

    // Weather Icon
    const iconUrl = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
    const weatherIcon = document.getElementById('weatherIcon');
    weatherIcon.src = iconUrl;
    weatherIcon.style.display = 'block';
    weatherIcon.alt = data.weather[0].description;

  } catch (error) {
    console.error('Error fetching weather data:', error);
    if (!isInitialLoad) {
      showError('Failed to fetch weather data. Please try again later.');
    }
  }
}

async function showSuggestions(query) {
  const suggestionBox = document.getElementById('suggestions');
  if (!query || query.length < 2) {
    suggestionBox.innerHTML = '';
    return;
  }

  try {
    const response = await fetch(
      `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=5&appid=${apiKey}`
    );
    const cities = await response.json();

    suggestionBox.innerHTML = '';

    cities.forEach(city => {
      const div = document.createElement('div');
      const displayName = `${city.name}${city.state ? ', ' + city.state : ''}, ${city.country}`;
      div.textContent = displayName;
      div.onclick = () => {
        document.getElementById('cityInput').value = city.name;
        suggestionBox.innerHTML = '';
        getWeather(city.name);
      };
      suggestionBox.appendChild(div);
    });

  } catch (error) {
    console.error('Error fetching suggestions:', error);
  }
}

// Alert for user messages
function showError(message) {
  alert(message);
}

// Auto-load weather for London without alert
window.onload = function () {
  getWeather('London', true);
};
