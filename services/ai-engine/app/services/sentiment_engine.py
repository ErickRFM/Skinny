from ..models.schemas import SentimentRequest, SentimentResponse

POSITIVE = {"moon", "bull", "breakout", "pump", "adoption", "strong", "buy", "up"}
NEGATIVE = {"dump", "crash", "bear", "fear", "scam", "sell", "down", "hack"}


def score_sentiment(payload: SentimentRequest) -> SentimentResponse:
    tokens = " ".join(payload.texts).lower().split()
    positive_hits = sum(1 for token in tokens if token.strip(".,!?:;#") in POSITIVE)
    negative_hits = sum(1 for token in tokens if token.strip(".,!?:;#") in NEGATIVE)
    total = max(positive_hits + negative_hits, 1)
    score = round((positive_hits - negative_hits) / total, 3)
    confidence = round(min(0.88, 0.35 + total / 30), 3)
    labels = []
    if score > 0.45:
        labels.append("hype")
    if score < -0.45:
        labels.append("fear")
    if positive_hits >= 4 and negative_hits >= 2:
        labels.append("manipulation_watch")

    return SentimentResponse(
        symbol=payload.symbol,
        score=score,
        confidence=confidence,
        labels=labels or ["neutral"],
        explanation="Score NLP baseline listo para reemplazarse por transformers/HuggingFace en produccion."
    )
