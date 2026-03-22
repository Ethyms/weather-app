import { getWeatherForecast, getCurrentWeatherForCities, clearWeatherCache } from "../js/weatherService.js";
import { mockFetchSuccess } from "./mockFetch.js";

async function runTests() {
    console.log("Running tests...");

    mockFetchSuccess();
    clearWeatherCache();

    const result = await getWeatherForecast("Milan");

    console.assert(result.daily !== undefined, "Should return weather data");

    const errorResult = await getWeatherForecast("");
    console.assert(errorResult.error === true, "Should handle empty input");

    const originalFetch = globalThis.fetch;
    let fetchCalls = 0;
    globalThis.fetch = async (...args) => {
        fetchCalls += 1;
        return originalFetch(...args);
    };

    clearWeatherCache();
    const cachedFirst = await getWeatherForecast("Cacheville", 2);
    const cachedSecond = await getWeatherForecast("Cacheville", 2);

    console.assert(cachedFirst.daily !== undefined, "First cached request should return data");
    console.assert(cachedSecond.daily !== undefined, "Second cached request should return data");
    console.assert(fetchCalls === 2, "Repeated identical requests should reuse cache");

    globalThis.fetch = originalFetch;

    console.assert(typeof window.getWeatherDescription === "function", "Should expose weather descriptions");
    console.assert(typeof window.searchSimpleWeather === "function", "Should expose simple forecast search");
    console.assert(typeof window.setWeatherMode === "function", "Should expose weather mode toggle");
    console.assert(window.getWeatherDescription(0) === "Sereno", "Should map code 0 to a readable description");

    const currentResults = await getCurrentWeatherForCities(["Roma", "Milano"]);
    console.assert(Array.isArray(currentResults), "Should return a list of current weather results");
    console.assert(currentResults.length === 2, "Should return one result per city");
    console.assert(currentResults[0].current !== undefined, "Should include current weather data");
    console.assert(typeof window.searchCurrentWeather === "function", "Should expose the multi-city search handler");

    console.log("Tests completed");
}

runTests();
