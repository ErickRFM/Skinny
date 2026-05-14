import math
from statistics import mean
from ..models.schemas import AnalysisRequest, AnalysisResponse


def generate_signal(payload: AnalysisRequest) -> AnalysisResponse:
    closes = [c.close for c in payload.candles][-30:]
    volumes = [c.volume for c in payload.candles][-30:]

    if len(closes) < 5:
        return AnalysisResponse(
            symbol=payload.symbol,
            direction="hold",
            probability=0.5,
            confidence=0.35,
            risk="medium",
            explanation="Datos insuficientes. La IA mantiene posicion neutral hasta recibir mas velas."
        )

    momentum = (closes[-1] - closes[0]) / max(closes[0], 1e-9)
    volatility = _volatility(closes)
    volume_ratio = volumes[-1] / max(mean(volumes), 1e-9)
    raw_score = 0.55 * math.tanh(momentum * 8) + 0.25 * math.tanh((volume_ratio - 1) * 2) + 0.2 * payload.social_score
    probability = round(1 / (1 + math.exp(-raw_score * 2)), 3)
    confidence = round(min(0.92, max(0.42, abs(raw_score) + (0.2 if len(closes) >= 20 else 0.0))), 3)
    direction = "buy" if probability >= 0.58 else "sell" if probability <= 0.42 else "hold"
    risk = "critical" if volatility > 0.09 else "high" if volatility > 0.055 else "medium" if volatility > 0.025 else "low"

    return AnalysisResponse(
        symbol=payload.symbol,
        direction=direction,
        probability=probability,
        confidence=confidence,
        risk=risk,
        explanation=(
            f"Senal {direction} basada en momentum {momentum:.2%}, volumen relativo {volume_ratio:.2f}x "
            f"y volatilidad {volatility:.2%}. Es una estimacion probabilistica, no certeza."
        )
    )


def _volatility(values: list[float]) -> float:
    returns = [(values[i] - values[i - 1]) / max(values[i - 1], 1e-9) for i in range(1, len(values))]
    avg = mean(returns)
    variance = mean([(r - avg) ** 2 for r in returns])
    return math.sqrt(variance)
