from __future__ import annotations

import json
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.parse import quote
from urllib.request import urlopen


def getWeather(city: str, days: int = 3) -> dict[str, Any]:
    """
    Recupera le previsioni meteo per una citta tramite Open-Meteo.

    La funzione valida l'input, recupera le coordinate geografiche e poi
    scarica la previsione giornaliera per il numero di giorni richiesto.
    """
    trimmed_city = city.strip() if isinstance(city, str) else ""

    if not trimmed_city:
        return {"error": True, "message": "Il nome della citta non puo essere vuoto."}

    try:
        forecast_days = int(days)
    except (TypeError, ValueError):
        return {"error": True, "message": "Il numero di giorni deve essere un intero."}

    if forecast_days < 1 or forecast_days > 7:
        return {"error": True, "message": "Il numero di giorni deve essere compreso tra 1 e 7."}

    try:
        safe_city = quote(trimmed_city)
        geo_url = f"https://geocoding-api.open-meteo.com/v1/search?name={safe_city}&count=1&language=it&format=json"
        geo_data = _read_json(geo_url)

        if not geo_data.get("results"):
            return {"error": True, "message": "Citta non trovata."}

        location = geo_data["results"][0]
        latitude = location["latitude"]
        longitude = location["longitude"]

        weather_url = (
            "https://api.open-meteo.com/v1/forecast"
            f"?latitude={latitude}"
            f"&longitude={longitude}"
            "&daily=temperature_2m_max,temperature_2m_min,weathercode,windspeed_10m_max,relative_humidity_2m_max"
            f"&forecast_days={forecast_days}"
            "&timezone=auto"
        )
        weather_data = _read_json(weather_url)

        if "daily" not in weather_data:
            return {"error": True, "message": "La risposta del meteo non e completa."}

        return {
            "city": location.get("name", trimmed_city),
            "days": forecast_days,
            "latitude": latitude,
            "longitude": longitude,
            "daily": weather_data["daily"],
        }
    except (HTTPError, URLError):
        return {"error": True, "message": "Impossibile contattare il servizio meteo."}
    except (KeyError, TypeError, ValueError, json.JSONDecodeError):
        return {"error": True, "message": "La risposta del meteo non e valida."}


def _read_json(url: str) -> dict[str, Any]:
    with urlopen(url, timeout=10) as response:
        payload = response.read().decode("utf-8")
        return json.loads(payload)


if __name__ == "__main__":
    result = getWeather("Rome", 3)

    if result.get("error"):
        print(f"Errore: {result['message']}")
    else:
        print("Citta:", result["city"])
        print("Giorni:", result["days"])
        print("Date:", result["daily"]["time"])
        print("Temperature max:", result["daily"]["temperature_2m_max"])
