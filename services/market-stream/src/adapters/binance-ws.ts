import WebSocket from 'ws';
import type { RawMarketEvent } from '@neon-ai/contracts';

export type RawMarketHandler = (event: RawMarketEvent) => Promise<void>;

export class BinanceTickerStream {
  private socket?: WebSocket;
  private stopped = false;
  private reconnectAttempt = 0;

  constructor(
    private readonly symbols: string[],
    private readonly onEvent: RawMarketHandler,
    private readonly onDisconnect: (reason: string) => void
  ) {}

  start() {
    const streams = this.symbols.map((symbol) => `${symbol.replace('/', '').toLowerCase()}@ticker`).join('/');
    const url = `wss://stream.binance.com:9443/stream?streams=${streams}`;
    this.socket = new WebSocket(url);

    this.socket.on('message', async (message) => {
      const parsed = JSON.parse(message.toString()) as { data?: Record<string, unknown> };
      const data = (parsed.data ?? parsed) as Record<string, unknown>;
      const symbol = String(data.s ?? '').replace('USDT', '/USDT');
      if (!symbol) return;
      await this.onEvent({
        exchange: 'binance',
        type: 'ticker',
        symbol,
        receivedAt: new Date().toISOString(),
        raw: data
      });
    });

    this.socket.on('close', () => this.reconnect('binance websocket closed'));
    this.socket.on('error', (error) => this.reconnect(`binance websocket error: ${error.message}`));
  }

  stop() {
    this.stopped = true;
    this.socket?.close();
  }

  private reconnect(reason: string) {
    if (this.stopped) return;
    this.onDisconnect(reason);
    const delay = Math.min(30_000, 1_000 * 2 ** this.reconnectAttempt++);
    setTimeout(() => this.start(), delay);
  }
}
