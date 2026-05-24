---
name: Execution Intelligence Engine
description: Pre-trade execution quality scoring and gating system in paper_trading.py.
---

# Execution Intelligence Engine

## Hook point
- Step 15c in `paper_trading.py::main()`, after EntryQuality (step 15b, ~line 1082) and before the trade execution branch (step 16, ~line 1177).
- Always writes JSON state for dashboard display.
- Gate block (CANCEL/PROTECT/WAIT): early return before the main if-block.
- Lot reduction (REDUCE_LOT): applied after `_adapted_lot` is computed (~line 1233).

**Why:** Running after all signal/quality checks means the engine has full context (signal, AI result, adaptive state, entry quality). The lot reduction must be inside the execution block after lot calculation, not before.

## Score components (total 0-100)
- spread (0-25): current vs baseline × ratio
- volatility (0-20): ATR ratio, regime-adjusted
- tick_velocity (0-15): price move / ATR since last cycle
- spike_risk (0-15): RSI extreme + gap detection
- session_risk (0-15): proximity to open/close
- latency (0-10): last_cycle.json staleness as proxy

## Decision thresholds
- < 40 → CANCEL (block)
- 40-55 → REDUCE_LOT (×0.5 lot)
- 55-70 → WAIT (soft skip)
- 70-85 → EXECUTE (normal)
- ≥ 85 → PREMIUM_EXECUTE (×1.2 lot)

## Protect-mode triggers (override score to 0)
- spread ≥ 3× baseline
- ATR ratio ≥ 3.0
- Session open within 5 min (gap risk window)

## State file
- `python-app/trades/execution_intelligence.json`

## API + Dashboard
- `artifacts/api-server/src/routes/execution-intelligence.ts` → GET /api/execution-intelligence
- `artifacts/dashboard/src/components/ExecutionIntelligencePanel.tsx` — lazy panel in Trading section
- Polled every 10s (grouped with trades/signal/cycleDecision/smartTM in BotDataProvider)
