from pydantic import BaseModel, Field


class Candle(BaseModel):
    open: float
    high: float
    low: float
    close: float
    volume: float


class AnalysisRequest(BaseModel):
    symbol: str
    timeframe: str = "1h"
    candles: list[Candle] = Field(default_factory=list)
    social_score: float = 0.0


class AnalysisResponse(BaseModel):
    symbol: str
    direction: str
    probability: float
    confidence: float
    risk: str
    explanation: str
    model_version: str = "baseline-probabilistic-0.1.0"


class SentimentRequest(BaseModel):
    symbol: str
    texts: list[str]


class SentimentResponse(BaseModel):
    symbol: str
    score: float
    confidence: float
    labels: list[str]
    explanation: str
