import type { Channel } from 'amqplib';

export const EXCHANGES = {
  rawMarket: 'neon.raw.market',
  events: 'neon.events',
  dlx: 'neon.dlx'
} as const;

export const QUEUES = {
  normalizerRaw: 'q.market-normalizer.raw',
  signalMarket: 'q.signal-engine.market',
  paperSignals: 'q.paper-trading.signals',
  websocketRealtime: 'q.websocket-hub.realtime',
  monitoringEvents: 'q.monitoring.events',
  sentimentInputs: 'q.sentiment-engine.inputs',
  quantMarket: 'q.quant-engine.market',
  regimeQuant: 'q.market-regime-engine.quant',
  analyticsEvents: 'q.analytics-engine.events',
  copilotContext: 'q.ai-copilot.context',
  executionOrders: 'q.execution-engine.orders',
  strategyLabRequests: 'q.strategy-lab.requests',
  featureFlagEvents: 'q.feature-flags.events',
  tenantEvents: 'q.tenant-manager.events',
  billingEvents: 'q.billing-engine.events',
  copyTradingEvents: 'q.copy-trading.events',
  marketplaceEvents: 'q.strategy-marketplace.events',
  publicApiEvents: 'q.public-api.events',
  socialEvents: 'q.social-engine.events',
  rankingEvents: 'q.ranking-engine.events',
  notificationEvents: 'q.notification-center.events',
  complianceEvents: 'q.compliance-core.events',
  auditEvents: 'q.audit-forensics.events',
  ledgerCommands: 'q.ledger-core.commands',
  walletEvents: 'q.wallet-engine.events',
  treasuryEvents: 'q.treasury-engine.events',
  withdrawalEvents: 'q.withdrawal-engine.events',
  depositEvents: 'q.deposit-engine.events',
  settlementEvents: 'q.settlement-engine.events',
  reconciliationEvents: 'q.reconciliation-engine.events',
  fraudEvents: 'q.fraud-engine.events',
  custodyEvents: 'q.custody-engine.events',
  paymentRailEvents: 'q.payment-rails.events',
  financialAuditEvents: 'q.financial-audit.events',
  deadLetter: 'q.neon.dlq'
} as const;

export const ROUTING = {
  rawTicker: 'market.raw.ticker',
  rawOrderbook: 'market.raw.orderbook',
  rawCandle: 'market.raw.candle',
  rawTrade: 'market.raw.trade',
  rawFunding: 'market.raw.funding',
  tickerUpdated: 'market.ticker.updated',
  candleClosed: 'market.candle.closed',
  signalGenerated: 'signal.generated',
  riskAlert: 'risk.alert.triggered',
  tradeExecuted: 'trade.executed',
  portfolioUpdated: 'portfolio.updated',
  systemHealth: 'system.health.changed',
  sentimentUpdated: 'sentiment.updated',
  quantSnapshot: 'quant.snapshot.generated',
  ensembleDecision: 'ensemble.decision.generated',
  regimeChanged: 'regime.changed',
  copilotInsight: 'copilot.insight.generated',
  executionRequested: 'execution.order.requested',
  executionValidated: 'execution.order.validated',
  executionRejected: 'execution.order.rejected',
  executionSubmitted: 'execution.order.submitted',
  executionFilled: 'execution.order.filled',
  strategyBacktest: 'strategy.backtest.completed',
  analyticsSnapshot: 'analytics.snapshot.generated',
  featureFlagUpdated: 'feature.flag.updated',
  tenantCreated: 'tenant.created',
  tenantQuotaUpdated: 'tenant.quota.updated',
  billingSubscriptionUpdated: 'billing.subscription.updated',
  billingUsageMetered: 'billing.usage.metered',
  copyFollowCreated: 'copy.follow.created',
  copyMirrorRequested: 'copy.mirror.requested',
  copyMirrorExecuted: 'copy.mirror.executed',
  marketplaceStrategyPublished: 'marketplace.strategy.published',
  marketplaceLicenseIssued: 'marketplace.license.issued',
  socialActivityCreated: 'social.activity.created',
  rankingUpdated: 'ranking.updated',
  notificationRequested: 'notification.requested',
  notificationDispatched: 'notification.dispatched',
  complianceCaseOpened: 'compliance.case.opened',
  auditEventRecorded: 'audit.event.recorded',
  forensicsReplayRequested: 'forensics.replay.requested',
  ledgerJournalPosted: 'ledger.journal.posted',
  ledgerEntryCreated: 'ledger.entry.created',
  ledgerReversalPosted: 'ledger.reversal.posted',
  walletBalanceUpdated: 'wallet.balance.updated',
  walletHoldPlaced: 'wallet.hold.placed',
  walletHoldReleased: 'wallet.hold.released',
  depositDetected: 'deposit.detected',
  depositConfirmed: 'deposit.confirmed',
  withdrawalRequested: 'withdrawal.requested',
  withdrawalFlagged: 'withdrawal.flagged',
  withdrawalApproved: 'withdrawal.approved',
  withdrawalProcessing: 'withdrawal.processing',
  withdrawalCompleted: 'withdrawal.completed',
  withdrawalRejected: 'withdrawal.rejected',
  withdrawalReversed: 'withdrawal.reversed',
  settlementBatchCreated: 'settlement.batch.created',
  settlementCompleted: 'settlement.completed',
  reconciliationFailed: 'reconciliation.failed',
  reconciliationPassed: 'reconciliation.passed',
  fraudAlertTriggered: 'fraud.alert.triggered',
  custodySigningRequested: 'custody.signing.requested',
  custodySigningCompleted: 'custody.signing.completed',
  treasurySnapshotGenerated: 'treasury.snapshot.generated',
  financialAuditReportGenerated: 'financial.audit.report.generated'
} as const;

const retryArgs = {
  durable: true,
  arguments: {
    'x-dead-letter-exchange': EXCHANGES.dlx
  }
};

export async function assertTopology(channel: Channel) {
  await channel.assertExchange(EXCHANGES.rawMarket, 'topic', { durable: true });
  await channel.assertExchange(EXCHANGES.events, 'topic', { durable: true });
  await channel.assertExchange(EXCHANGES.dlx, 'fanout', { durable: true });

  await channel.assertQueue(QUEUES.deadLetter, { durable: true });
  await channel.bindQueue(QUEUES.deadLetter, EXCHANGES.dlx, '');

  await channel.assertQueue(QUEUES.normalizerRaw, retryArgs);
  await channel.bindQueue(QUEUES.normalizerRaw, EXCHANGES.rawMarket, 'market.raw.*');

  await channel.assertQueue(QUEUES.signalMarket, retryArgs);
  await channel.bindQueue(QUEUES.signalMarket, EXCHANGES.events, ROUTING.tickerUpdated);
  await channel.bindQueue(QUEUES.signalMarket, EXCHANGES.events, ROUTING.candleClosed);

  await channel.assertQueue(QUEUES.paperSignals, retryArgs);
  await channel.bindQueue(QUEUES.paperSignals, EXCHANGES.events, ROUTING.signalGenerated);

  await channel.assertQueue(QUEUES.websocketRealtime, retryArgs);
  await channel.bindQueue(QUEUES.websocketRealtime, EXCHANGES.events, ROUTING.tickerUpdated);
  await channel.bindQueue(QUEUES.websocketRealtime, EXCHANGES.events, ROUTING.candleClosed);
  await channel.bindQueue(QUEUES.websocketRealtime, EXCHANGES.events, ROUTING.signalGenerated);
  await channel.bindQueue(QUEUES.websocketRealtime, EXCHANGES.events, ROUTING.riskAlert);
  await channel.bindQueue(QUEUES.websocketRealtime, EXCHANGES.events, ROUTING.tradeExecuted);
  await channel.bindQueue(QUEUES.websocketRealtime, EXCHANGES.events, ROUTING.portfolioUpdated);

  await channel.assertQueue(QUEUES.monitoringEvents, retryArgs);
  await channel.bindQueue(QUEUES.monitoringEvents, EXCHANGES.events, '#');

  await channel.assertQueue(QUEUES.sentimentInputs, retryArgs);
  await channel.bindQueue(QUEUES.sentimentInputs, EXCHANGES.events, ROUTING.signalGenerated);
  await channel.bindQueue(QUEUES.sentimentInputs, EXCHANGES.events, ROUTING.tickerUpdated);

  await channel.assertQueue(QUEUES.quantMarket, retryArgs);
  await channel.bindQueue(QUEUES.quantMarket, EXCHANGES.events, ROUTING.tickerUpdated);
  await channel.bindQueue(QUEUES.quantMarket, EXCHANGES.events, ROUTING.sentimentUpdated);

  await channel.assertQueue(QUEUES.regimeQuant, retryArgs);
  await channel.bindQueue(QUEUES.regimeQuant, EXCHANGES.events, ROUTING.quantSnapshot);
  await channel.bindQueue(QUEUES.regimeQuant, EXCHANGES.events, ROUTING.sentimentUpdated);

  await channel.assertQueue(QUEUES.analyticsEvents, retryArgs);
  await channel.bindQueue(QUEUES.analyticsEvents, EXCHANGES.events, ROUTING.tradeExecuted);
  await channel.bindQueue(QUEUES.analyticsEvents, EXCHANGES.events, ROUTING.portfolioUpdated);
  await channel.bindQueue(QUEUES.analyticsEvents, EXCHANGES.events, ROUTING.executionFilled);
  await channel.bindQueue(QUEUES.analyticsEvents, EXCHANGES.events, ROUTING.strategyBacktest);

  await channel.assertQueue(QUEUES.copilotContext, retryArgs);
  await channel.bindQueue(QUEUES.copilotContext, EXCHANGES.events, ROUTING.signalGenerated);
  await channel.bindQueue(QUEUES.copilotContext, EXCHANGES.events, ROUTING.sentimentUpdated);
  await channel.bindQueue(QUEUES.copilotContext, EXCHANGES.events, ROUTING.regimeChanged);
  await channel.bindQueue(QUEUES.copilotContext, EXCHANGES.events, ROUTING.riskAlert);
  await channel.bindQueue(QUEUES.copilotContext, EXCHANGES.events, ROUTING.analyticsSnapshot);

  await channel.assertQueue(QUEUES.executionOrders, retryArgs);
  await channel.bindQueue(QUEUES.executionOrders, EXCHANGES.events, ROUTING.executionRequested);
  await channel.bindQueue(QUEUES.executionOrders, EXCHANGES.events, ROUTING.ensembleDecision);

  await channel.assertQueue(QUEUES.strategyLabRequests, retryArgs);
  await channel.bindQueue(QUEUES.strategyLabRequests, EXCHANGES.events, ROUTING.strategyBacktest);

  await channel.assertQueue(QUEUES.featureFlagEvents, retryArgs);
  await channel.bindQueue(QUEUES.featureFlagEvents, EXCHANGES.events, ROUTING.featureFlagUpdated);

  await channel.assertQueue(QUEUES.tenantEvents, retryArgs);
  await channel.bindQueue(QUEUES.tenantEvents, EXCHANGES.events, ROUTING.billingSubscriptionUpdated);
  await channel.bindQueue(QUEUES.tenantEvents, EXCHANGES.events, ROUTING.featureFlagUpdated);

  await channel.assertQueue(QUEUES.billingEvents, retryArgs);
  await channel.bindQueue(QUEUES.billingEvents, EXCHANGES.events, ROUTING.tenantCreated);
  await channel.bindQueue(QUEUES.billingEvents, EXCHANGES.events, ROUTING.billingUsageMetered);

  await channel.assertQueue(QUEUES.copyTradingEvents, retryArgs);
  await channel.bindQueue(QUEUES.copyTradingEvents, EXCHANGES.events, ROUTING.tradeExecuted);
  await channel.bindQueue(QUEUES.copyTradingEvents, EXCHANGES.events, ROUTING.copyFollowCreated);

  await channel.assertQueue(QUEUES.marketplaceEvents, retryArgs);
  await channel.bindQueue(QUEUES.marketplaceEvents, EXCHANGES.events, ROUTING.strategyBacktest);
  await channel.bindQueue(QUEUES.marketplaceEvents, EXCHANGES.events, ROUTING.marketplaceLicenseIssued);

  await channel.assertQueue(QUEUES.publicApiEvents, retryArgs);
  await channel.bindQueue(QUEUES.publicApiEvents, EXCHANGES.events, ROUTING.billingUsageMetered);

  await channel.assertQueue(QUEUES.socialEvents, retryArgs);
  await channel.bindQueue(QUEUES.socialEvents, EXCHANGES.events, ROUTING.copilotInsight);
  await channel.bindQueue(QUEUES.socialEvents, EXCHANGES.events, ROUTING.marketplaceStrategyPublished);
  await channel.bindQueue(QUEUES.socialEvents, EXCHANGES.events, ROUTING.copyMirrorExecuted);

  await channel.assertQueue(QUEUES.rankingEvents, retryArgs);
  await channel.bindQueue(QUEUES.rankingEvents, EXCHANGES.events, ROUTING.analyticsSnapshot);
  await channel.bindQueue(QUEUES.rankingEvents, EXCHANGES.events, ROUTING.marketplaceStrategyPublished);
  await channel.bindQueue(QUEUES.rankingEvents, EXCHANGES.events, ROUTING.copyMirrorExecuted);

  await channel.assertQueue(QUEUES.notificationEvents, retryArgs);
  await channel.bindQueue(QUEUES.notificationEvents, EXCHANGES.events, ROUTING.notificationRequested);
  await channel.bindQueue(QUEUES.notificationEvents, EXCHANGES.events, ROUTING.rankingUpdated);
  await channel.bindQueue(QUEUES.notificationEvents, EXCHANGES.events, ROUTING.complianceCaseOpened);

  await channel.assertQueue(QUEUES.complianceEvents, retryArgs);
  await channel.bindQueue(QUEUES.complianceEvents, EXCHANGES.events, ROUTING.executionSubmitted);
  await channel.bindQueue(QUEUES.complianceEvents, EXCHANGES.events, ROUTING.billingSubscriptionUpdated);
  await channel.bindQueue(QUEUES.complianceEvents, EXCHANGES.events, ROUTING.copyFollowCreated);

  await channel.assertQueue(QUEUES.auditEvents, retryArgs);
  await channel.bindQueue(QUEUES.auditEvents, EXCHANGES.events, ROUTING.executionSubmitted);
  await channel.bindQueue(QUEUES.auditEvents, EXCHANGES.events, ROUTING.executionFilled);
  await channel.bindQueue(QUEUES.auditEvents, EXCHANGES.events, ROUTING.ensembleDecision);
  await channel.bindQueue(QUEUES.auditEvents, EXCHANGES.events, ROUTING.copyMirrorRequested);
  await channel.bindQueue(QUEUES.auditEvents, EXCHANGES.events, ROUTING.billingSubscriptionUpdated);
  await channel.bindQueue(QUEUES.auditEvents, EXCHANGES.events, ROUTING.forensicsReplayRequested);

  await channel.assertQueue(QUEUES.ledgerCommands, retryArgs);
  await channel.bindQueue(QUEUES.ledgerCommands, EXCHANGES.events, ROUTING.depositConfirmed);
  await channel.bindQueue(QUEUES.ledgerCommands, EXCHANGES.events, ROUTING.withdrawalApproved);
  await channel.bindQueue(QUEUES.ledgerCommands, EXCHANGES.events, ROUTING.settlementCompleted);

  await channel.assertQueue(QUEUES.walletEvents, retryArgs);
  await channel.bindQueue(QUEUES.walletEvents, EXCHANGES.events, ROUTING.ledgerJournalPosted);
  await channel.bindQueue(QUEUES.walletEvents, EXCHANGES.events, ROUTING.walletHoldPlaced);
  await channel.bindQueue(QUEUES.walletEvents, EXCHANGES.events, ROUTING.walletHoldReleased);

  await channel.assertQueue(QUEUES.treasuryEvents, retryArgs);
  await channel.bindQueue(QUEUES.treasuryEvents, EXCHANGES.events, ROUTING.ledgerJournalPosted);
  await channel.bindQueue(QUEUES.treasuryEvents, EXCHANGES.events, ROUTING.withdrawalRequested);

  await channel.assertQueue(QUEUES.withdrawalEvents, retryArgs);
  await channel.bindQueue(QUEUES.withdrawalEvents, EXCHANGES.events, ROUTING.withdrawalRequested);
  await channel.bindQueue(QUEUES.withdrawalEvents, EXCHANGES.events, ROUTING.fraudAlertTriggered);
  await channel.bindQueue(QUEUES.withdrawalEvents, EXCHANGES.events, ROUTING.custodySigningCompleted);

  await channel.assertQueue(QUEUES.depositEvents, retryArgs);
  await channel.bindQueue(QUEUES.depositEvents, EXCHANGES.events, ROUTING.depositDetected);

  await channel.assertQueue(QUEUES.settlementEvents, retryArgs);
  await channel.bindQueue(QUEUES.settlementEvents, EXCHANGES.events, ROUTING.tradeExecuted);
  await channel.bindQueue(QUEUES.settlementEvents, EXCHANGES.events, ROUTING.copyMirrorExecuted);
  await channel.bindQueue(QUEUES.settlementEvents, EXCHANGES.events, ROUTING.marketplaceLicenseIssued);

  await channel.assertQueue(QUEUES.reconciliationEvents, retryArgs);
  await channel.bindQueue(QUEUES.reconciliationEvents, EXCHANGES.events, ROUTING.ledgerJournalPosted);
  await channel.bindQueue(QUEUES.reconciliationEvents, EXCHANGES.events, ROUTING.treasurySnapshotGenerated);
  await channel.bindQueue(QUEUES.reconciliationEvents, EXCHANGES.events, ROUTING.depositConfirmed);

  await channel.assertQueue(QUEUES.fraudEvents, retryArgs);
  await channel.bindQueue(QUEUES.fraudEvents, EXCHANGES.events, ROUTING.withdrawalRequested);
  await channel.bindQueue(QUEUES.fraudEvents, EXCHANGES.events, ROUTING.depositDetected);
  await channel.bindQueue(QUEUES.fraudEvents, EXCHANGES.events, ROUTING.copyMirrorRequested);

  await channel.assertQueue(QUEUES.custodyEvents, retryArgs);
  await channel.bindQueue(QUEUES.custodyEvents, EXCHANGES.events, ROUTING.custodySigningRequested);
  await channel.bindQueue(QUEUES.custodyEvents, EXCHANGES.events, ROUTING.withdrawalApproved);

  await channel.assertQueue(QUEUES.paymentRailEvents, retryArgs);
  await channel.bindQueue(QUEUES.paymentRailEvents, EXCHANGES.events, ROUTING.withdrawalProcessing);
  await channel.bindQueue(QUEUES.paymentRailEvents, EXCHANGES.events, ROUTING.depositDetected);

  await channel.assertQueue(QUEUES.financialAuditEvents, retryArgs);
  await channel.bindQueue(QUEUES.financialAuditEvents, EXCHANGES.events, ROUTING.ledgerJournalPosted);
  await channel.bindQueue(QUEUES.financialAuditEvents, EXCHANGES.events, ROUTING.ledgerReversalPosted);
  await channel.bindQueue(QUEUES.financialAuditEvents, EXCHANGES.events, ROUTING.reconciliationFailed);
  await channel.bindQueue(QUEUES.financialAuditEvents, EXCHANGES.events, ROUTING.withdrawalCompleted);

  await channel.bindQueue(QUEUES.websocketRealtime, EXCHANGES.events, ROUTING.sentimentUpdated);
  await channel.bindQueue(QUEUES.websocketRealtime, EXCHANGES.events, ROUTING.quantSnapshot);
  await channel.bindQueue(QUEUES.websocketRealtime, EXCHANGES.events, ROUTING.ensembleDecision);
  await channel.bindQueue(QUEUES.websocketRealtime, EXCHANGES.events, ROUTING.regimeChanged);
  await channel.bindQueue(QUEUES.websocketRealtime, EXCHANGES.events, ROUTING.copilotInsight);
  await channel.bindQueue(QUEUES.websocketRealtime, EXCHANGES.events, ROUTING.executionSubmitted);
  await channel.bindQueue(QUEUES.websocketRealtime, EXCHANGES.events, ROUTING.executionFilled);
  await channel.bindQueue(QUEUES.websocketRealtime, EXCHANGES.events, ROUTING.analyticsSnapshot);
  await channel.bindQueue(QUEUES.websocketRealtime, EXCHANGES.events, ROUTING.socialActivityCreated);
  await channel.bindQueue(QUEUES.websocketRealtime, EXCHANGES.events, ROUTING.rankingUpdated);
  await channel.bindQueue(QUEUES.websocketRealtime, EXCHANGES.events, ROUTING.notificationDispatched);
  await channel.bindQueue(QUEUES.websocketRealtime, EXCHANGES.events, ROUTING.marketplaceStrategyPublished);
  await channel.bindQueue(QUEUES.websocketRealtime, EXCHANGES.events, ROUTING.copyMirrorExecuted);
  await channel.bindQueue(QUEUES.websocketRealtime, EXCHANGES.events, ROUTING.walletBalanceUpdated);
  await channel.bindQueue(QUEUES.websocketRealtime, EXCHANGES.events, ROUTING.withdrawalFlagged);
  await channel.bindQueue(QUEUES.websocketRealtime, EXCHANGES.events, ROUTING.withdrawalCompleted);
  await channel.bindQueue(QUEUES.websocketRealtime, EXCHANGES.events, ROUTING.depositConfirmed);
  await channel.bindQueue(QUEUES.websocketRealtime, EXCHANGES.events, ROUTING.treasurySnapshotGenerated);
  await channel.bindQueue(QUEUES.websocketRealtime, EXCHANGES.events, ROUTING.reconciliationFailed);
  await channel.bindQueue(QUEUES.websocketRealtime, EXCHANGES.events, ROUTING.fraudAlertTriggered);
  await channel.bindQueue(QUEUES.websocketRealtime, EXCHANGES.events, ROUTING.financialAuditReportGenerated);
}
