import { randomUUID } from 'crypto';
import type { EnsembleDecision, ExecutionOrderRequest, ExecutionReport } from '@neon-ai/contracts';

export class OrderGuard {
  toOrder(decision: EnsembleDecision): ExecutionOrderRequest | null {
    if (decision.action !== 'buy' && decision.action !== 'sell') return null;
    if (decision.confidence < 0.62 || decision.risk === 'critical') return null;
    return {
      requestId: randomUUID(),
      accountId: 'live-main',
      exchange: process.env.EXECUTION_DEFAULT_EXCHANGE ?? 'binance',
      symbol: decision.symbol,
      side: decision.action,
      type: 'market',
      quantity: Math.max(0.0001, Number(process.env.EXECUTION_DEFAULT_QUANTITY ?? 0.001)),
      maxSlippageBps: Number(process.env.EXECUTION_MAX_SLIPPAGE_BPS ?? 25),
      strategyId: 'ensemble-master',
      dryRun: process.env.LIVE_TRADING_ENABLED !== 'true'
    };
  }

  validate(order: ExecutionOrderRequest): ExecutionReport {
    if (process.env.EXECUTION_KILL_SWITCH !== 'false') return rejected(order, 'kill_switch_enabled');
    if (!order.dryRun && process.env.LIVE_TRADING_ENABLED !== 'true') return rejected(order, 'live_trading_disabled');
    const estimatedNotional = estimatePrice(order.symbol) * order.quantity;
    if (estimatedNotional > Number(process.env.EXECUTION_MAX_NOTIONAL_USD ?? 250)) return rejected(order, 'max_notional_exceeded');
    if (order.maxSlippageBps > Number(process.env.EXECUTION_MAX_SLIPPAGE_BPS ?? 25)) return rejected(order, 'max_slippage_exceeded');
    return { requestId: order.requestId, exchange: order.exchange, symbol: order.symbol, status: 'validated', timestamp: Date.now() };
  }
}

export function simulateExecution(order: ExecutionOrderRequest): ExecutionReport {
  const price = estimatePrice(order.symbol);
  return {
    requestId: order.requestId,
    exchange: order.exchange,
    symbol: order.symbol,
    status: order.dryRun ? 'submitted' : 'filled',
    exchangeOrderId: `sim-${order.requestId.slice(0, 8)}`,
    executionPrice: price,
    filledQuantity: order.quantity,
    latencyMs: 35 + Math.round(Math.random() * 120),
    timestamp: Date.now()
  };
}

function rejected(order: ExecutionOrderRequest, reason: string): ExecutionReport {
  return { requestId: order.requestId, exchange: order.exchange, symbol: order.symbol, status: 'rejected', reason, timestamp: Date.now() };
}

function estimatePrice(symbol: string) {
  if (symbol.startsWith('BTC')) return 68_000;
  if (symbol.startsWith('ETH')) return 3_500;
  if (symbol.startsWith('SOL')) return 160;
  return 100;
}
