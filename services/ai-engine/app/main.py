from fastapi import FastAPI
from .models.schemas import AnalysisRequest, AnalysisResponse, SentimentRequest, SentimentResponse
from .services.signal_engine import generate_signal
from .services.sentiment_engine import score_sentiment

app = FastAPI(
    title="Neon AI Engine",
    version="0.1.0",
    description="Probabilistic AI analysis service for market signals, risk and sentiment."
)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/ai/analyze", response_model=AnalysisResponse)
def analyze(payload: AnalysisRequest) -> AnalysisResponse:
    return generate_signal(payload)


@app.post("/ai/sentiment", response_model=SentimentResponse)
def sentiment(payload: SentimentRequest) -> SentimentResponse:
    return score_sentiment(payload)
