# XAUUSD Trading Bot Dashboard

A full-stack XAU/USD (gold) trading bot with a real-time React dashboard. The Python bot executes strategies via MetaTrader 5 (MT5); the dashboard lets you monitor, control, and configure it from the browser.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at /api)
- `pnpm --filter @workspace/dashboard run dev` — run the dashboard (port 23183, proxied at /)
- `python3 main.py` — start the Python trading bot (watchdog entry point)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 (Node.js bridge between dashboard and Python bot)
- Dashboard: React 19 + Vite + TailwindCSS + shadcn/ui + Recharts
- Bot: Python 3.11 + yfinance + pandas + numpy (MetaTrader 5 via mt5_connector.py)
- State: JSON files in `python-app/trades/` (bot writes, API reads)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- Build: esbuild (CJS bundle for API server)

## Where things live

- `python-app/` — the entire Python trading bot
  - `watchdog.py` — main entry point / process supervisor
  - `main.py` — top-level entry (delegates to watchdog)
  - `strategies/` — trend_following, mean_reversion, breakout_momentum
  - `trades/` — JSON state files (runtime_state, bot_control, risk_state, etc.)
  - `logs/` — cycle logs, event logs, crash logs
- `artifacts/api-server/src/routes/` — Express routes that read Python's JSON state files
- `artifacts/dashboard/src/` — React dashboard
  - `components/` — all dashboard panels and UI
  - `store/BotDataProvider.tsx` — central data fetching (polls API every ~300ms)
  - `types/bot.ts` — TypeScript types for all bot data
- `lib/api-spec/openapi.yaml` — API contract source of truth
- `main.py` — root entry point for the Python bot

## Architecture decisions

- The Node.js API server acts as a bridge: it reads/writes JSON files that the Python bot uses for state and control. No database — the bot's state lives in `python-app/trades/*.json`.
- Bot control works by writing `bot_control.json` (command: running/paused/stop/emergency_stop) — the Python watchdog reads this file each cycle.
- The dashboard polls the API at high frequency (~300ms for critical state, ~1s for others) for near-real-time updates.
- The API server spawns the Python bot as a child process via `/api/bot/start` using `spawn("python3", ["watchdog.py"])`.
- MT5 integration (real trading) requires MetaTrader 5 installed locally. Without it, the bot runs in paper trading / shadow mode.

## Product

- Real-time monitoring of XAU/USD bot status (running, paused, crashed, stopped)
- Start/stop/pause/emergency-stop bot controls from the browser
- Live market price, signals, strategy decisions visible in real time
- Risk management dashboard (daily loss limits, spread protection, session filters)
- AI calibration, adaptive optimization, entry quality scoring panels
- Telegram alerts configuration and testing
- MT5 bridge status and diagnostics
- Full activity/event timeline

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- The API server resolves the Python bot directory as `path.resolve(process.cwd(), "../../python-app")` — this works when the server runs from `artifacts/api-server/`.
- The Python bot requires `python3` on PATH. If it's not available, bot start will fail silently.
- `python-app/trades/*.json` must exist or the API returns empty objects for most endpoints. The bot creates these on first run.
- The `/api/analytics` endpoint may return 503 if the Python analytics module hasn't run yet.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
