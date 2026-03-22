const FAVORITES_STORAGE_KEY = "weather-app-favorites";

window.searchWeather = async function (event) {
    await searchForecast(event, { simpleMode: false, daysOverride: null });
};

window.searchSimpleWeather = async function (event) {
    await searchForecast(event, { simpleMode: true, daysOverride: 5 });
};

window.searchCurrentWeather = async function (event) {
    await searchCurrentCities(event);
};

window.setWeatherMode = function (isMultiCityMode) {
    applyWeatherMode(Boolean(isMultiCityMode));
};

window.saveCurrentCityToFavorites = async function (event) {
    if (event && typeof event.preventDefault === "function") {
        event.preventDefault();
    }

    const cityInput = document.getElementById("cityInput");
    const city = cityInput ? cityInput.value.trim() : "";

    if (!city) {
        setStatus(document.getElementById("favoritesStatus"), "Inserisci una citta valida prima di salvarla.");
        return;
    }

    if (addFavoriteCity(city)) {
        await renderFavoriteForecasts();
        setStatus(document.getElementById("favoritesStatus"), `${city} salvata nei preferiti.`);
        return;
    }

    setStatus(document.getElementById("favoritesStatus"), `${city} e gia nei preferiti.`);
};

window.refreshFavoriteForecasts = async function () {
    await renderFavoriteForecasts();
};

window.clearFavoriteCities = async function () {
    clearFavoriteCitiesStorage();
    await renderFavoriteForecasts();
    setStatus(document.getElementById("favoritesStatus"), "Preferiti svuotati.");
};

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("searchForm");
    if (form) {
        form.addEventListener("submit", window.searchWeather);
    }

    const simpleButton = document.getElementById("simpleButton");
    if (simpleButton) {
        simpleButton.addEventListener("click", window.searchSimpleWeather);
    }

    const currentButton = document.getElementById("currentWeatherButton");
    if (currentButton) {
        currentButton.addEventListener("click", window.searchCurrentWeather);
    }

    const saveFavoriteButton = document.getElementById("saveFavoriteButton");
    if (saveFavoriteButton) {
        saveFavoriteButton.addEventListener("click", window.saveCurrentCityToFavorites);
    }

    const refreshFavoritesButton = document.getElementById("refreshFavoritesButton");
    if (refreshFavoritesButton) {
        refreshFavoritesButton.addEventListener("click", window.refreshFavoriteForecasts);
    }

    const clearFavoritesButton = document.getElementById("clearFavoritesButton");
    if (clearFavoritesButton) {
        clearFavoritesButton.addEventListener("click", window.clearFavoriteCities);
    }

    const modeToggle = document.getElementById("multiCityModeToggle");
    if (modeToggle) {
        modeToggle.addEventListener("change", () => {
            applyWeatherMode(modeToggle.checked);
        });
        applyWeatherMode(modeToggle.checked);
    }

    const unitSelect = document.getElementById("unitSelect");
    if (unitSelect) {
        unitSelect.addEventListener("change", () => {
            renderFavoriteForecasts();
        });
    }

    renderFavoriteForecasts();
});

function normalizeDays(rawValue) {
    const parsed = Number.parseInt(rawValue, 10);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 7) {
        return null;
    }

    return parsed;
}

function setLoadingState(button, isLoading) {
    if (!button) {
        return;
    }

    if (!button.dataset.defaultLabel) {
        button.dataset.defaultLabel = button.textContent;
    }

    if (!button.dataset.loadingLabel) {
        button.dataset.loadingLabel = "Caricamento...";
    }

    button.disabled = isLoading;
    button.textContent = isLoading ? button.dataset.loadingLabel : button.dataset.defaultLabel;
}

function setStatus(statusDiv, message) {
    if (!statusDiv) {
        return;
    }

    statusDiv.textContent = message;
}

function renderMessage(container, message, variant) {
    container.replaceChildren();

    const alert = document.createElement("div");
    alert.className = `alert alert-${variant} mb-0`;
    alert.setAttribute("role", "alert");
    alert.textContent = message;
    container.appendChild(alert);
}

async function renderFavoriteForecasts() {
    const statusDiv = document.getElementById("favoritesStatus");
    const resultsDiv = document.getElementById("favoritesResults");
    const unitSelect = document.getElementById("unitSelect");

    if (!resultsDiv) {
        return;
    }

    const favorites = getFavoriteCities();
    resultsDiv.replaceChildren();

    if (favorites.length === 0) {
        setStatus(statusDiv, "Nessuna citta preferita salvata.");
        resultsDiv.appendChild(createEmptyFavoritesState());
        return;
    }

    setStatus(statusDiv, `Caricamento previsioni per ${favorites.length} citta preferite...`);

    try {
        if (window.weatherServiceReady) {
            await window.weatherServiceReady;
        }

        const unit = unitSelect ? unitSelect.value : "celsius";
        const forecasts = await Promise.all(
            favorites.map(async (city) => ({
                city,
                forecast: await window.getWeatherForecast(city, 7)
            }))
        );

        const fragment = document.createDocumentFragment();

        for (const { city, forecast } of forecasts) {
            fragment.appendChild(createFavoriteCitySection(city, forecast, unit));
        }

        resultsDiv.appendChild(fragment);
        setStatus(statusDiv, `Mostrate le previsioni a 7 giorni per ${favorites.length} citta preferite.`);
    } catch (err) {
        setStatus(statusDiv, err.message || "Errore nel caricamento dei preferiti.");
    }
}

function createEmptyFavoritesState() {
    const empty = document.createElement("div");
    empty.className = "favorite-city-card";

    const title = document.createElement("p");
    title.className = "mb-1 fw-semibold";
    title.textContent = "Nessuna citta preferita ancora salvata.";

    const text = document.createElement("p");
    text.className = "mb-0 text-white-50";
    text.textContent = "Usa il pulsante 'Salva preferito' per aggiungere una citta e vedere qui le sue previsioni a 7 giorni.";

    empty.append(title, text);
    return empty;
}

function createFavoriteCitySection(city, forecast, unit) {
    const section = document.createElement("section");
    section.className = "favorite-city-card";

    const header = document.createElement("div");
    header.className = "favorite-city-header";

    const titleBlock = document.createElement("div");
    const title = document.createElement("h3");
    title.className = "favorite-city-name";
    title.textContent = city;

    const subtitle = document.createElement("div");
    subtitle.className = "text-white-50 small";
    subtitle.textContent = "Previsioni dei prossimi 7 giorni";

    titleBlock.append(title, subtitle);

    const actions = document.createElement("div");
    actions.className = "favorite-city-actions";

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "btn btn-sm btn-outline-danger";
    removeButton.textContent = "Rimuovi";
    removeButton.addEventListener("click", async () => {
        removeFavoriteCity(city);
        await renderFavoriteForecasts();
    });

    actions.appendChild(removeButton);
    header.append(titleBlock, actions);
    section.appendChild(header);

    if (!forecast || forecast.error) {
        const alert = document.createElement("div");
        alert.className = "alert alert-danger mb-0";
        alert.setAttribute("role", "alert");
        alert.textContent = forecast?.message || "Errore durante il recupero delle previsioni.";
        section.appendChild(alert);
        return section;
    }

    const daily = forecast.daily || {};
    const totalDays = Math.min(
        7,
        daily.time?.length ?? 0,
        daily.temperature_2m_max?.length ?? 0,
        daily.temperature_2m_min?.length ?? 0,
        daily.windspeed_10m_max?.length ?? 0,
        daily.relative_humidity_2m_max?.length ?? 0,
        daily.weathercode?.length ?? 0
    );

    const grid = document.createElement("div");
    grid.className = "favorite-forecast-grid forecast-grid forecast-grid--compact";

    for (let index = 0; index < totalDays; index++) {
        grid.appendChild(createFavoriteForecastDayCard({
            date: daily.time[index],
            max: convertTemp(daily.temperature_2m_max[index], unit),
            min: convertTemp(daily.temperature_2m_min[index], unit),
            wind: Number(daily.windspeed_10m_max[index]),
            humidity: daily.relative_humidity_2m_max[index],
            code: daily.weathercode[index],
            unit
        }));
    }

    section.appendChild(grid);
    return section;
}

function createFavoriteForecastDayCard({ date, max, min, wind, humidity, code, unit }) {
    const col = document.createElement("div");
    col.className = "forecast-mini-wrap";

    const card = document.createElement("article");
    card.className = "favorite-mini-card h-100";

    const header = document.createElement("div");
    header.className = "favorite-mini-header";

    const dateEl = document.createElement("div");
    dateEl.className = "favorite-mini-date";
    dateEl.textContent = date;

    const badge = document.createElement("span");
    badge.className = "badge rounded-pill result-badge favorite-mini-badge";
    badge.textContent = getWeatherDescription(code);
    
    header.append(dateEl, badge);

    const meta = document.createElement("div");
    meta.className = "favorite-mini-meta";
    meta.textContent = `Max ${formatNumber(max)}\u00B0 ${unitSymbol(unit)} | Min ${formatNumber(min)}\u00B0 ${unitSymbol(unit)} | Vento ${formatNumber(wind)} km/h | Umidita ${formatNumber(humidity)}%`;

    card.append(header, meta);
    col.appendChild(card);
    return col;
}

function getFavoriteCities() {
    const rawValue = readLocalStorageValue(FAVORITES_STORAGE_KEY);
    if (!rawValue) {
        return [];
    }

    try {
        const parsed = JSON.parse(rawValue);
        if (!Array.isArray(parsed)) {
            return [];
        }

        const seen = new Set();
        const cities = [];

        for (const entry of parsed) {
            const city = typeof entry === "string" ? entry.trim() : "";
            if (!city) {
                continue;
            }

            const normalized = city.toLowerCase();
            if (seen.has(normalized)) {
                continue;
            }

            seen.add(normalized);
            cities.push(city);
        }

        return cities;
    } catch {
        return [];
    }
}

function addFavoriteCity(city) {
    const trimmedCity = typeof city === "string" ? city.trim() : "";
    if (!trimmedCity) {
        return false;
    }

    const favorites = getFavoriteCities();
    const normalized = trimmedCity.toLowerCase();
    if (favorites.some((entry) => entry.toLowerCase() === normalized)) {
        return false;
    }

    favorites.push(trimmedCity);
    writeLocalStorageValue(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    return true;
}

function removeFavoriteCity(city) {
    const normalized = normalizeCityName(city);
    const favorites = getFavoriteCities().filter((entry) => entry.toLowerCase() !== normalized);
    writeLocalStorageValue(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
}

function clearFavoriteCitiesStorage() {
    removeLocalStorageValue(FAVORITES_STORAGE_KEY);
}

function normalizeCityName(city) {
    return typeof city === "string" ? city.trim().toLowerCase() : "";
}

function readLocalStorageValue(key) {
    const storage = getBrowserStorage("localStorage");
    if (!storage) {
        return null;
    }

    try {
        return storage.getItem(key);
    } catch {
        return null;
    }
}

function writeLocalStorageValue(key, value) {
    const storage = getBrowserStorage("localStorage");
    if (!storage) {
        return;
    }

    try {
        storage.setItem(key, value);
    } catch {
        // Ignore storage failures.
    }
}

function removeLocalStorageValue(key) {
    const storage = getBrowserStorage("localStorage");
    if (!storage) {
        return;
    }

    try {
        storage.removeItem(key);
    } catch {
        // Ignore storage failures.
    }
}

function getBrowserStorage(storageName) {
    try {
        if (typeof window === "undefined") {
            return null;
        }

        const storage = window[storageName];
        return storage ?? null;
    } catch {
        return null;
    }
}

function applyWeatherMode(isMultiCityMode) {
    const singleSearchPanel = document.getElementById("singleSearchPanel");
    const multiCityPanel = document.getElementById("multiCityPanel");
    const currentStatus = document.getElementById("currentStatus");
    const currentResults = document.getElementById("currentResults");
    const status = document.getElementById("status");
    const results = document.getElementById("results");

    if (singleSearchPanel) {
        singleSearchPanel.classList.toggle("invisible", isMultiCityMode);
        singleSearchPanel.setAttribute("aria-hidden", String(isMultiCityMode));
    }

    if (multiCityPanel) {
        multiCityPanel.classList.toggle("d-none", !isMultiCityMode);
    }

    if (currentStatus) {
        currentStatus.classList.toggle("d-none", !isMultiCityMode);
    }

    if (currentResults) {
        currentResults.classList.toggle("d-none", !isMultiCityMode);
    }

    if (status) {
        status.classList.toggle("d-none", isMultiCityMode);
    }

    if (results) {
        results.classList.toggle("d-none", isMultiCityMode);
    }
}

async function searchCurrentCities(event) {
    if (event && typeof event.preventDefault === "function") {
        event.preventDefault();
    }

    const modeToggle = document.getElementById("multiCityModeToggle");
    if (modeToggle && !modeToggle.checked) {
        modeToggle.checked = true;
        applyWeatherMode(true);
    }

    const cityInput = document.getElementById("multiCityInput");
    const unitSelect = document.getElementById("unitSelect");
    const resultsDiv = document.getElementById("currentResults");
    const statusDiv = document.getElementById("currentStatus");
    const searchButton = document.getElementById("currentWeatherButton");

    const cities = parseCities(cityInput.value);
    const unit = unitSelect.value;

    resultsDiv.replaceChildren();
    setStatus(statusDiv, "");

    if (cities.length === 0) {
        renderMessage(resultsDiv, "Inserisci almeno una citta valida.", "warning");
        return;
    }

    setLoadingState(searchButton, true);
    setStatus(statusDiv, `Recupero meteo attuale per ${cities.length} citta...`);

    try {
        if (window.weatherServiceReady) {
            await window.weatherServiceReady;
        }

        const results = await window.getCurrentWeatherForCities(cities);

        if (results && results.error) {
            setStatus(statusDiv, "");
            renderMessage(resultsDiv, results.message, "danger");
            return;
        }

        if (!Array.isArray(results) || results.length === 0) {
            setStatus(statusDiv, "");
            renderMessage(resultsDiv, "Nessun dato meteo disponibile.", "danger");
            return;
        }

        const fragment = document.createDocumentFragment();
        let successCount = 0;

        for (const result of results) {
            if (result && !result.error) {
                successCount += 1;
            }

            fragment.appendChild(createCurrentWeatherCard(result, unit));
        }

        resultsDiv.appendChild(fragment);
        setStatus(statusDiv, `Mostrate ${successCount} schede meteo per ${cities.length} citta.`);
    } catch (err) {
        setStatus(statusDiv, "Ricerca non riuscita.");
        renderMessage(resultsDiv, err.message || "Errore imprevisto durante la ricerca.", "danger");
    } finally {
        setLoadingState(searchButton, false);
    }
}

async function searchForecast(event, { simpleMode, daysOverride }) {
    if (event && typeof event.preventDefault === "function") {
        event.preventDefault();
    }

    const cityInput = document.getElementById("cityInput");
    const unitSelect = document.getElementById("unitSelect");
    const daysInput = document.getElementById("daysInput");
    const resultsDiv = document.getElementById("results");
    const statusDiv = document.getElementById("status");
    const searchButton = document.getElementById(simpleMode ? "simpleButton" : "searchButton");

    const city = cityInput.value.trim();
    const unit = unitSelect.value;
    const days = daysOverride ?? normalizeDays(daysInput.value);

    resultsDiv.replaceChildren();
    setStatus(statusDiv, "");

    if (!city) {
        renderMessage(resultsDiv, "Inserisci una citta valida.", "warning");
        return;
    }

    if (days === null) {
        renderMessage(resultsDiv, "Il numero di giorni deve essere compreso tra 1 e 7.", "warning");
        return;
    }

    setLoadingState(searchButton, true);
    setStatus(statusDiv, simpleMode ? "Recupero vista semplice a 5 giorni..." : "Recupero previsioni in corso...");

    try {
        if (window.weatherServiceReady) {
            await window.weatherServiceReady;
        }

        const result = await window.getWeatherForecast(city, days);

        if (result.error) {
            setStatus(statusDiv, "");
            renderMessage(resultsDiv, result.message, "danger");
            return;
        }

        const daily = result.daily || {};
        const totalDays = Math.min(
            days,
            daily.time?.length ?? 0,
            daily.temperature_2m_max?.length ?? 0,
            daily.temperature_2m_min?.length ?? 0,
            daily.windspeed_10m_max?.length ?? 0,
            daily.relative_humidity_2m_max?.length ?? 0,
            daily.weathercode?.length ?? 0
        );

        if (totalDays === 0) {
            setStatus(statusDiv, "");
            renderMessage(resultsDiv, "I dati ricevuti non sono completi.", "danger");
            return;
        }

        if (simpleMode) {
            renderSimpleForecast(resultsDiv, daily, unit, totalDays);
            setStatus(statusDiv, `Vista semplice: mostrate ${totalDays} previsioni per ${city}.`);
            return;
        }

        const fragment = document.createDocumentFragment();

        for (let i = 0; i < totalDays; i++) {
            fragment.appendChild(createWeatherCard({
                date: daily.time[i],
                max: convertTemp(daily.temperature_2m_max[i], unit),
                min: convertTemp(daily.temperature_2m_min[i], unit),
                wind: Number(daily.windspeed_10m_max[i]),
                humidity: daily.relative_humidity_2m_max[i],
                code: daily.weathercode[i],
                unit
            }));
        }

        resultsDiv.appendChild(fragment);
        setStatus(statusDiv, `Mostrate ${totalDays} previsioni per ${city}.`);
    } catch (err) {
        setStatus(statusDiv, "Ricerca non riuscita.");
        renderMessage(resultsDiv, err.message || "Errore imprevisto durante la ricerca.", "danger");
    } finally {
        setLoadingState(searchButton, false);
    }
}

function createWeatherCard({ date, max, min, wind, humidity, code, unit }) {
    const col = document.createElement("div");
    col.className = "forecast-card-wrap";

    const card = document.createElement("article");
    card.className = "card weather-card h-100 p-3 rounded-4";

    const img = document.createElement("img");
    img.className = "weather-img mb-3";
    img.src = getWeatherImage(code);
    img.alt = `Immagine meteo per il codice ${code}`;

    const dateEl = document.createElement("h5");
    dateEl.className = "card-title mb-3";
    dateEl.textContent = date;

    const maxLine = buildMetricLine("Max", `${formatNumber(max)}° ${unitSymbol(unit)}`, getTempAlertIcon(max, unit));
    const minLine = buildMetricLine("Min", `${formatNumber(min)}° ${unitSymbol(unit)}`);
    const windLine = buildMetricLine("Vento", `${formatNumber(wind)} km/h`, getWindAlertIcon(wind));
    const humidityLine = buildMetricLine("Umidita", `${formatNumber(humidity)}%`);

    card.append(img, dateEl, maxLine, minLine, windLine, humidityLine);
    col.appendChild(card);
    return col;
}

function createCurrentWeatherCard(result, unit) {
    const col = document.createElement("div");
    col.className = "col-12 col-md-6 col-xl-4";

    const card = document.createElement("article");
    card.className = "card current-weather-card h-100 p-3 rounded-4";

    if (!result || result.error) {
        const title = document.createElement("h5");
        title.className = "card-title mb-3";
        title.textContent = result?.city || "Citta";

        const alert = document.createElement("div");
        alert.className = "alert alert-danger mb-0";
        alert.setAttribute("role", "alert");
        alert.textContent = result?.message || "Errore durante il recupero del meteo.";

        card.append(title, alert);
        col.appendChild(card);
        return col;
    }

    const current = result.current || {};

    const img = document.createElement("img");
    img.className = "weather-img mb-3";
    img.src = getWeatherImage(current.weather_code);
    img.alt = `Immagine meteo per ${result.city}`;

    const cityEl = document.createElement("h5");
    cityEl.className = "card-title mb-2";
    cityEl.textContent = result.city;

    const descEl = document.createElement("p");
    descEl.className = "text-white-50 mb-3";
    descEl.textContent = `${getWeatherDescription(current.weather_code)}${current.is_day === 0 ? " - notte" : " - giorno"}`;

    const tempLine = buildMetricLine("Temperatura", `${formatNumber(convertTemp(current.temperature_2m, unit))}\u00B0 ${unitSymbol(unit)}`);
    const feelsLine = buildMetricLine("Percepita", `${formatNumber(convertTemp(current.apparent_temperature, unit))}\u00B0 ${unitSymbol(unit)}`);
    const humidityLine = buildMetricLine("Umidita", `${formatNumber(current.relative_humidity_2m)}%`);
    const windLine = buildMetricLine("Vento", `${formatNumber(current.wind_speed_10m)} km/h`);
    const gustLine = buildMetricLine("Raffiche", `${formatNumber(current.wind_gusts_10m)} km/h`);
    const timeLine = buildMetricLine("Aggiornato", current.time || "n/d");

    card.append(img, cityEl, descEl, tempLine, feelsLine, humidityLine, windLine, gustLine, timeLine);
    col.appendChild(card);
    return col;
}

function parseCities(rawValue) {
    const seen = new Set();
    const cities = [];
    const entries = String(rawValue || "").split(/[\n,;]+/);

    for (const entry of entries) {
        const city = entry.trim();
        if (!city) {
            continue;
        }

        const normalized = city.toLowerCase();
        if (seen.has(normalized)) {
            continue;
        }

        seen.add(normalized);
        cities.push(city);
    }

    return cities;
}

function renderSimpleForecast(resultsDiv, daily, unit, totalDays) {
    const wrapper = document.createElement("div");
    wrapper.className = "forecast-card-wrap forecast-simple-wrap";

    const list = document.createElement("div");
    list.className = "list-group simple-forecast-list";

    for (let i = 0; i < totalDays; i++) {
        const item = document.createElement("div");
        item.className = "list-group-item simple-forecast-item";

        const header = document.createElement("div");
        header.className = "d-flex justify-content-between align-items-start gap-3";

        const titleBlock = document.createElement("div");
        const dateEl = document.createElement("h5");
        dateEl.className = "mb-1";
        dateEl.textContent = daily.time[i];

        const descEl = document.createElement("div");
        descEl.className = "text-white-50 small";
        descEl.textContent = `${getWeatherDescription(daily.weathercode[i])} - vento ${formatNumber(daily.windspeed_10m_max[i])} km/h - umidita ${formatNumber(daily.relative_humidity_2m_max[i])}%`;

        titleBlock.append(dateEl, descEl);

        const tempBlock = document.createElement("div");
        tempBlock.className = "text-end";

        const maxEl = document.createElement("div");
        maxEl.className = "fw-semibold";
        maxEl.textContent = `Max: ${formatNumber(convertTemp(daily.temperature_2m_max[i], unit))}\u00B0 ${unitSymbol(unit)}`;

        const minEl = document.createElement("div");
        minEl.className = "text-white-50";
        minEl.textContent = `Min: ${formatNumber(convertTemp(daily.temperature_2m_min[i], unit))}\u00B0 ${unitSymbol(unit)}`;

        tempBlock.append(maxEl, minEl);
        header.append(titleBlock, tempBlock);
        item.appendChild(header);
        list.appendChild(item);
    }

    wrapper.appendChild(list);
    resultsDiv.appendChild(wrapper);
}

function buildMetricLine(label, value, trailingNode) {
    const line = document.createElement("p");
    line.className = "card-text mb-2";

    const labelStrong = document.createElement("strong");
    labelStrong.textContent = `${label}: `;

    line.appendChild(labelStrong);
    line.appendChild(document.createTextNode(value));

    if (trailingNode) {
        line.appendChild(document.createTextNode(" "));
        line.appendChild(trailingNode);
    }

    return line;
}

function getTempAlertIcon(temp, unit) {
    const alertType = getTempAlertType(temp, unit);
    if (!alertType) {
        return null;
    }

    return createTooltipIcon(
        alertType === "cold" ? "bi-thermometer-snow text-info" : "bi-thermometer-sun text-danger",
        alertType === "cold" ? "Very cold" : "Very hot"
    );
}

function getWindAlertIcon(wind) {
    if (Number(wind) <= 10) {
        return null;
    }

    return createTooltipIcon("bi-exclamation-triangle text-warning", "Strong wind");
}

function createTooltipIcon(iconClass, title) {
    const icon = document.createElement("i");
    icon.className = `bi ${iconClass} ms-1`;
    icon.setAttribute("data-bs-toggle", "tooltip");
    icon.setAttribute("title", title);

    if (window.bootstrap && typeof window.bootstrap.Tooltip === "function") {
        window.setTimeout(() => {
            new bootstrap.Tooltip(icon);
        }, 0);
    }

    return icon;
}

function formatNumber(value) {
    const numericValue = Number(value);
    if (!Number.isFinite(numericValue)) {
        return "n/d";
    }

    return numericValue.toFixed(1);
}
