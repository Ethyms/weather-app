const CACHE_PREFIX = "weather-app-cache";
const CACHE_TTL_MS = 60 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 10000;

const cacheStorage = createCacheStorage();
const cacheMemory = new Map();

export async function getWeatherForecast(city, days = 3) {
    try {
        const trimmedCity = typeof city === "string" ? city.trim() : "";
        const forecastDays = Number.parseInt(days, 10);

        if (!trimmedCity) {
            throw new Error("Inserisci il nome di una citta.");
        }

        if (!Number.isInteger(forecastDays) || forecastDays < 1 || forecastDays > 7) {
            throw new Error("Il numero di giorni deve essere compreso tra 1 e 7.");
        }

        const normalizedCity = normalizeCity(trimmedCity);
        const cacheKey = buildCacheKey(normalizedCity, forecastDays);
        const cachedResult = readCache(cacheKey);

        if (cachedResult) {
            return cachedResult;
        }

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

        try {
            const coordinates = await getCoordinates(trimmedCity, controller.signal);
            const forecast = await fetchForecast(coordinates, forecastDays, controller.signal);

            writeCache(cacheKey, forecast);
            return forecast;
        } finally {
            clearTimeout(timeoutId);
        }
    } catch (err) {
        if (err.name === "AbortError") {
            return { error: true, message: "La richiesta ha impiegato troppo tempo. Riprova tra poco." };
        }

        return { error: true, message: err.message || "Errore imprevisto durante il recupero del meteo." };
    }
}

export async function getCurrentWeatherForCities(cities = []) {
    try {
        const cityList = normalizeCityList(cities);

        if (cityList.length === 0) {
            throw new Error("Inserisci almeno una citta valida.");
        }

        const currentWeatherResults = await Promise.all(
            cityList.map((city) => getCurrentWeatherForCity(city))
        );

        return currentWeatherResults;
    } catch (err) {
        return { error: true, message: err.message || "Errore imprevisto durante il recupero del meteo attuale." };
    }
}

export function clearWeatherCache() {
    cacheMemory.clear();
    cacheStorage.clear();
}

export function setWeatherCacheStorage(storage) {
    clearWeatherCache();
    cacheStorage.setAdapter(storage);
}

async function getCoordinates(city, signal) {
    const normalizedCity = normalizeCity(city);
    const cacheKey = buildCacheKey(`geo:${normalizedCity}`);
    const cachedCoordinates = readCache(cacheKey);

    if (cachedCoordinates) {
        return cachedCoordinates;
    }

    const safeCity = encodeURIComponent(city);
    const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${safeCity}&count=1&language=it&format=json`,
        { signal }
    );

    if (!geoRes.ok) {
        throw new Error("Errore durante la ricerca della citta.");
    }

    const geoData = await geoRes.json();
    if (!geoData.results || geoData.results.length === 0) {
        throw new Error("Citta non trovata.");
    }

    const coordinates = {
        latitude: geoData.results[0].latitude,
        longitude: geoData.results[0].longitude
    };

    writeCache(cacheKey, coordinates);
    return coordinates;
}

async function getCurrentWeatherForCity(city) {
    const trimmedCity = typeof city === "string" ? city.trim() : "";

    if (!trimmedCity) {
        return { city: "", error: true, message: "Inserisci una citta valida." };
    }

    const normalizedCity = normalizeCity(trimmedCity);
    const cacheKey = buildCacheKey(`current:${normalizedCity}`);
    const cachedWeather = readCache(cacheKey);

    if (cachedWeather) {
        return cachedWeather;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
        const coordinates = await getCoordinates(trimmedCity, controller.signal);
        const currentWeather = await fetchCurrentWeather(coordinates, controller.signal);
        const payload = {
            city: trimmedCity,
            ...currentWeather
        };

        writeCache(cacheKey, payload);
        return payload;
    } catch (err) {
        if (err.name === "AbortError") {
            return {
                city: trimmedCity,
                error: true,
                message: "La richiesta ha impiegato troppo tempo. Riprova tra poco."
            };
        }

        return {
            city: trimmedCity,
            error: true,
            message: err.message || "Errore imprevisto durante il recupero del meteo attuale."
        };
    } finally {
        clearTimeout(timeoutId);
    }
}

async function fetchCurrentWeather({ latitude, longitude }, signal) {
    const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m&timezone=auto`,
        { signal }
    );

    if (!weatherRes.ok) {
        throw new Error("Errore durante il recupero del meteo attuale.");
    }

    const data = await weatherRes.json();
    if (!data.current) {
        throw new Error("La risposta del meteo attuale non e completa.");
    }

    return {
        current: data.current,
        current_units: data.current_units || {}
    };
}

async function fetchForecast({ latitude, longitude }, days, signal) {
    const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=temperature_2m_max,temperature_2m_min,weathercode,windspeed_10m_max,relative_humidity_2m_max&forecast_days=${days}&timezone=auto`,
        { signal }
    );

    if (!weatherRes.ok) {
        throw new Error("Errore durante il recupero delle previsioni.");
    }

    const data = await weatherRes.json();
    if (!data.daily || !Array.isArray(data.daily.time)) {
        throw new Error("La risposta del meteo non e completa.");
    }

    return data;
}

function normalizeCity(city) {
    return city.trim().toLowerCase();
}

function normalizeCityList(cities) {
    const rawList = Array.isArray(cities)
        ? cities
        : String(cities)
            .split(/[\n,;]+/);

    const seen = new Set();
    const normalizedList = [];

    for (const entry of rawList) {
        const trimmed = typeof entry === "string" ? entry.trim() : "";
        if (!trimmed) {
            continue;
        }

        const normalized = normalizeCity(trimmed);
        if (seen.has(normalized)) {
            continue;
        }

        seen.add(normalized);
        normalizedList.push(trimmed);
    }

    return normalizedList;
}

function buildCacheKey(...parts) {
    return [CACHE_PREFIX, ...parts].join(":");
}

function readCache(key) {
    const memoryEntry = cacheMemory.get(key);
    if (memoryEntry) {
        if (memoryEntry.expiresAt > Date.now()) {
            return memoryEntry.value;
        }

        cacheMemory.delete(key);
    }

    const storedEntry = cacheStorage.get(key);
    if (!storedEntry) {
        return null;
    }

    if (storedEntry.expiresAt <= Date.now()) {
        cacheStorage.remove(key);
        return null;
    }

    cacheMemory.set(key, storedEntry);
    return storedEntry.value;
}

function writeCache(key, value) {
    const entry = {
        expiresAt: Date.now() + CACHE_TTL_MS,
        value
    };

    cacheMemory.set(key, entry);
    cacheStorage.set(key, entry);
}

function createCacheStorage() {
    let adapter = createDefaultStorageAdapter();

    return {
        get(key) {
            return adapter.get(key);
        },
        set(key, entry) {
            adapter.set(key, entry);
        },
        remove(key) {
            adapter.remove(key);
        },
        clear() {
            for (const key of adapter.keys()) {
                adapter.remove(key);
            }
        },
        setAdapter(nextAdapter) {
            adapter = normalizeAdapter(nextAdapter);
        }
    };
}

function createDefaultStorageAdapter() {
    const browserStorage = getBrowserStorage("localStorage");
    if (browserStorage) {
        return normalizeAdapter(browserStorage);
    }

    return normalizeAdapter(createMemoryStorage());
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

function normalizeAdapter(storage) {
    const fallback = createMemoryStorage();
    const adapter = storage ?? fallback;

    return {
        get(key) {
            return readStoredEntry(adapter, key);
        },
        set(key, entry) {
            writeStoredEntry(adapter, key, entry);
        },
        remove(key) {
            removeStoredEntry(adapter, key);
        },
        keys() {
            if (typeof adapter.keys === "function") {
                return adapter.keys().filter((key) => key.startsWith(CACHE_PREFIX));
            }

            return listStoredKeys(adapter).filter((key) => key.startsWith(CACHE_PREFIX));
        }
    };
}

function createMemoryStorage() {
    const store = new Map();

    return {
        getItem(key) {
            return store.has(key) ? store.get(key) : null;
        },
        setItem(key, value) {
            store.set(key, value);
        },
        removeItem(key) {
            store.delete(key);
        },
        clear() {
            store.clear();
        },
        key(index) {
            return Array.from(store.keys())[index] ?? null;
        },
        keys() {
            return Array.from(store.keys());
        },
        get length() {
            return store.size;
        }
    };
}

function readStoredEntry(adapter, key) {
    try {
        const rawValue = adapter.getItem ? adapter.getItem(key) : null;
        if (!rawValue) {
            return null;
        }

        return JSON.parse(rawValue);
    } catch {
        return null;
    }
}

function writeStoredEntry(adapter, key, entry) {
    try {
        if (typeof adapter.setItem === "function") {
            adapter.setItem(key, JSON.stringify(entry));
        }
    } catch {
        // Ignore storage failures and keep the in-memory cache working.
    }
}

function removeStoredEntry(adapter, key) {
    try {
        if (typeof adapter.removeItem === "function") {
            adapter.removeItem(key);
        }
    } catch {
        // Ignore storage failures and keep the in-memory cache working.
    }
}

function listStoredKeys(adapter) {
    try {
        if (typeof adapter.length === "number" && typeof adapter.key === "function") {
            const keys = [];
            for (let index = 0; index < adapter.length; index++) {
                const key = adapter.key(index);
                if (key) {
                    keys.push(key);
                }
            }

            return keys;
        }
    } catch {
        // Ignore storage failures and keep the in-memory cache working.
    }

    return [];
}
