# Corso AI AI-SWE-07

Progetto didattico per una semplice **Weather App** in JavaScript, con una UI web compatta e tre suite di test separate realizzate con strumenti e approcci diversi:

- `test_ ChatGPT/`
- `test_Copilot/`
- `test_Gemini/`

L'app recupera le previsioni meteo tramite **Open-Meteo** e mostra i dati giornalieri con immagini SVG locali, simboli e alert visivi.

## Funzionalita

- Ricerca meteo per citta
- Scelta dell'unita di misura: Celsius, Fahrenheit, Kelvin
- Selezione dei giorni da visualizzare
- Vista semplice dedicata a 5 giorni
- Toggle per passare dalla ricerca singola al meteo attuale multi-città
- Meteo attuale per più città in schede affiancate
- Città preferite salvabili con persistenza locale
- Previsioni a 7 giorni mostrate automaticamente per ogni città preferita
- Visualizzazione di:
  - temperatura massima
  - temperatura minima
  - vento massimo
  - umidita massima
  - icona meteo associata al codice della previsione
- Alert visivi per temperature molto alte o molto basse
- Form accessibile con etichette esplicite e messaggi di stato
- Cache lato client per evitare richieste duplicate sulla stessa citta e sugli stessi giorni
- Rendering dei risultati senza concatenazione diretta di HTML per i dati dinamici

## Struttura del progetto

```text
Corso AI AI-SWE-03/
|-- index.html
|-- package.json
|-- get_weather.py
|-- js/
|   |-- ui.js
|   |-- utils.js
|   |-- weatherService.js
|   `-- weatherService.global.js
|-- test_ ChatGPT/
|   |-- mockFetch.js
|   |-- test.html
|   |-- test.js
|   `-- weatherService.test.js
|-- test_Copilot/
|   |-- test_Copilot.html
|   |-- test_Copilot_tests.js
|   |-- README_TEST_COPILOT.md
|   `-- QUICK_START_TEST_COPILOT.txt
`-- test_Gemini/
    |-- test.html
    |-- test_runner.js
    `-- app_tests.js
```

## Tecnologie usate

- HTML5
- CSS3
- JavaScript ES6+
- Bootstrap 5.3 via CDN
- Bootstrap Icons via CDN
- API pubbliche di Open-Meteo
- Python 3 per il piccolo helper `get_weather.py`

## Requisiti

- Un browser moderno
- Connessione Internet, perche:
  - Bootstrap viene caricato da CDN
  - i dati meteo arrivano dalle API Open-Meteo
- Per testare l'app e consigliabile avviarla in `localhost`, cosi si evitano problemi con il caricamento delle risorse e con alcune funzionalita del browser

## Avvio dell'app

### Opzione consigliata: server locale

Da dentro la cartella del progetto:

```bash
python -m http.server 8000
```

Se preferisci usare npm, puoi anche lanciare:

```bash
npm run serve
```

Poi apri nel browser:

```text
http://localhost:8000/index.html
```

### Opzione rapida

Puoi anche aprire `index.html` direttamente nel browser, ma per i test e molto meglio usare un server locale. In questo modo riduci il rischio di problemi con fetch, cache e caricamento delle risorse.

## Uso dell'app

1. Inserisci il nome di una citta
2. Scegli l'unita di misura
3. Imposta il numero di giorni da visualizzare
4. Premi **Cerca**

## Logica principale

- `js/weatherService.js`
  - recupera coordinate geografiche e previsioni da Open-Meteo
  - mantiene una cache locale con TTL di 1 ora per geocoding e forecast
  - espone uno storage astratto per adattarsi ad ambienti multipiattaforma
  - gestisce gli errori con un oggetto standardizzato `{ error: true, message }`
- `js/utils.js`
  - converte le temperature
  - mappa i codici meteo a immagini SVG locali
  - genera simboli e alert visivi
- `js/ui.js`
  - legge i valori dal form
  - valida l'input lato interfaccia
  - renderizza le card dei risultati con DOM API
  - offre anche una vista semplice a 5 giorni
  - gestisce un toggle tra ricerca singola e meteo multi-città
  - supporta il meteo attuale multi-città
  - gestisce il salvataggio delle città preferite
  - carica automaticamente le previsioni a 7 giorni per i preferiti
  - attiva i tooltip Bootstrap
- `css/weather-app.css`
  - contiene lo stile locale dell'app, separato dall'HTML
  - sfrutta Bootstrap per la griglia, i pulsanti e i componenti base

## Test

Il progetto include tre ambienti di test separati:

- **ChatGPT**: test con mock e verifica del servizio meteo
- **Copilot**: test runner interattivo in HTML con suite completa
- **Gemini**: test essenziali con runner dedicato

### Esecuzione dei test Copilot

Apri:

```text
test_Copilot/test_Copilot.html
```

Poi avvia la suite con il pulsante presente nella pagina.

### Nota sui test online

Alcuni test che chiamano `getWeatherForecast()` richiedono Internet e possono fallire se:

- sei offline
- Open-Meteo non risponde
- la geocodifica non trova la citta richiesta

## File importanti

- [`index.html`](./index.html) - interfaccia principale della weather app
- [`js/utils.js`](./js/utils.js) - funzioni di supporto
- [`js/weatherService.js`](./js/weatherService.js) - servizio meteo in formato ES module
- [`js/weatherService.global.js`](./js/weatherService.global.js) - wrapper globale che espone il modulo alla UI classica, `clearWeatherCache()` e `setWeatherCacheStorage()`
- [`js/ui.js`](./js/ui.js) - logica di rendering della pagina
- [`get_weather.py`](./get_weather.py) - helper Python standalone per interrogare Open-Meteo

## API utilizzate

- Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
- Forecast: `https://api.open-meteo.com/v1/forecast`

## Stato del progetto

Il progetto e pensato come esercizio ed esperimento didattico e come base per confrontare output e test generati da strumenti AI diversi.

## Migliorie applicate nel clone

- lingua e encoding uniformati nella UI
- form ripulito con label, stato di caricamento e validazione
- immagine meteo locale tramite SVG inline per evitare dipendenze remote
- servizio meteo centralizzato nel modulo ES ed esposto alla UI tramite wrapper leggero
- helper Python reso realmente funzionante

## Licenza

Non specificata nel repository.
