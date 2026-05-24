---
name: Smart Trade Manager integration
description: How the Python SmartTradeManager hooks into paper_trading.py and surfaces in the dashboard.
---

# Smart Trade Manager

## Integration point
- Called as step 18 in `paper_trading.py::main()`, after `save_state()` (line ~1357).
- Uses try/except so failures are logged but never crash the bot.
- Reads the freshly saved `paper_trades.json`, applies dynamic SL/TP, writes back.

**Why:** Running after save_state lets the manager read a consistent state snapshot without interfering with the main bot cycle. The next bot cycle will pick up the updated SL/TP values.

## Files
- `python-app/smart_trade_manager.py` — standalone Python engine
- `python-app/trades/smart_trade_management.json` — state output
- `artifacts/api-server/src/routes/trade-management.ts` — GET /api/trade-management
- `artifacts/dashboard/src/components/SmartTradeManagementPanel.tsx` — lazy-loaded panel in Trading section

## Data flow
paper_trading.py → smart_trade_manager.run() → smart_trade_management.json → /api/trade-management → SmartTradeManagementPanel (polls every 10s with trades)

## Input files the engine reads
- `trades/paper_trades.json` — open trades
- `trades/last_cycle.json` — price, ATR, RSI, trend, session
- `trades/adaptive_state.json` — risk mode, multipliers
- `trades/ai_calibration.json` — AI bias, confidence
- `trades/confidence_calibration.json` — overall confidence score
- `trades/entry_quality_state.json` — entry quality grade
