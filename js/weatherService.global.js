window.weatherServiceReady = import("./weatherService.js")
    .then(({ getWeatherForecast, getCurrentWeatherForCities, clearWeatherCache, setWeatherCacheStorage }) => {
        window.getWeatherForecast = getWeatherForecast;
        window.getCurrentWeatherForCities = getCurrentWeatherForCities;
        window.clearWeatherCache = clearWeatherCache;
        window.setWeatherCacheStorage = setWeatherCacheStorage;
        return getWeatherForecast;
    })
    .catch((err) => {
        console.error("Impossibile inizializzare il servizio meteo", err);
        window.getWeatherForecast = async function () {
            return {
                error: true,
                message: "Servizio meteo non disponibile al momento."
            };
        };
        window.getCurrentWeatherForCities = async function () {
            return {
                error: true,
                message: "Servizio meteo non disponibile al momento."
            };
        };
        window.clearWeatherCache = function () {};
        window.setWeatherCacheStorage = function () {};
        return window.getWeatherForecast;
    });
