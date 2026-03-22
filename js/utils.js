const WEATHER_IMAGE_MAP = {
    clear: svgDataUri(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" role="img" aria-label="Sereno">
            <defs>
                <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#0f172a"/>
                    <stop offset="100%" stop-color="#38bdf8"/>
                </linearGradient>
            </defs>
            <rect width="640" height="360" rx="28" fill="url(#g)"/>
            <circle cx="470" cy="110" r="58" fill="#fde68a"/>
            <circle cx="470" cy="110" r="84" fill="none" stroke="rgba(253,230,138,.28)" stroke-width="14"/>
            <text x="48" y="292" fill="#f8fafc" font-size="54" font-family="Arial, sans-serif" font-weight="700">SERENO</text>
        </svg>
    `),
    partlyCloudy: svgDataUri(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" role="img" aria-label="Parz. nuvoloso">
            <defs>
                <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#1e293b"/>
                    <stop offset="100%" stop-color="#94a3b8"/>
                </linearGradient>
            </defs>
            <rect width="640" height="360" rx="28" fill="url(#g)"/>
            <circle cx="210" cy="130" r="54" fill="#fde68a"/>
            <path d="M266 214h174c24 0 44-18 44-40s-20-40-44-40c-6-40-42-72-90-72-38 0-70 20-82 48-35 2-62 28-62 60 0 25 22 44 60 44z" fill="#e2e8f0"/>
            <text x="48" y="292" fill="#f8fafc" font-size="54" font-family="Arial, sans-serif" font-weight="700">VARIABILE</text>
        </svg>
    `),
    cloudy: svgDataUri(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" role="img" aria-label="Nuvoloso">
            <defs>
                <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#0f172a"/>
                    <stop offset="100%" stop-color="#64748b"/>
                </linearGradient>
            </defs>
            <rect width="640" height="360" rx="28" fill="url(#g)"/>
            <path d="M184 222h238c34 0 61-25 61-56s-27-56-61-56c-10-52-58-92-117-92-47 0-88 25-104 62-43 2-78 36-78 79 0 35 31 63 61 63z" fill="#cbd5e1"/>
            <text x="48" y="292" fill="#f8fafc" font-size="54" font-family="Arial, sans-serif" font-weight="700">NUVOLOSO</text>
        </svg>
    `),
    rain: svgDataUri(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" role="img" aria-label="Pioggia">
            <defs>
                <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#082f49"/>
                    <stop offset="100%" stop-color="#0ea5e9"/>
                </linearGradient>
            </defs>
            <rect width="640" height="360" rx="28" fill="url(#g)"/>
            <path d="M178 178h238c34 0 61-25 61-56s-27-56-61-56c-10-52-58-92-117-92-47 0-88 25-104 62-43 2-78 36-78 79 0 35 31 63 61 63z" fill="#e2e8f0"/>
            <path d="M205 250l-20 36" stroke="#7dd3fc" stroke-width="10" stroke-linecap="round"/>
            <path d="M270 250l-20 36" stroke="#7dd3fc" stroke-width="10" stroke-linecap="round"/>
            <path d="M335 250l-20 36" stroke="#7dd3fc" stroke-width="10" stroke-linecap="round"/>
            <path d="M400 250l-20 36" stroke="#7dd3fc" stroke-width="10" stroke-linecap="round"/>
            <text x="48" y="292" fill="#f8fafc" font-size="54" font-family="Arial, sans-serif" font-weight="700">PIOGGIA</text>
        </svg>
    `),
    snow: svgDataUri(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" role="img" aria-label="Neve">
            <defs>
                <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#0f172a"/>
                    <stop offset="100%" stop-color="#67e8f9"/>
                </linearGradient>
            </defs>
            <rect width="640" height="360" rx="28" fill="url(#g)"/>
            <path d="M180 182h238c34 0 61-25 61-56s-27-56-61-56c-10-52-58-92-117-92-47 0-88 25-104 62-43 2-78 36-78 79 0 35 31 63 61 63z" fill="#e2e8f0"/>
            <g fill="#e0f2fe">
                <circle cx="214" cy="256" r="12"/>
                <circle cx="286" cy="270" r="12"/>
                <circle cx="358" cy="256" r="12"/>
                <circle cx="430" cy="272" r="12"/>
            </g>
            <text x="48" y="292" fill="#f8fafc" font-size="54" font-family="Arial, sans-serif" font-weight="700">NEVE</text>
        </svg>
    `),
    storm: svgDataUri(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" role="img" aria-label="Temporale">
            <defs>
                <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#020617"/>
                    <stop offset="100%" stop-color="#475569"/>
                </linearGradient>
            </defs>
            <rect width="640" height="360" rx="28" fill="url(#g)"/>
            <path d="M190 178h238c34 0 61-25 61-56s-27-56-61-56c-10-52-58-92-117-92-47 0-88 25-104 62-43 2-78 36-78 79 0 35 31 63 61 63z" fill="#cbd5e1"/>
            <path d="M320 214l-38 70h42l-18 56 62-86h-42l16-40z" fill="#fde047"/>
            <text x="48" y="292" fill="#f8fafc" font-size="54" font-family="Arial, sans-serif" font-weight="700">TEMPORALE</text>
        </svg>
    `),
    default: svgDataUri(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" role="img" aria-label="Meteo">
            <defs>
                <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#111827"/>
                    <stop offset="100%" stop-color="#374151"/>
                </linearGradient>
            </defs>
            <rect width="640" height="360" rx="28" fill="url(#g)"/>
            <path d="M180 194h238c34 0 61-25 61-56s-27-56-61-56c-10-52-58-92-117-92-47 0-88 25-104 62-43 2-78 36-78 79 0 35 31 63 61 63z" fill="#d1d5db"/>
            <text x="48" y="292" fill="#f8fafc" font-size="54" font-family="Arial, sans-serif" font-weight="700">METEO</text>
        </svg>
    `)
};

window.getWeatherImage = function (code) {
    if (code === 0) return WEATHER_IMAGE_MAP.clear;
    if (code === 1 || code === 2) return WEATHER_IMAGE_MAP.partlyCloudy;
    if (code === 3) return WEATHER_IMAGE_MAP.cloudy;

    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
        return WEATHER_IMAGE_MAP.rain;
    }

    if (code >= 95) return WEATHER_IMAGE_MAP.storm;
    if (code >= 71 && code <= 77) return WEATHER_IMAGE_MAP.snow;

    return WEATHER_IMAGE_MAP.default;
};

window.getWeatherDescription = function (code) {
    const numericCode = Number(code);

    if (numericCode === 0) return "Sereno";
    if (numericCode === 1 || numericCode === 2) return "Parz. nuvoloso";
    if (numericCode === 3) return "Nuvoloso";

    if ((numericCode >= 51 && numericCode <= 67) || (numericCode >= 80 && numericCode <= 82)) {
        return "Pioggia";
    }

    if (numericCode >= 71 && numericCode <= 77) return "Neve";
    if (numericCode >= 95) return "Temporale";

    return "Meteo variabile";
};

window.unitSymbol = function (unit) {
    if (unit === "celsius") return "C";
    if (unit === "fahrenheit") return "F";
    return "K";
};

window.convertTemp = function (temp, unit) {
    const numericTemp = Number(temp);
    if (!Number.isFinite(numericTemp)) return Number.NaN;

    if (unit === "fahrenheit") return (numericTemp * 9 / 5) + 32;
    if (unit === "kelvin") return numericTemp + 273.15;
    return numericTemp;
};

window.getTempAlertType = function (temp, unit) {
    const numericTemp = Number(temp);
    if (!Number.isFinite(numericTemp)) return null;

    let celsius = numericTemp;
    if (unit === "fahrenheit") celsius = (numericTemp - 32) * 5 / 9;
    if (unit === "kelvin") celsius = numericTemp - 273.15;

    if (celsius < 5) return "cold";
    if (celsius > 30) return "hot";
    return null;
};

window.getTempAlert = function (temp, unit) {
    const alertType = window.getTempAlertType(temp, unit);
    if (alertType === "cold") {
        return `<i class="bi bi-thermometer-snow text-info" data-bs-toggle="tooltip" title="Very cold"></i>`;
    }
    if (alertType === "hot") {
        return `<i class="bi bi-thermometer-sun text-danger" data-bs-toggle="tooltip" title="Very hot"></i>`;
    }

    return "";
};

function svgDataUri(svg) {
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg.trim())}`;
}
