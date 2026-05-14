import { Injectable } from '@nestjs/common';

@Injectable()
export class RiskService {
  profile() {
    return {
      mode: 'capital_preservation',
      exposure: 0.34,
      maxDrawdown: 0.08,
      aiConfidenceThreshold: 0.72,
      breakers: {
        volatility: 'armed',
        emergencyShutdown: 'ready',
        exchangeConnectivity: 'healthy'
      }
    };
  }

  evaluate(signalConfidence: number, volatility: number, exposure: number) {
    const riskScore = Math.min(100, Math.round(volatility * 45 + exposure * 35 + (1 - signalConfidence) * 20));
    return {
      riskScore,
      decision: riskScore > 72 ? 'pause_bot' : riskScore > 50 ? 'reduce_exposure' : 'allow',
      explanation: 'Decision basada en volatilidad, exposicion y confianza IA. No es asesoria financiera.'
    };
  }
}
