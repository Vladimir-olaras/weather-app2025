const API_KEY = "f359ea716f402fdc7a585608449b70ed";
const cityValueInput = document.getElementById("cityValueInput");
const weatherBtn = document.getElementById("weatherBtn");
const weatherInfo = document.getElementById("weatherInfo");
const geoWeatherBtn = document.getElementById("geoWeatherBtn");
const themeSwitch = document.getElementById("checkNativeSwitch");

// === La încărcarea paginii ===
document.addEventListener("DOMContentLoaded", () => {
  if (localStorage.getItem("weather")) {
    const data = JSON.parse(localStorage.getItem("weather"));
    displayWeather(data);
  }
  updateButtons(); // actualizăm textul butoanelor la pornire
});

async function fetchWeather(url) {
  try {
    weatherInfo.innerHTML = `<img src="./Image20251208200339.gif" alt="loading" />`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();
    localStorage.setItem("weather", JSON.stringify(data));
    return data;
  } catch (error) {
    weatherInfo.innerHTML = `<p>Не удалось получить геолокацию</p>`;
  }
}

// === Salvăm ultimele 3 orașe ===
function saveLastCity(city) {
  let lastCities = JSON.parse(localStorage.getItem("lastCities")) || [];
  lastCities.unshift(city); // adăugăm orașul la început
  lastCities = lastCities.slice(0, 3); // păstrăm doar ultimele 3
  localStorage.setItem("lastCities", JSON.stringify(lastCities));
  updateButtons(); // actualizăm textul butoanelor
}

// === Actualizăm textul butoanelor ===
function updateButtons() {
  const lastCities = JSON.parse(localStorage.getItem("lastCities")) || [];
  document.getElementById("saveBtn1").textContent =
    lastCities[0] || "Last City";
  document.getElementById("saveBtn2").textContent =
    lastCities[1] || "Previous City";
  document.getElementById("saveBtn3").textContent =
    lastCities[2] || "Third City";
}

// === Căutare meteo după oraș ===
weatherBtn.onclick = async () => {
  const city = cityValueInput.value.trim();
  const lang = document.getElementById("langSelect").value;
  const data = await fetchWeather(
    `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric&lang=${lang}`
  );
  if (data) {
    displayWeather(data);
    saveLastCity(city); // 🔹 orașul nou devine primul
  }
};

// === Căutare meteo după geolocație ===
geoWeatherBtn.onclick = async () => {
  try {
    const position = await new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject);
    });
    const lang = document.getElementById("langSelect").value;
    const { latitude, longitude } = position.coords;
    const data = await fetchWeather(
      `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric&lang=${lang}`
    );
    if (data) {
      displayWeather(data);
      saveLastCity(data.name); // 🔹 orașul detectat devine primul
    }
  } catch (err) {
    weatherInfo.innerHTML = `<p>Не удалось получить геолокацию</p>`;
  }
};

// === Afișare meteo ===
function displayWeather({
  name,
  weather: [{ icon, description }],
  main: { temp, feels_like, humidity },
  wind: { speed },
}) {
  cityValueInput.value = "";
  weatherInfo.innerHTML = `
        <p style="text-transform: uppercase;">${name}</p>
        <img class="weather-icon" src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="iconWeatherDescription">
        <p><strong>Температура: </strong>${Math.round(temp)}°C</p>
        <small><strong>Ощущается как: </strong>${Math.round(
          feels_like
        )}°C</small>
        <p><strong>Описание: </strong>${description}</p>
        <p><strong>Влажность:</strong> ${humidity}%</p>
        <p><strong>Скорость ветра:</strong> ${speed} m/s</p>`;
}

// === Theme switch ===
themeSwitch.addEventListener("change", () => {
  if (themeSwitch.checked) {
    document.body.className = "theme-dark";
  } else {
    document.body.className = "theme-light";
  }
});

// === Legăm butoanele pentru ultimele 3 căutări ===
document.getElementById("saveBtn1").onclick = async () => {
  const lastCities = JSON.parse(localStorage.getItem("lastCities")) || [];
  const lang = document.getElementById("langSelect").value;
  if (lastCities[0]) {
    const data = await fetchWeather(
      `https://api.openweathermap.org/data/2.5/weather?q=${lastCities[0]}&appid=${API_KEY}&units=metric&lang=${lang}`
    );
    if (data) {
      displayWeather(data);
      saveLastCity(lastCities[0]); // 🔹 rămâne primul (reconfirmăm ordinea)
    }
  }
};

document.getElementById("saveBtn2").onclick = async () => {
  const lastCities = JSON.parse(localStorage.getItem("lastCities")) || [];
  const lang = document.getElementById("langSelect").value;
  if (lastCities[1]) {
    const city = lastCities[1];
    const data = await fetchWeather(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric&lang=${lang}`
    );
    if (data) {
      displayWeather(data);
      saveLastCity(city); // 🔹 mutăm pe primul
    }
  }
};

document.getElementById("saveBtn3").onclick = async () => {
  const lastCities = JSON.parse(localStorage.getItem("lastCities")) || [];
  const lang = document.getElementById("langSelect").value;
  if (lastCities[2]) {
    const city = lastCities[2];
    const data = await fetchWeather(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric&lang=${lang}`
    );
    if (data) {
      displayWeather(data);
      saveLastCity(city); // 🔹 mutăm pe primul
    }
  }
};
