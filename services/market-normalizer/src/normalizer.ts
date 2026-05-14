import type { NormalizedMarketEvent, RawMarketEvent } from '@neon-ai/contracts';
import { z } from 'zod';

const rawEventSchema = z.object({
  exchange: z.string().min(1),
  type: z.enum(['ticker', 'orderbook', 'candle', 'trade', 'funding']),
  symbol: z.string().min(3),
  receivedAt: z.string(),
  raw: z.unknown()
});

const dedupe = new Map<string, number>();

export function normalizeMarketEvent(input: unknown, sourceEventId?: string): NormalizedMarketEvent | null {
  const parsed = rawEventSchema.safeParse(input);
  if (!parsed.success) return null;
  const event = parsed.data as RawMarketEvent;
  if (event.type !== 'ticker') return null;

  const raw = event.raw as Record<string, unknown>;
  const price = numberFrom(raw.c ?? raw.price ?? raw.last);
  const volume = numberFrom(raw.v ?? raw.volume ?? raw.volume24h);
  const timestamp = numberFrom(raw.E ?? raw.timestamp ?? Date.parse(event.receivedAt));
  const bid = numberFrom(raw.b ?? raw.bid);
  const ask = numberFrom(raw.a ?? raw.ask);

  if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(volume) || volume < 0) return null;

  const key = `${event.exchange}:${event.symbol}:${event.type}:${timestamp}:${price}`;
  if (isDuplicate(key)) return null;

  return {
    exchange: event.exchange,
    symbol: event.symbol,
    price,
    volume,
    timestamp,
    type: event.type,
    bid: Number.isFinite(bid) ? bid : undefined,
    ask: Number.isFinite(ask) ? ask : undefined,
    high24h: numberOrUndefined(raw.h ?? raw.high24h),
    low24h: numberOrUndefined(raw.l ?? raw.low24h),
    change24h: numberOrUndefined(raw.P ?? raw.change24h),
    sourceEventId
  };
}

function numberFrom(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return Number(value);
  return Number.NaN;
}

function numberOrUndefined(value: unknown): number | undefined {
  const parsed = numberFrom(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function isDuplicate(key: string) {
  const now = Date.now();
  for (const [entry, expiresAt] of dedupe.entries()) {
    if (expiresAt <= now) dedupe.delete(entry);
  }
  if (dedupe.has(key)) return true;
  dedupe.set(key, now + 60_000);
  return false;
}
