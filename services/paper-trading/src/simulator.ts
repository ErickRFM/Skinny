import { randomUUID } from 'crypto';
import type { PaperTradeExecuted, PortfolioSnapshot, TradingSignal } from '@neon-ai/contracts';

interface Position {
  quantity: number;
  avgPrice: number;
}

export class PaperTradingSimulator {
  private cash = Number(process.env.PAPER_INITIAL_CASH ?? 100_000);
  private realizedPnl = 0;
  private peakEquity = this.cash;
  private readonly positions = new Map<string, Position>();

  executeSignal(signal: TradingSignal): { trade: PaperTradeExecuted | null; portfolio: PortfolioSnapshot } {
    if (signal.signal === 'hold' || signal.confidence < 0.58 || signal.risk === 'critical') {
      return { trade: null, portfolio: this.snapshot() };
    }

    const notional = Math.min(this.cash * 0.04, 2_500) * signal.confidence;
    const referencePrice = syntheticReferencePrice(signal.symbol);
    const quantity = notional / referencePrice;
    const side = signal.signal === 'buy' ? 'buy' : 'sell';
    const spread = referencePrice * 0.0006;
    const latencyMs = 20 + Math.round(Math.random() * 180);
    const slippage = referencePrice * (0.0002 + Math.random() * 0.0008);
    const executionPrice = side === 'buy' ? referencePrice + spread / 2 + slippage : referencePrice - spread / 2 - slippage;
    const fee = executionPrice * quantity * 0.001;

    let pnl: number | undefined;
    if (side === 'buy') {
      this.cash -= executionPrice * quantity + fee;
      const existing = this.positions.get(signal.symbol) ?? { quantity: 0, avgPrice: 0 };
      const totalQty = existing.quantity + quantity;
      this.positions.set(signal.symbol, {
        quantity: totalQty,
        avgPrice: (existing.avgPrice * existing.quantity + executionPrice * quantity) / totalQty
      });
    } else {
      const existing = this.positions.get(signal.symbol) ?? { quantity: 0, avgPrice: executionPrice };
      const sellQty = Math.min(quantity, existing.quantity || quantity);
      pnl = (executionPrice - existing.avgPrice) * sellQty - fee;
      this.realizedPnl += pnl;
      this.cash += executionPrice * sellQty - fee;
      this.positions.set(signal.symbol, {
        quantity: Math.max(0, existing.quantity - sellQty),
        avgPrice: existing.avgPrice
      });
    }

    const trade: PaperTradeExecuted = {
      tradeId: randomUUID(),
      strategyId: 'phase2-multifactor-paper',
      symbol: signal.symbol,
      side,
      quantity: round(quantity),
      requestedPrice: round(referencePrice),
      executionPrice: round(executionPrice),
      slippage: round(slippage),
      spread: round(spread),
      fee: round(fee),
      latencyMs,
      pnl: pnl === undefined ? undefined : round(pnl),
      timestamp: Date.now()
    };

    return { trade, portfolio: this.snapshot() };
  }

  snapshot(): PortfolioSnapshot {
    const unrealizedPnl = Array.from(this.positions.entries()).reduce((sum, [symbol, position]) => {
      const mark = syntheticReferencePrice(symbol);
      return sum + (mark - position.avgPrice) * position.quantity;
    }, 0);
    const exposure = Array.from(this.positions.entries()).reduce((sum, [symbol, position]) => {
      return sum + syntheticReferencePrice(symbol) * position.quantity;
    }, 0);
    const equity = this.cash + exposure + unrealizedPnl;
    this.peakEquity = Math.max(this.peakEquity, equity);
    return {
      accountId: 'paper-main',
      equity: round(equity),
      cash: round(this.cash),
      unrealizedPnl: round(unrealizedPnl),
      realizedPnl: round(this.realizedPnl),
      drawdown: round((this.peakEquity - equity) / this.peakEquity),
      exposure: round(exposure / Math.max(equity, 1)),
      timestamp: Date.now()
    };
  }
}

function syntheticReferencePrice(symbol: string) {
  if (symbol.startsWith('BTC')) return 68_000 + Math.sin(Date.now() / 30_000) * 400;
  if (symbol.startsWith('ETH')) return 3_500 + Math.sin(Date.now() / 25_000) * 50;
  if (symbol.startsWith('SOL')) return 160 + Math.sin(Date.now() / 20_000) * 5;
  return 100;
}

function round(value: number) {
  return Math.round(value * 10000) / 10000;
}
