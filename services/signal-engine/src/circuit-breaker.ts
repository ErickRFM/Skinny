import type { RiskAlert, TradingSignal } from '@neon-ai/contracts';

export class SignalCircuitBreaker {
  private pausedUntil = 0;

  evaluate(signal: TradingSignal): RiskAlert | null {
    const now = Date.now();
    if (this.pausedUntil > now) {
      return {
        symbol: signal.symbol,
        level: 'warning',
        trigger: 'market_anomaly',
        action: 'halt_signals',
        cooldownSeconds: Math.ceil((this.pausedUntil - now) / 1000),
        explanation: 'Circuit breaker en cooldown. Senales pausadas temporalmente.'
      };
    }

    if (signal.risk === 'critical') {
      this.pausedUntil = now + 60_000;
      return {
        symbol: signal.symbol,
        level: 'critical',
        trigger: 'extreme_volatility',
        action: 'pause_trading',
        cooldownSeconds: 60,
        explanation: 'Volatilidad extrema detectada. Trading pausado y senales bloqueadas.'
      };
    }

    if (signal.confidence < 0.42 && signal.signal !== 'hold') {
      return {
        symbol: signal.symbol,
        level: 'warning',
        trigger: 'low_ai_confidence',
        action: 'reduce_exposure',
        cooldownSeconds: 20,
        explanation: 'Confianza baja en senal direccional. Reducir exposicion.'
      };
    }

    return null;
  }
}
