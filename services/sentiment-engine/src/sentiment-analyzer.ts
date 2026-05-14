import type { SentimentDocument, SentimentScore } from '@neon-ai/contracts';

const bullish = new Set(['breakout', 'accumulate', 'institutional', 'adoption', 'bullish', 'strong', 'etf', 'upgrade']);
const bearish = new Set(['crash', 'hack', 'lawsuit', 'dump', 'bearish', 'panic', 'liquidation', 'fraud']);
const hype = new Set(['moon', '100x', 'pump', 'ape', 'fomo', 'viral']);
const manipulation = new Set(['guaranteed', 'insider', 'coordinated', 'pump', 'signal group', 'leak']);

export class WeightedSentimentAnalyzer {
  analyze(symbol: string, documents: SentimentDocument[]): SentimentScore {
    if (!documents.length) return emptyScore(symbol);
    let weighted = 0;
    let weightTotal = 0;
    let hypeHits = 0;
    let manipulationHits = 0;
    const sources: Record<string, number> = {};

    for (const doc of documents) {
      const tokens = tokenize(doc.text);
      const polarity = tokens.reduce((score, token) => score + (bullish.has(token) ? 1 : 0) - (bearish.has(token) ? 1 : 0), 0);
      hypeHits += tokens.filter((token) => hype.has(token)).length;
      manipulationHits += tokens.filter((token) => manipulation.has(token)).length;
      const docWeight = Math.max(0.1, doc.authorWeight) * Math.max(0.1, doc.engagementWeight);
      weighted += Math.tanh(polarity / 3) * docWeight;
      weightTotal += docWeight;
      sources[doc.source] = (sources[doc.source] ?? 0) + docWeight;
    }

    const weightedScore = round(weighted / Math.max(weightTotal, 1e-9));
    const hypeScore = round(Math.min(1, hypeHits / Math.max(documents.length * 2, 1)));
    const manipulationRisk = round(Math.min(1, manipulationHits / Math.max(documents.length, 1)) * 0.7 + (hypeScore > 0.55 ? 0.2 : 0));
    const socialMomentum = round(Math.min(1, documents.length / 25) * (0.5 + Math.abs(weightedScore) / 2));

    return {
      symbol,
      weightedScore,
      confidence: round(Math.min(0.92, 0.35 + documents.length / 30 + Object.keys(sources).length * 0.08)),
      hypeScore,
      manipulationRisk,
      socialMomentum,
      sourceAttribution: normalizeSources(sources),
      labels: labelsFor(weightedScore, hypeScore, manipulationRisk),
      sampledAt: Date.now()
    };
  }
}

export function mockDocuments(symbol: string): SentimentDocument[] {
  const now = new Date().toISOString();
  return [
    { id: `${symbol}-reddit-1`, source: 'reddit', symbol, text: `${symbol} breakout adoption institutional volume`, authorWeight: 0.7, engagementWeight: 0.9, capturedAt: now },
    { id: `${symbol}-x-1`, source: 'x', symbol, text: `${symbol} fomo pump but volatility elevated`, authorWeight: 0.4, engagementWeight: 1.1, capturedAt: now },
    { id: `${symbol}-news-1`, source: 'news', symbol, text: `${symbol} ETF flows strong but liquidation risk remains`, authorWeight: 1.0, engagementWeight: 0.8, capturedAt: now }
  ];
}

function tokenize(text: string) {
  return text.toLowerCase().split(/[^a-z0-9x]+/).filter(Boolean);
}

function normalizeSources(sources: Record<string, number>) {
  const total = Object.values(sources).reduce((sum, value) => sum + value, 0) || 1;
  return Object.fromEntries(Object.entries(sources).map(([source, value]) => [source, round(value / total)]));
}

function labelsFor(score: number, hypeScore: number, manipulationRisk: number) {
  const labels = [score > 0.25 ? 'constructive' : score < -0.25 ? 'fear' : 'mixed'];
  if (hypeScore > 0.35) labels.push('hype_watch');
  if (manipulationRisk > 0.45) labels.push('manipulation_watch');
  return labels;
}

function emptyScore(symbol: string): SentimentScore {
  return { symbol, weightedScore: 0, confidence: 0.2, hypeScore: 0, manipulationRisk: 0, socialMomentum: 0, sourceAttribution: {}, labels: ['no_data'], sampledAt: Date.now() };
}

function round(value: number) {
  return Math.round(value * 1000) / 1000;
}
