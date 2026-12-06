# RupeeTrade — Indian Stock Market Paper Trading App

A Java Spring Boot + React + MySQL starter for NSE/BSE watchlists, quote monitoring and simulated trading. Orders are paper trades only; no broker/exchange order is placed.

## Requirements
- Java 17+
- Maven 3.9+
- Node.js 20+
- MySQL 8+
- Twelve Data API key (optional for demo mode; Indian exchange entitlements may require a paid plan/add-on)

## 1. Database
Create a MySQL database and run `database/schema.sql` in MySQL Workbench or:
```sql
SOURCE /full/path/to/database/schema.sql;
```
Default local config is `stock_market`, user `root`, password `root`. Change it in `backend/src/main/resources/application.properties` or set environment variables `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`.

## 2. Market data key
Create a Twelve Data account and copy your API key. Set `TWELVE_DATA_API_KEY` in your environment. Without a key the app returns clearly labelled demo quotes; those are NOT live prices.

PowerShell:
```powershell
$env:TWELVE_DATA_API_KEY="YOUR_KEY"
```
Provider data coverage, exchange permissions, delays and rate limits depend on your Twelve Data plan. The app calls the quote endpoint for the selected/listed stocks and refreshes the dashboard every 60 seconds while open. This is polling, not a WebSocket tick feed. The Twelve Data Basic plan lists real-time US equities, not unrestricted real-time Indian equities; verify NSE access and display rights in your account before expecting live NSE quotes.

## 3. Run backend
```powershell
cd backend
mvn spring-boot:run
```
Backend: http://localhost:8080

## 4. Run frontend (new terminal)
```powershell
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

## Demo behaviour
- Initial local demo profile is user ID 1.
- Default virtual cash is ₹1,000,000.
- Buy/sell changes the simulated cash balance and trade ledger.
- Watchlist is saved in MySQL.
- No registration, JWT or real broker connection is included in this educational MVP. Add authentication and broker OAuth before exposing it publicly.

## Main API
- `GET /api/market/stocks` — quote list
- `GET /api/market/{symbol}` — one quote
- `GET /api/portfolio` — holdings and cash summary
- `GET /api/trades` — trade history
- `POST /api/trades` — `{ "symbol":"RELIANCE", "side":"BUY", "quantity":2 }`
- `GET /api/watchlist`
- `POST /api/watchlist/{symbol}`
- `DELETE /api/watchlist/{symbol}`

## Important market-data note
The app's default list contains NSE symbols. Confirm each symbol and exchange parameter against your market-data provider's symbol directory. Do not treat demo/fallback values as tradable market quotes. Exchange market-data display and redistribution may require a suitable commercial licence.
