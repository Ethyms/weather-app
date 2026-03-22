export function mockFetchSuccess() {
    globalThis.fetch = async (url) => {
        const requestUrl = new URL(String(url));

        if (requestUrl.hostname.includes("geocoding-api.open-meteo.com")) {
            const city = decodeURIComponent(requestUrl.searchParams.get("name") || "").trim();

            if (!city || city.includes("XyZaBcDeF12345NonExistentCity")) {
                return {
                    ok: true,
                    async json() {
                        return { results: [] };
                    }
                };
            }

            const coords = getMockCoordinates(city);

            return {
                ok: true,
                async json() {
                    return {
                        results: [
                            {
                                name: city,
                                latitude: coords.latitude,
                                longitude: coords.longitude
                            }
                        ]
                    };
                }
            };
        }

        if (requestUrl.hostname.includes("api.open-meteo.com") && requestUrl.searchParams.has("current")) {
            return {
                ok: true,
                async json() {
                    return {
                        current: {
                            time: "2026-03-22T12:00",
                            temperature_2m: 18.2,
                            relative_humidity_2m: 61,
                            apparent_temperature: 17.4,
                            is_day: 1,
                            weather_code: 1,
                            wind_speed_10m: 11.3,
                            wind_direction_10m: 220,
                            wind_gusts_10m: 19.1
                        },
                        current_units: {
                            temperature_2m: "°C",
                            relative_humidity_2m: "%",
                            apparent_temperature: "°C",
                            wind_speed_10m: "km/h",
                            wind_direction_10m: "°",
                            wind_gusts_10m: "km/h"
                        }
                    };
                }
            };
        }

        if (requestUrl.hostname.includes("api.open-meteo.com")) {
            return {
                ok: true,
                async json() {
                    return {
                        daily: {
                            time: ["2026-03-21", "2026-03-22", "2026-03-23"],
                            temperature_2m_max: [18, 19, 20],
                            temperature_2m_min: [8, 9, 10],
                            weathercode: [0, 1, 3],
                            windspeed_10m_max: [5, 7, 9],
                            relative_humidity_2m_max: [60, 65, 70]
                        }
                    };
                }
            };
        }

        return {
            ok: false,
            async json() {
                return {};
            }
        };
    };
}

function getMockCoordinates(city) {
    const normalized = city.trim().toLowerCase();
    const map = {
        roma: { latitude: 41.9028, longitude: 12.4964 },
        milano: { latitude: 45.4642, longitude: 9.19 },
        napoli: { latitude: 40.8518, longitude: 14.2681 },
        torino: { latitude: 45.0703, longitude: 7.6869 },
        bari: { latitude: 41.1171, longitude: 16.8719 },
        londra: { latitude: 51.5072, longitude: -0.1276 },
        paris: { latitude: 48.8566, longitude: 2.3522 }
    };

    return map[normalized] || { latitude: 45.4642, longitude: 9.19 };
}
