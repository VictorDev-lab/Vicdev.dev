window.addEventListener('DOMContentLoaded', () => {
  const weatherContainer = document.querySelector('.weather-data');

  function showLoading() {
    weatherContainer.innerHTML = `
      <div class="weather-loading">
        <div class="weather-spinner"></div>
        <p>Loading weather...</p>
      </div>
    `;
  }

  function showWeather(temp, city) {
    weatherContainer.innerHTML = `
      <div class="weather-info">
        <p><strong>${city}</strong></p>
        <p>🌡️ ${temp}°C</p>
      </div>
    `;
  }

  function showError() {
    weatherContainer.innerHTML = `<p>❌ Unable to load weather data</p>`;
  }

  function fetchWeather(lat, lon) {
    const apiKey = 'ee48474b46852854b5c883845df69e6c';
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

    fetch(url)
      .then(response => response.json())
      .then(data => {
        const temp = data.main.temp;
        const city = data.name;
        showWeather(temp, city);
      })
      .catch(err => {
        console.error(err);
        showError();
      });
  }

  function getLocation() {
    showLoading();
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          fetchWeather(latitude, longitude);
        },
        (error) => {
          console.error('Geolocation error:', error);
          showError();
        }
      );
    } else {
      showError();
    }
  }

  getLocation();
});
