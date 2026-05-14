export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';
export type SignalDirection = 'buy' | 'sell' | 'hold';

export interface AiSignal {
  symbol: string;
  direction: SignalDirection;
  probability: number;
  confidence: number;
  risk: RiskLevel;
  explanation: string;
  modelVersion: string;
  generatedAt: string;
}

export interface MarketTick {
  symbol: string;
  price: number;
  volume24h: number;
  change24h: number;
  volatility: number;
  source: string;
  timestamp: string;
}

export interface RiskDecision {
  decision: 'allow' | 'reduce_exposure' | 'pause_bot' | 'emergency_shutdown';
  riskScore: number;
  explanation: string;
}

export type EventName =
  | 'market.raw.ticker'
  | 'market.raw.orderbook'
  | 'market.raw.candle'
  | 'market.raw.trade'
  | 'market.raw.funding'
  | 'market.ticker.updated'
  | 'market.candle.closed'
  | 'signal.generated'
  | 'risk.alert.triggered'
  | 'trade.executed'
  | 'portfolio.updated'
  | 'system.health.changed'
  | 'sentiment.updated'
  | 'quant.snapshot.generated'
  | 'ensemble.decision.generated'
  | 'regime.changed'
  | 'copilot.insight.generated'
  | 'execution.order.requested'
  | 'execution.order.validated'
  | 'execution.order.rejected'
  | 'execution.order.submitted'
  | 'execution.order.filled'
  | 'strategy.backtest.completed'
  | 'analytics.snapshot.generated'
  | 'feature.flag.updated'
  | 'tenant.created'
  | 'tenant.quota.updated'
  | 'billing.subscription.updated'
  | 'billing.usage.metered'
  | 'copy.follow.created'
  | 'copy.mirror.requested'
  | 'copy.mirror.executed'
  | 'marketplace.strategy.published'
  | 'marketplace.license.issued'
  | 'social.activity.created'
  | 'ranking.updated'
  | 'notification.requested'
  | 'notification.dispatched'
  | 'compliance.case.opened'
  | 'audit.event.recorded'
  | 'forensics.replay.requested'
  | 'ledger.journal.posted'
  | 'ledger.entry.created'
  | 'ledger.reversal.posted'
  | 'wallet.balance.updated'
  | 'wallet.hold.placed'
  | 'wallet.hold.released'
  | 'deposit.detected'
  | 'deposit.confirmed'
  | 'withdrawal.requested'
  | 'withdrawal.flagged'
  | 'withdrawal.approved'
  | 'withdrawal.processing'
  | 'withdrawal.completed'
  | 'withdrawal.rejected'
  | 'withdrawal.reversed'
  | 'settlement.batch.created'
  | 'settlement.completed'
  | 'reconciliation.failed'
  | 'reconciliation.passed'
  | 'fraud.alert.triggered'
  | 'custody.signing.requested'
  | 'custody.signing.completed'
  | 'treasury.snapshot.generated'
  | 'financial.audit.report.generated';

export interface EventEnvelope<TPayload = unknown> {
  id: string;
  name: EventName;
  version: number;
  source: string;
  correlationId: string;
  causationId?: string;
  partitionKey: string;
  occurredAt: string;
  payload: TPayload;
}

export type MarketEventType = 'ticker' | 'orderbook' | 'candle' | 'trade' | 'funding';

export interface RawMarketEvent {
  exchange: 'binance' | 'bybit' | 'kraken' | 'coinbase' | string;
  type: MarketEventType;
  symbol: string;
  receivedAt: string;
  raw: unknown;
}

export interface NormalizedMarketEvent {
  exchange: string;
  symbol: string;
  price: number;
  volume: number;
  timestamp: number;
  type: MarketEventType;
  bid?: number;
  ask?: number;
  high24h?: number;
  low24h?: number;
  change24h?: number;
  sourceEventId?: string;
}

export interface SignalFactorMap {
  rsi: number;
  macd: number;
  ema: number;
  volatility: number;
  sentiment: number;
  aiPrediction: number;
  orderbookImbalance: number;
  momentum: number;
}

export interface TradingSignal {
  symbol: string;
  exchange: string;
  signal: SignalDirection;
  confidence: number;
  risk: 'low' | 'moderate' | 'high' | 'critical';
  reasons: string[];
  factors: SignalFactorMap;
  timestamp: number;
}

export interface RiskAlert {
  symbol?: string;
  level: 'warning' | 'critical';
  trigger: 'exchange_down' | 'extreme_volatility' | 'low_ai_confidence' | 'data_corruption' | 'market_anomaly';
  action: 'halt_signals' | 'pause_trading' | 'reduce_exposure' | 'emergency_mode';
  cooldownSeconds: number;
  explanation: string;
}

export interface PaperOrderRequest {
  strategyId: string;
  symbol: string;
  side: 'buy' | 'sell';
  type: 'market' | 'limit';
  quantity: number;
  limitPrice?: number;
  stopLoss?: number;
  takeProfit?: number;
}

export interface PaperTradeExecuted {
  tradeId: string;
  strategyId: string;
  symbol: string;
  side: 'buy' | 'sell';
  quantity: number;
  requestedPrice: number;
  executionPrice: number;
  slippage: number;
  spread: number;
  fee: number;
  latencyMs: number;
  pnl?: number;
  timestamp: number;
}

export interface PortfolioSnapshot {
  accountId: string;
  equity: number;
  cash: number;
  unrealizedPnl: number;
  realizedPnl: number;
  drawdown: number;
  exposure: number;
  timestamp: number;
}

export type SocialSource = 'reddit' | 'x' | 'telegram' | 'youtube' | 'news' | 'manual' | string;

export interface SentimentDocument {
  id: string;
  source: SocialSource;
  symbol: string;
  text: string;
  authorWeight: number;
  engagementWeight: number;
  capturedAt: string;
  url?: string;
}

export interface SentimentScore {
  symbol: string;
  weightedScore: number;
  confidence: number;
  hypeScore: number;
  manipulationRisk: number;
  socialMomentum: number;
  sourceAttribution: Record<string, number>;
  labels: string[];
  sampledAt: number;
}

export interface QuantSnapshot {
  symbol: string;
  exchange: string;
  vwap: number;
  atr: number;
  orderFlowImbalance: number;
  liquidityScore: number;
  volatilityCluster: 'quiet' | 'normal' | 'elevated' | 'extreme';
  correlationRisk: number;
  factorScores: Record<string, number>;
  timestamp: number;
}

export interface EnsembleModelScore {
  model: 'trend' | 'momentum' | 'sentiment' | 'volatility' | 'risk' | string;
  score: number;
  confidence: number;
  metadata: Record<string, unknown>;
}

export interface EnsembleDecision {
  symbol: string;
  action: 'buy' | 'sell' | 'hold' | 'reduce' | 'halt';
  confidence: number;
  risk: 'low' | 'moderate' | 'high' | 'critical';
  modelScores: EnsembleModelScore[];
  rationale: string[];
  timestamp: number;
}

export interface MarketRegime {
  symbol: string;
  regime: 'bull' | 'bear' | 'sideways' | 'high_volatility' | 'manipulation' | 'panic';
  confidence: number;
  suggestedExposure: 'none' | 'low' | 'medium' | 'high';
  strategyBias: 'mean_reversion' | 'trend_following' | 'breakout' | 'capital_preservation';
  reasons: string[];
  timestamp: number;
}

export interface CopilotInsight {
  id: string;
  symbol?: string;
  severity: 'info' | 'warning' | 'critical';
  title: string;
  narrative: string;
  confidence: number;
  citations: string[];
  generatedAt: string;
}

export interface ExecutionOrderRequest {
  requestId: string;
  accountId: string;
  exchange: 'binance' | 'bybit' | 'kraken' | 'coinbase' | string;
  symbol: string;
  side: 'buy' | 'sell';
  type: 'market' | 'limit';
  quantity: number;
  limitPrice?: number;
  maxSlippageBps: number;
  reduceOnly?: boolean;
  strategyId: string;
  dryRun: boolean;
}

export interface ExecutionReport {
  requestId: string;
  exchange: string;
  symbol: string;
  status: 'validated' | 'rejected' | 'submitted' | 'filled' | 'failed';
  reason?: string;
  exchangeOrderId?: string;
  executionPrice?: number;
  filledQuantity?: number;
  latencyMs?: number;
  timestamp: number;
}

export interface StrategyDefinition {
  id: string;
  version: number;
  name: string;
  template: 'trend_following' | 'mean_reversion' | 'breakout' | 'grid' | 'custom';
  parameters: Record<string, number | string | boolean>;
  riskLimits: {
    maxDrawdown: number;
    maxExposure: number;
    confidenceThreshold: number;
  };
}

export interface BacktestResult {
  strategyId: string;
  version: number;
  sharpe: number;
  sortino: number;
  maxDrawdown: number;
  profitFactor: number;
  expectancy: number;
  monteCarloRuinRisk: number;
  walkForwardScore: number;
  completedAt: string;
}

export interface AnalyticsSnapshot {
  accountId: string;
  portfolioHealth: number;
  strategyPerformance: Record<string, number>;
  aiHitRate: number;
  executionQuality: number;
  riskEfficiency: number;
  timestamp: number;
}

export interface FeatureFlag {
  key: string;
  enabled: boolean;
  rolloutPercentage: number;
  audience: 'internal' | 'beta' | 'all';
  metadata: Record<string, unknown>;
  updatedAt: string;
}

export type TenantPlan = 'free' | 'pro' | 'quant' | 'institutional';

export interface TenantContext {
  tenantId: string;
  region: string;
  plan: TenantPlan;
  isolationKey: string;
  quotas: {
    apiRequestsPerMinute: number;
    aiCreditsMonthly: number;
    maxStrategies: number;
    maxCopyAllocations: number;
  };
  featureFlags: Record<string, boolean>;
}

export interface BillingSubscription {
  tenantId: string;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  plan: TenantPlan;
  status: 'trialing' | 'active' | 'past_due' | 'canceled' | 'incomplete';
  aiCreditsIncluded: number;
  currentPeriodEnd?: string;
}

export interface UsageMeter {
  tenantId: string;
  metric: 'api_call' | 'ai_inference' | 'market_event' | 'copy_trade' | 'strategy_backtest';
  quantity: number;
  unitCostUsd: number;
  occurredAt: string;
}

export interface CopyFollow {
  tenantId: string;
  followerUserId: string;
  leaderUserId: string;
  allocationPct: number;
  maxNotionalUsd: number;
  maxDrawdownPct: number;
  enabled: boolean;
}

export interface CopyMirrorRequest {
  tenantId: string;
  followerUserId: string;
  leaderTradeId: string;
  symbol: string;
  side: 'buy' | 'sell';
  leaderNotionalUsd: number;
  followerNotionalUsd: number;
  riskScale: number;
  dryRun: boolean;
}

export interface MarketplaceStrategy {
  strategyId: string;
  tenantId: string;
  creatorUserId: string;
  name: string;
  version: number;
  priceUsdMonthly: number;
  verified: boolean;
  tags: string[];
  performance: {
    sharpe: number;
    maxDrawdown: number;
    consistency: number;
  };
}

export interface StrategyLicense {
  licenseId: string;
  tenantId: string;
  strategyId: string;
  buyerUserId: string;
  status: 'active' | 'revoked' | 'expired';
  revenueSharePct: number;
  issuedAt: string;
}

export interface PublicApiKey {
  tenantId: string;
  keyId: string;
  name: string;
  scopes: string[];
  quotaPerMinute: number;
  createdAt: string;
  revokedAt?: string;
}

export interface SocialActivity {
  tenantId: string;
  activityId: string;
  actorUserId: string;
  type: 'insight_shared' | 'strategy_published' | 'trade_copied' | 'comment' | 'reaction';
  body: string;
  symbol?: string;
  strategyId?: string;
  createdAt: string;
}

export interface RankingEntry {
  tenantId: string;
  subjectId: string;
  subjectType: 'trader' | 'strategy' | 'ai_model' | 'portfolio';
  score: number;
  sharpe: number;
  consistency: number;
  maxDrawdown: number;
  rank: number;
}

export interface NotificationPreference {
  tenantId: string;
  userId: string;
  channels: Array<'push' | 'email' | 'websocket' | 'telegram' | 'discord'>;
  minSeverity: 'info' | 'warning' | 'critical';
  digest: 'off' | 'daily' | 'weekly';
}

export interface NotificationRequest {
  tenantId: string;
  userId?: string;
  severity: 'info' | 'warning' | 'critical';
  title: string;
  body: string;
  channels: Array<'push' | 'email' | 'websocket' | 'telegram' | 'discord'>;
  dedupeKey: string;
}

export interface ComplianceCase {
  tenantId: string;
  caseId: string;
  type: 'kyc_required' | 'aml_watch' | 'gdpr_request' | 'consent_review' | 'risk_override';
  subjectUserId?: string;
  severity: 'low' | 'medium' | 'high';
  status: 'open' | 'investigating' | 'closed';
  openedAt: string;
}

export interface AuditEvent {
  tenantId: string;
  auditId: string;
  actorId: string;
  action: string;
  resource: string;
  lineage: string[];
  ipHash?: string;
  userAgentHash?: string;
  occurredAt: string;
  metadata: Record<string, unknown>;
}

export interface ForensicsReplayRequest {
  tenantId: string;
  replayId: string;
  correlationId: string;
  reason: string;
  requestedBy: string;
}

export type MoneyAsset = 'USD' | 'USDT' | 'USDC' | 'BTC' | 'ETH' | 'SOL' | string;
export type LedgerAccountType = 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';
export type LedgerTransactionState = 'pending' | 'posted' | 'reversed';

export interface LedgerAccount {
  tenantId: string;
  accountId: string;
  code: string;
  type: LedgerAccountType;
  asset: MoneyAsset;
  ownerId?: string;
  parentAccountId?: string;
  normalBalance: 'debit' | 'credit';
}

export interface LedgerEntry {
  tenantId: string;
  journalId: string;
  entryId: string;
  accountId: string;
  asset: MoneyAsset;
  direction: 'debit' | 'credit';
  amount: string;
  settlementRef?: string;
  occurredAt: string;
}

export interface LedgerJournal {
  tenantId: string;
  journalId: string;
  idempotencyKey: string;
  state: LedgerTransactionState;
  description: string;
  correlationId?: string;
  entries: LedgerEntry[];
  postedAt: string;
  reversalOfJournalId?: string;
}

export interface WalletBalanceSnapshot {
  tenantId: string;
  userId: string;
  walletId: string;
  asset: MoneyAsset;
  available: string;
  locked: string;
  pendingSettlement: string;
  updatedAt: string;
}

export interface WalletHold {
  tenantId: string;
  holdId: string;
  walletId: string;
  userId: string;
  asset: MoneyAsset;
  amount: string;
  reason: 'withdrawal' | 'trade' | 'settlement' | 'fraud_review';
  status: 'active' | 'released' | 'captured';
  createdAt: string;
}

export interface DepositIntent {
  tenantId: string;
  depositId: string;
  userId: string;
  asset: MoneyAsset;
  amount: string;
  rail: 'stripe' | 'crypto' | 'stablecoin' | 'spei' | 'ach' | 'wire';
  externalRef: string;
  confirmations: number;
  status: 'detected' | 'pending_confirmation' | 'confirmed' | 'duplicate' | 'reversed';
}

export interface WithdrawalRequest {
  tenantId: string;
  withdrawalId: string;
  userId: string;
  walletId: string;
  asset: MoneyAsset;
  amount: string;
  destination: string;
  rail: 'crypto' | 'stablecoin' | 'spei' | 'ach' | 'wire';
  deviceTrustScore: number;
  geoRiskScore: number;
  status: 'pending' | 'under_review' | 'approved' | 'processing' | 'completed' | 'rejected' | 'reversed';
  requestedAt: string;
}

export interface FraudAlert {
  tenantId: string;
  alertId: string;
  subjectUserId?: string;
  trigger: 'velocity' | 'geo' | 'device' | 'aml' | 'multiaccount' | 'bot_behavior' | 'withdrawal_anomaly';
  score: number;
  action: 'allow' | 'review' | 'block' | 'cooldown';
  reasons: string[];
  createdAt: string;
}

export interface SettlementBatch {
  tenantId: string;
  batchId: string;
  type: 'trade' | 'fee' | 'marketplace' | 'withdrawal' | 'deposit';
  state: 'open' | 'processing' | 'completed' | 'failed' | 'reversed';
  settlementRefs: string[];
  createdAt: string;
  completedAt?: string;
}

export interface ReconciliationResult {
  tenantId: string;
  reconciliationId: string;
  source: 'ledger' | 'exchange' | 'blockchain' | 'treasury' | 'stripe' | 'bank';
  status: 'passed' | 'failed';
  expected: string;
  observed: string;
  asset: MoneyAsset;
  mismatch: string;
  createdAt: string;
}

export interface TreasurySnapshot {
  tenantId: string;
  asset: MoneyAsset;
  hot: string;
  warm: string;
  cold: string;
  liabilities: string;
  reserveRatio: number;
  liquidityRisk: 'low' | 'medium' | 'high' | 'critical';
  capturedAt: string;
}

export interface CustodySigningRequest {
  tenantId: string;
  requestId: string;
  asset: MoneyAsset;
  walletTier: 'hot' | 'warm' | 'cold';
  unsignedPayloadHash: string;
  policy: 'single' | 'multisig' | 'hsm';
  status: 'requested' | 'approved' | 'signed' | 'rejected';
}

export interface FinancialAuditReport {
  tenantId: string;
  reportId: string;
  from: string;
  to: string;
  journalCount: number;
  entryCount: number;
  imbalanceCount: number;
  generatedAt: string;
  integrityHash?: string;
}
