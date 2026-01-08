# Finance Screener - TODO

## Database & Schema
- [x] Creare tabella stocks con informazioni base
- [x] Creare tabella stock_history per storico prezzi
- [x] Creare tabella watchlist per monitoraggio personale
- [x] Creare tabella alerts per notifiche su variazioni di prezzo
- [x] Creare tabella screening_results per salvare risultati di screening

## Backend - Data Retrieval
- [x] Ricercare e configurare API per Google Finance (Alpha Vantage)
- [x] Implementare funzione di fetch dati finanziari
- [x] Implementare cache dei dati per ottimizzare le richieste
- [x] Creare procedure tRPC per retrieving dati

## Backend - Procedures tRPC
- [x] Creare procedure per screening con filtri
- [x] Creare procedure CRUD per watchlist
- [x] Creare procedure per gestione alerts
- [ ] Creare procedure per recupero storico prezzi
- [ ] Creare procedure per statistiche e analitiche

## Frontend - Layout & Navigation
- [x] Implementare navigazione principale (Screening, Watchlist, Alerts)
- [x] Implementare design minimalista scandinavo
- [x] Configurare tipografia (sans-serif nera audace per titoli)
- [x] Creare componente Navigation con autenticazione

## Frontend - Pages
- [x] Creare homepage con landing page
- [x] Creare pagina Screening con filtri personalizzabili
- [x] Creare pagina Watchlist con gestione titoli
- [x] Creare pagina Alerts con gestione notifiche
- [ ] Creare pagina Dashboard con widget principali
- [ ] Creare pagina dettagli titolo con grafici

## Frontend - Screening Page
- [x] Creare interfaccia di ricerca con filtri personalizzabili
- [x] Implementare tabella interattiva
- [x] Aggiungere visualizzazione risultati screening
- [x] Implementare azioni rapide (aggiungi a watchlist)

## Frontend - Dashboard
- [ ] Creare dashboard con widget principali
- [ ] Implementare grafici finanziari (candele, linee, istogrammi)
- [ ] Visualizzare statistiche di mercato
- [ ] Mostrare performance watchlist

## Frontend - Watchlist
- [x] Creare pagina watchlist personale
- [x] Implementare gestione titoli (rimuovi)
- [x] Visualizzare performance e variazioni di prezzo
- [x] Aggiungere azioni rapide per ogni titolo

## Frontend - Alerts & Notifications
- [x] Creare interfaccia per gestione alerts
- [x] Implementare sistema di creazione alerts
- [x] Implementare toggle attivazione/disattivazione
- [ ] Aggiungere notifiche push
- [ ] Creare storico notifiche

## UI Components
- [x] Creare componenti riutilizzabili (Card, Table, Input, Select)
- [ ] Implementare modali per dettagli titoli
- [x] Creare form per creazione alerts
- [x] Implementare loading states e empty states

## Grafici Finanziari
- [ ] Integrare libreria Recharts per grafici
- [ ] Creare grafico candele (candlestick)
- [ ] Creare grafico linee
- [ ] Creare grafico istogrammi (volume)
- [ ] Implementare zoom e pan interattivi

## Testing
- [ ] Scrivere vitest per procedures tRPC
- [ ] Testare logica di screening e filtri
- [ ] Testare CRUD operazioni watchlist
- [ ] Testare gestione alerts

## Deployment & Optimization
- [ ] Ottimizzare performance query database
- [ ] Implementare caching strategico
- [ ] Testare responsività su mobile
- [ ] Preparare per deployment
