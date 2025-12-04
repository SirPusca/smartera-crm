# Smartera CRM - Gestionale Vendite Immobiliari

## Overview
Un gestionale CRM completo per agenzie immobiliari e venditori sviluppato da Smartera. Permette di monitorare le performance commerciali rispetto ai target, gestire clienti, appuntamenti, preventivi e vendite.

## Current State
- Frontend React completato con tutte le pagine e componenti
- Backend API completato con tutti gli endpoints CRUD
- Database PostgreSQL configurato e funzionante
- Applicazione funzionante su http://localhost:5000
- Sistema di autenticazione con session-based login
- Role-based access control (admin/venditore)
- Settings page per gestione obiettivi e pipeline vendita (solo admin)

## Authentication
- **Admin Account**: puscastanislav@gmail.com / Qwerty12345@! (username: immobilclub)
- **Ruoli**: admin (accesso completo), venditore (accesso limitato ai propri dati)
- **Pagina Login**: /login
- **Protezione routes**: Tutte le API richiedono autenticazione
- **Ownership check**: I venditori possono accedere solo ai propri record

## Recent Changes
- 2024-12-04: Implementata attribuzione venditore per admin
  - Backend arricchisce le risposte API con campo username per clienti, appuntamenti, preventivi e vendite
  - Helper enrichWithUsernames() per mappare userId a username
  - Pagine Clienti, Preventivi, Vendite mostrano colonna "Venditore" solo per admin
  - Dettaglio appuntamento in Agenda mostra "Venditore" solo per admin
  - Test E2E verificato il corretto funzionamento
- 2024-12-04: Implementato sistema di autenticazione completo
  - Login con email/password e bcrypt hashing
  - Session management con express-session
  - Middleware requireAuth e requireRole
  - Seeding automatico dell'admin account
  - AuthProvider e useAuth hook per il frontend
  - Pagina di login con form validato
  - Protezione routes basata su ruoli
  - Ownership check per tutti i record (clients, appointments, quotes, sales)
  - Menu Impostazioni e Utenti nascosti per i venditori
  - Pagina gestione utenti (/utenti) per creare ed eliminare utenti
- 2024-12-04: Aggiunta pagina Impostazioni (/impostazioni) per gestire obiettivi e pipeline
  - Gestione targets mensili con form completo
  - Gestione pipeline stages con creazione fasi di default
  - Conversione automatica salesAmountTarget da number a string nel backend
- 2024-12-03: CRM immobiliare MVP completato

## Project Architecture

### Frontend (React + TypeScript)
- **client/src/App.tsx**: Root component con AuthProvider, routing e sidebar
- **client/src/lib/auth.tsx**: AuthProvider context e useAuth hook
- **client/src/pages/**: Pagine principali
  - login.tsx: Pagina di login
  - dashboard.tsx: Dashboard con metriche e grafici
  - clients.tsx: Gestione anagrafica clienti
  - agenda.tsx: Calendario settimanale appuntamenti
  - quotes.tsx: Gestione preventivi
  - sales.tsx: Tracking vendite
  - users.tsx: Gestione utenti (admin only)
  - settings.tsx: Gestione obiettivi e pipeline vendita (admin only)
- **client/src/components/**: Componenti riutilizzabili
  - app-sidebar.tsx: Navigazione principale con filtro menu per ruolo
  - metric-card.tsx: Card metriche dashboard
  - weekly-calendar.tsx: Calendario settimanale
  - data-table.tsx: Tabella dati generica
  - *-form.tsx: Form per CRUD operazioni

### Backend (Express + TypeScript)
- **server/auth.ts**: Autenticazione e middleware
  - requireAuth: Verifica sessione utente
  - requireRole: Verifica ruolo utente
  - hashPassword/verifyPassword: Bcrypt hashing
  - seedAdminUser: Creazione admin account iniziale
- **server/routes.ts**: API endpoints con protezione auth e ownership check
- **server/storage.ts**: Database storage layer
- **server/db.ts**: Connessione PostgreSQL

### Database (PostgreSQL + Drizzle ORM)
- **shared/schema.ts**: Schema tabelle e tipi TypeScript
  - users: Utenti con ruoli (admin/venditore)
  - clients: Anagrafica clienti (userId per ownership)
  - appointments: Appuntamenti (userId per ownership)
  - contacts: Contatti/attività
  - quotes: Preventivi (userId per ownership)
  - sales: Vendite concluse (userId per ownership)
  - targets: Obiettivi settimanali/mensili
  - pipeline_stages: Fasi della pipeline di vendita

## API Endpoints

### Autenticazione
- POST /api/auth/login - Login con email/password
- POST /api/auth/logout - Logout
- GET /api/auth/me - Ottiene utente corrente

### Risorse (tutte protette)
- GET/POST /api/clients - Lista/crea clienti
- GET/PATCH/DELETE /api/clients/:id - Dettaglio/modifica/elimina cliente
- GET/POST /api/appointments - Lista/crea appuntamenti
- GET/PATCH/DELETE /api/appointments/:id - Dettaglio/modifica/elimina appuntamento
- GET/POST /api/quotes - Lista/crea preventivi
- GET/PATCH/DELETE /api/quotes/:id - Dettaglio/modifica/elimina preventivo
- GET/POST /api/sales - Lista/crea vendite
- GET/PATCH/DELETE /api/sales/:id - Dettaglio/modifica/elimina vendita

### Solo Admin
- GET/POST /api/users - Lista/crea utenti
- PATCH/DELETE /api/users/:id - Modifica/elimina utente
- GET/POST/PATCH /api/targets - Gestione obiettivi
- POST/PATCH/DELETE /api/pipeline-stages - Gestione pipeline

## User Preferences
- Interfaccia in italiano
- Design moderno e professionale
- Focus su efficienza e produttività

## Key Features
1. **Autenticazione**: Login sicuro con bcrypt e session
2. **Dashboard**: Visualizzazione performance vs target
3. **Anagrafica Clienti**: CRUD completo con ownership
4. **Agenda**: Calendario settimanale stile Google Calendar
5. **Preventivi**: Gestione offerte con categorizzazione
6. **Vendite**: Tracking vendite concluse con commissioni
7. **Ruoli**: Admin vede tutto, Venditore vede solo i propri dati
8. **Impostazioni**: Gestione obiettivi e pipeline (solo admin)
9. **Attribuzione Venditore**: Admin visualizza colonna "Venditore" in tutte le tabelle

## Deployment su Server Esterno

### Requisiti Server
- Node.js 18+ (consigliato Node.js 20 LTS)
- PostgreSQL 14+
- npm o yarn

### Variabili d'Ambiente Richieste
```bash
DATABASE_URL=postgresql://user:password@host:5432/database
SESSION_SECRET=una-stringa-segreta-molto-lunga-e-casuale
NODE_ENV=production
PORT=5000
```

### Passaggi per il Deployment

1. **Esportare il codice da Replit**
   - Clicca sui tre puntini (...) nel pannello Files
   - Seleziona "Download as ZIP"
   - Oppure connetti a GitHub e clona da lì

2. **Preparare il server**
   ```bash
   # Installare Node.js 20
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt-get install -y nodejs

   # Installare PostgreSQL
   sudo apt-get install -y postgresql postgresql-contrib
   ```

3. **Configurare il database**
   ```bash
   sudo -u postgres createdb smartera_crm
   sudo -u postgres createuser smartera_user -P
   sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE smartera_crm TO smartera_user;"
   ```

4. **Modifiche al codice prima del deploy**
   - Rinominare il progetto in `package.json`: `"name": "smartera-crm"`
   - In `vite.config.ts`, rimuovere i plugin Replit:
     - Rimuovere l'import di `@replit/vite-plugin-runtime-error-modal`
     - Rimuovere le righe che importano `@replit/vite-plugin-cartographer` e `@replit/vite-plugin-dev-banner`
   - Rimuovere le dipendenze Replit da `package.json` (devDependencies):
     - `@replit/vite-plugin-cartographer`
     - `@replit/vite-plugin-dev-banner`
     - `@replit/vite-plugin-runtime-error-modal`

5. **Installare e avviare**
   ```bash
   # Installare dipendenze
   npm install

   # Creare le tabelle del database
   npm run db:push

   # Build per produzione
   npm run build

   # Avviare l'applicazione
   npm start
   ```

6. **Configurare reverse proxy (opzionale ma consigliato)**
   ```nginx
   # Esempio configurazione Nginx
   server {
       listen 80;
       server_name tuodominio.com;

       location / {
           proxy_pass http://localhost:5000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

### Process Manager (consigliato)
Usa PM2 per mantenere l'app attiva:
```bash
npm install -g pm2
pm2 start npm --name "smartera-crm" -- start
pm2 save
pm2 startup
```
