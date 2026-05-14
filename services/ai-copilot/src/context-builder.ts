import type { EventEnvelope } from '@neon-ai/contracts';

export interface CopilotContext {
  symbol?: string;
  summary: string;
  riskTone: 'calm' | 'caution' | 'danger';
  citations: string[];
}

export class MarketContextBuilder {
  private readonly events: EventEnvelope[] = [];

  ingest(event: EventEnvelope) {
    this.events.push(event);
    if (this.events.length > 80) this.events.shift();
  }

  build(): CopilotContext {
    const recent = this.events.slice(-12);
    const symbol = findSymbol(recent);
    const riskEvents = recent.filter((event) => event.name === 'risk.alert.triggered');
    const sentiment = findRecent(recent, 'sentiment.updated')?.payload as { weightedScore?: number } | undefined;
    const regime = findRecent(recent, 'regime.changed')?.payload as { regime?: string; confidence?: number } | undefined;
    const signal = [...recent].reverse().find((event) => event.name === 'signal.generated' || event.name === 'ensemble.decision.generated')?.payload as { signal?: string; action?: string; confidence?: number } | undefined;
    const riskTone = riskEvents.length > 0 ? 'danger' : sentiment && sentiment.weightedScore !== undefined && sentiment.weightedScore < -0.35 ? 'caution' : 'calm';

    return {
      symbol,
      riskTone,
      citations: recent.map((event) => `${event.name}:${event.id}`).slice(-6),
      summary: [
        symbol ? `Symbol ${symbol}` : 'Global market',
        signal ? `decision=${signal.action ?? signal.signal} confidence=${signal.confidence}` : 'no fresh decision',
        regime ? `regime=${regime.regime} confidence=${regime.confidence}` : 'regime pending',
        sentiment ? `sentiment=${sentiment.weightedScore}` : 'sentiment pending'
      ].join(' | ')
    };
  }
}

function findSymbol(events: EventEnvelope[]) {
  for (const event of events.slice().reverse()) {
    const payload = event.payload as { symbol?: string } | undefined;
    if (payload?.symbol) return payload.symbol;
  }
  return undefined;
}

function findRecent(events: EventEnvelope[], name: EventEnvelope['name']) {
  return [...events].reverse().find((event) => event.name === name);
}
