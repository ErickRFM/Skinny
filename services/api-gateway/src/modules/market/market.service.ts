import { Injectable } from '@nestjs/common';

@Injectable()
export class MarketService {
  overview() {
    return {
      timestamp: new Date().toISOString(),
      aiBrief: 'Momentum alcista detectado con confianza IA de 78%. Exposicion recomendada: moderada.',
      assets: [
        { symbol: 'BTC/USDT', price: 68420.32, change24h: 2.84, volumeScore: 91, momentum: 'bullish', risk: 'medium' },
        { symbol: 'ETH/USDT', price: 3588.12, change24h: 1.72, volumeScore: 84, momentum: 'bullish', risk: 'medium' },
        { symbol: 'SOL/USDT', price: 162.41, change24h: -0.88, volumeScore: 76, momentum: 'neutral', risk: 'high' }
      ]
    };
  }

  heatmap() {
    return [
      { sector: 'Crypto majors', score: 72, sentiment: 0.64 },
      { sector: 'AI equities', score: 66, sentiment: 0.51 },
      { sector: 'Commodities', score: 44, sentiment: -0.12 }
    ];
  }
}
