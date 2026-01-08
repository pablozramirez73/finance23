# API Research - Finance Screener

## API Selezionata: Alpha Vantage

Alpha Vantage è stata scelta come provider principale per i dati finanziari. È un servizio affidabile e ufficialmente licenziato da NASDAQ.

### Caratteristiche Principali

- **Dati in tempo reale e storici**: 20+ anni di dati storici
- **Molteplici risoluzioni temporali**: Intraday (1min, 5min, 15min, 30min, 60min), Daily, Weekly, Monthly
- **Formati supportati**: JSON e CSV
- **Indicatori tecnici**: 60+ indicatori tecnici disponibili
- **Dati fondamentali**: Bilanci, rendiconti di cassa, dividendi, split azionari
- **Notizie e sentiment**: API per notizie di mercato e analisi sentiment
- **Supporto MCP**: Disponibile come MCP server per integrazione con AI agents

### Endpoint Principali per il Progetto

#### 1. Time Series Stock Data APIs
- **TIME_SERIES_INTRADAY**: Dati intraday con OHLCV (Open, High, Low, Close, Volume)
- **TIME_SERIES_DAILY**: Dati giornalieri
- **TIME_SERIES_DAILY_ADJUSTED**: Dati giornalieri aggiustati per split/dividendi
- **TIME_SERIES_WEEKLY**: Dati settimanali
- **TIME_SERIES_MONTHLY**: Dati mensili

#### 2. Quote Endpoint
- **GLOBAL_QUOTE**: Quote di mercato aggiornate per un singolo simbolo
- **REALTIME_BULK_QUOTES**: Quote in bulk per fino a 100 simboli (Premium)

#### 3. Ticker Search
- **SYMBOL_SEARCH**: Ricerca di simboli e aziende per nome o ticker

#### 4. Company Overview
- **OVERVIEW**: Informazioni fondamentali sull'azienda (PE ratio, dividend yield, market cap, ecc.)

#### 5. Technical Indicators
- **SMA, EMA, RSI, MACD, STOCH, ADX, ecc.**: 60+ indicatori tecnici disponibili

### Parametri Comuni

```
Endpoint base: https://www.alphavantage.co/query

Parametri richiesti:
- function: Tipo di API (es. TIME_SERIES_DAILY, GLOBAL_QUOTE, SYMBOL_SEARCH)
- symbol: Simbolo del titolo (es. IBM, AAPL)
- apikey: Chiave API personale (ottenibile gratuitamente)

Parametri opzionali:
- interval: Per dati intraday (1min, 5min, 15min, 30min, 60min)
- outputsize: compact (ultimi 100 dati) o full (dati completi)
- datatype: json (default) o csv
- adjusted: true (default) per dati aggiustati, false per raw
- extended_hours: true (default) per includere pre/post-market
```

### Limiti di Utilizzo

- **Piano Gratuito**: Limitazioni su numero di richieste al minuto e al mese
- **Piani Premium**: Accesso completo ai dati in tempo reale e storico
- **Rate Limiting**: Implementare cache e batch requests per ottimizzare l'utilizzo

### Implementazione nel Progetto

1. **Backend Integration**: Creare un servizio Node.js che interagisce con Alpha Vantage API
2. **Caching**: Implementare Redis o in-memory cache per ridurre le richieste API
3. **Database**: Salvare i dati storici nel database per analisi offline
4. **Screening Logic**: Implementare filtri personalizzabili basati sui dati recuperati
5. **Real-time Updates**: Aggiornare i dati periodicamente (es. ogni 5-15 minuti)

### Alternativa: Finnhub

Se Alpha Vantage presenta limitazioni:
- **Finnhub** offre API simili con buona documentazione
- Supporta dati real-time, notizie, e screening
- Ha piani gratuiti e premium

### Prossimi Passi

1. Ottenere una chiave API gratuita da Alpha Vantage
2. Implementare il servizio di data retrieval nel backend
3. Creare le procedure tRPC per il screening
4. Testare gli endpoint API
5. Implementare la logica di caching e aggiornamento dati
