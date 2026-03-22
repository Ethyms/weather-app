function createFetchMock({
    geoOk = true,
    geoResults = [
        {
            latitude: 45.4642,
            longitude: 9.19
        }
    ],
    weatherOk = true,
    weatherData = {
        daily: {
            time: ["2026-03-21", "2026-03-22", "2026-03-23"],
            temperature_2m_max: [18, 19, 20],
            temperature_2m_min: [8, 9, 10],
            weathercode: [0, 1, 3],
            windspeed_10m_max: [5, 7, 9],
            relative_humidity_2m_max: [60, 65, 70]
        }
    }
} = {}) {
    const calls = [];

    window.fetch = async (url) => {
        const urlString = String(url);
        calls.push(urlString);

        if (urlString.includes("geocoding-api.open-meteo.com")) {
            return {
                ok: geoOk,
                async json() {
                    return {
                        results: geoResults
                    };
                }
            };
        }

        if (urlString.includes("api.open-meteo.com")) {
            return {
                ok: weatherOk,
                async json() {
                    return weatherData;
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

    return calls;
}

function addResult(name, passed, details = "") {
    const li = document.createElement("li");
    li.className = "list-group-item";
    li.innerHTML = `
        <div class="d-flex align-items-start gap-3">
            <span class="badge rounded-pill ${passed ? "text-bg-success" : "text-bg-danger"}">${passed ? "PASS" : "FAIL"}</span>
            <div class="flex-grow-1 min-w-0">
                <div class="fw-semibold">${name}</div>
                ${details ? `<div class="text-body-secondary small mt-1 text-break">${details}</div>` : ""}
            </div>
        </div>
    `;
    document.getElementById("results").appendChild(li);
}

async function runTests() {
    const tests = [
        {
            name: "Should return weather data",
            setupMock: {},
            assertion: async ({ result, calls }) => ({
                passed: result.daily !== undefined && calls.length === 2,
                details: ""
            }),
            args: ["Milan"]
        },
        {
            name: "Should handle empty input",
            setupMock: {},
            assertion: async ({ result, calls }) => ({
                passed: result.error === true && result.message === "City required" && calls.length === 0,
                details: ""
            }),
            args: [""]
        },
        {
            name: "Should handle unknown city",
            setupMock: {
                geoResults: []
            },
            assertion: async ({ result, calls }) => ({
                passed: result.error === true && result.message === "City not found" && calls.length === 1,
                details: ""
            }),
            args: ["Atlantis"]
        },
        {
            name: "Should handle Geo API error",
            setupMock: {
                geoOk: false
            },
            assertion: async ({ result, calls }) => ({
                passed: result.error === true && result.message === "Geo API error" && calls.length === 1,
                details: ""
            }),
            args: ["Milan"]
        },
        {
            name: "Should handle Weather API error",
            setupMock: {
                weatherOk: false
            },
            assertion: async ({ result, calls }) => ({
                passed: result.error === true && result.message === "Weather API error" && calls.length === 2,
                details: ""
            }),
            args: ["Milan"]
        },
        {
            name: "Should encode cities with spaces",
            setupMock: {},
            assertion: async ({ calls }) => ({
                passed: calls[0].includes("name=New%20York"),
                details: calls[0]
            }),
            args: ["New York"]
        },
        {
            name: "Should trim input",
            setupMock: {},
            assertion: async ({ calls }) => ({
                passed: calls[0].includes("name=Milan") && !calls[0].includes("%20Milan%20"),
                details: calls[0]
            }),
            args: ["   Milan   "]
        },
        {
            name: "Should use default days",
            setupMock: {},
            assertion: async ({ calls }) => ({
                passed: calls[1].includes("forecast_days=3"),
                details: calls[1]
            }),
            args: ["Milan"]
        },
        {
            name: "Should use custom days",
            setupMock: {},
            assertion: async ({ calls }) => ({
                passed: calls[1].includes("forecast_days=5"),
                details: calls[1]
            }),
            args: ["Milan", 5]
        },
        {
            name: "Should handle invalid geo response",
            setupMock: {
                geoResults: null
            },
            assertion: async ({ result, calls }) => ({
                passed: result.error === true && result.message === "City not found" && calls.length === 1,
                details: ""
            }),
            args: ["Milan"]
        }
    ];

    let passedCount = 0;
    let failedCount = 0;

    for (const test of tests) {
        try {
            const calls = createFetchMock(test.setupMock);
            const result = await getWeatherForecast(...test.args);
            const outcome = await test.assertion({ result, calls });

            addResult(test.name, outcome.passed, outcome.details || "");
            if (outcome.passed) {
                passedCount++;
            } else {
                failedCount++;
            }
        } catch (err) {
            addResult(test.name, false, err.message);
            failedCount++;
        }
    }

    document.getElementById("summary").textContent =
        `Tests completed: ${passedCount} passed, ${failedCount} failed`;
}

runTests();
