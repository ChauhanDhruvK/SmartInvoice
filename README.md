# SmartInvoice

SmartInvoice is a MERN invoicing project for small and medium businesses. Phase 2.1 provides a connection dashboard and JSON health endpoints. Invoice workflows and authentication are outside this phase.

## Stack and layout

Use Node.js 24 LTS with npm 11. The frontend uses React, Vite, JavaScript, Axios and Lucide React. The CommonJS backend uses Express, Mongoose, MongoDB Atlas, dotenv and CORS. Development tooling includes Nodemon, ESLint, Node's test runner and Supertest.

```text
backend/
  src/
    config/       Environment validation and MongoDB lifecycle
    middleware/   JSON error handlers
    app.js        Express application factory and routes
    server.js     Startup and shutdown
  test/           Mocked backend and HTTP tests
frontend/
  src/
    services/     Axios client and status checks
    App.jsx       Dashboard
    main.jsx      React entry point
  public/         Static assets
docs/             Phase reports
```

## Install and verify on Windows

Open PowerShell in the repository root. Each project has its own lockfile. Stop running development servers before clean installation because npm ci replaces node_modules.

```powershell
node --version
npm --version
npm ci --prefix backend
npm ci --prefix frontend
npm test --prefix backend
npm run lint --prefix frontend
npm run build --prefix frontend
```

Backend tests use mock connections and temporary loopback ports. They require no Atlas credentials or running services. The frontend build writes frontend/dist. Set VITE_API_URL before building a deployable bundle because Vite embeds it at build time.

## Local configuration

Keep working .env files. Create only missing files from the examples.

```powershell
if (!(Test-Path backend/.env)) { Copy-Item backend/.env.example backend/.env }
if (!(Test-Path frontend/.env)) { Copy-Item frontend/.env.example frontend/.env }
```

| File | Variable | Meaning |
| --- | --- | --- |
| backend/.env | PORT | Integer 1–65535, defaults to 5000 |
| backend/.env | NODE_ENV | development (default), test or production |
| backend/.env | CLIENT_URL | Required browser origin, e.g. http://localhost:5173 |
| backend/.env | MONGO_URI | Required mongodb:// or mongodb+srv:// development connection string |
| frontend/.env | VITE_API_URL | Required absolute HTTP(S) API base, e.g. http://127.0.0.1:5000/api |

For a new setup, replace the backend example placeholders privately with a development Atlas URI. Percent-encode reserved characters in credentials. Never commit secrets or put them in VITE_ variables, which are visible to browsers.

**Check the URI database path before startup.** An explicit path now selects the database, including a path that was previously overridden. For the original database use /smartinvoice before any query string. A missing database path retains smartinvoice for compatibility. Use separate development and production databases. The authSource option controls authentication independently.

## Run locally

Startup connects to the configured database. Use a development environment. In one PowerShell terminal run the following from the repository root.

```powershell
npm run dev --prefix backend
```

Use `npm start --prefix backend` to run without Nodemon. Express listens on 127.0.0.1 after MongoDB connects. Ctrl+C requests shutdown.

In a second terminal at the root start Vite.

```powershell
npm run dev --prefix frontend
```

Open http://localhost:5173 using the exact origin configured in CLIENT_URL. The dashboard checks both services concurrently on mount. Reload to check again.

## API

| GET path | Expected result |
| --- | --- |
| / | 200 welcome JSON |
| /api/health | 200 Express health JSON |
| /api/health/database | 200 with connected database name or 503 when disconnected |

Unknown routes return 404. Error responses contain success=false and a safe message. The database endpoint reports Mongoose connection state without issuing a database ping.

```powershell
Invoke-RestMethod http://127.0.0.1:5000/
Invoke-RestMethod http://127.0.0.1:5000/api/health
Invoke-RestMethod http://127.0.0.1:5000/api/health/database
```

## Troubleshooting

- If PowerShell blocks npm.ps1, use npm.cmd for the same commands.
- For npm cache permission errors, set `$env:npm_config_cache = Join-Path $env:TEMP 'smartinvoice-npm'` and retry npm ci. Keep integrity and TLS checks enabled.
- If startup fails, check the reported variable, port availability, Atlas development access list, DNS and database user permissions. Avoid sharing your URI in logs.
- For a CORS failure, match CLIENT_URL to the browser origin including host and port. localhost and 127.0.0.1 are distinct origins.
- For Check VITE_API_URL or Invalid response, verify the API base includes /api. Restart Vite after edits and rebuild any static bundle.
- Unreachable or Timed out indicates a request failure. Disconnected indicates a database state reported by the API. Initial database connection failure prevents HTTP startup.
