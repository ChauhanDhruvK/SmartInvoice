# Phase 2.1 — Project foundation improvements

**Status** — Complete for the requested scope. No authentication, business modules, or Phase 3 work was introduced.

## Changes

- Both original lockfiles matched their manifests. Earlier npm attempts reported tarball warnings and an unwritable default cache. Both original installs succeeded with a fresh writable cache. The precise cause of the earlier tarball warnings was not confirmed.
- Added Supertest 7.3.2 as a backend development dependency and updated its lockfile. No existing direct dependency was removed or upgraded. Corrected the backend entry point and replaced the placeholder test script.
- Centralized environment validation, retained default port 5000 and development mode, and normalized the allowed origin. Updated the backend example. The frontend example already had the required API base.
- Mongoose uses the URI database path. Only URIs without a database retain the previous smartinvoice default. Review any previously ignored explicit database path before restarting.
- Added safe database errors, HTTP shutdown before database disconnection, reusable JSON 404 and error middleware, and a testable Express factory.
- Preserved the status card, added concurrent cancellable checks, improved narrow-screen wrapping and separated configuration, network, timeout and API failures from a confirmed database disconnection.
- Added root setup, troubleshooting and Windows PowerShell instructions.

## Verification

Linux cloud workspace, Node.js 24.22.3, npm 11.19.1. Used a writable temporary npm cache with automatic audit and funding messages disabled.

| Check | Result |
| --- | --- |
| npm ci --prefix backend | Passed, 132 packages added |
| npm ci --prefix frontend | Passed, 221 packages added |
| npm test --prefix backend | Passed, 16 tests, 0 failures, 0 skipped |
| npm run lint --prefix frontend | Passed |
| npm run build --prefix frontend | Passed, 2303 modules transformed |

Supertest exercised welcome, health, CORS, connected and disconnected states, invalid routes, malformed JSON and unexpected exceptions. Other tests covered environment validation, URI selection, mocked Mongoose lifecycle and sanitized connection failures. Child processes simulated SIGINT and SIGTERM with process.emit and verified that HTTP closed before mocked database disconnection.

## Boundaries

No live Atlas access, credential verification, Windows execution or browser layout testing. The build verifies compilation. Set VITE_API_URL before building for deployment. Health reports Mongoose state and exposes the connected database name as required by the existing dashboard. The HTTP listener remains loopback-only. CI and production hardening remain outside this phase.
