FROM node:22-alpine AS deps
WORKDIR /app
COPY package*.json ./
COPY tsconfig.base.json ./
COPY packages/contracts/package*.json packages/contracts/
COPY services/event-bus/package*.json services/event-bus/
COPY services/market-stream/package*.json services/market-stream/
COPY services/market-normalizer/package*.json services/market-normalizer/
COPY services/signal-engine/package*.json services/signal-engine/
COPY services/paper-trading/package*.json services/paper-trading/
COPY services/websocket-hub/package*.json services/websocket-hub/
COPY services/monitoring/package*.json services/monitoring/
COPY services/ai-copilot/package*.json services/ai-copilot/
COPY services/sentiment-engine/package*.json services/sentiment-engine/
COPY services/quant-engine/package*.json services/quant-engine/
COPY services/execution-engine/package*.json services/execution-engine/
COPY services/strategy-lab/package*.json services/strategy-lab/
COPY services/market-regime-engine/package*.json services/market-regime-engine/
COPY services/analytics-engine/package*.json services/analytics-engine/
COPY services/feature-flags/package*.json services/feature-flags/
COPY services/tenant-manager/package*.json services/tenant-manager/
COPY services/billing-engine/package*.json services/billing-engine/
COPY services/copy-trading/package*.json services/copy-trading/
COPY services/strategy-marketplace/package*.json services/strategy-marketplace/
COPY services/public-api/package*.json services/public-api/
COPY services/social-engine/package*.json services/social-engine/
COPY services/ranking-engine/package*.json services/ranking-engine/
COPY services/notification-center/package*.json services/notification-center/
COPY services/compliance-core/package*.json services/compliance-core/
COPY services/audit-forensics/package*.json services/audit-forensics/
COPY services/ledger-core/package*.json services/ledger-core/
COPY services/wallet-engine/package*.json services/wallet-engine/
COPY services/treasury-engine/package*.json services/treasury-engine/
COPY services/settlement-engine/package*.json services/settlement-engine/
COPY services/withdrawal-engine/package*.json services/withdrawal-engine/
COPY services/deposit-engine/package*.json services/deposit-engine/
COPY services/reconciliation-engine/package*.json services/reconciliation-engine/
COPY services/fraud-engine/package*.json services/fraud-engine/
COPY services/custody-engine/package*.json services/custody-engine/
COPY services/payment-rails/package*.json services/payment-rails/
COPY services/financial-audit/package*.json services/financial-audit/
RUN npm install

FROM deps AS build
ARG SERVICE_PATH
COPY packages packages
COPY services services
RUN npm run build -w packages/contracts
RUN npm run build -w services/event-bus
RUN npm run build -w ${SERVICE_PATH}

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ARG SERVICE_PATH
ENV SERVICE_PATH=${SERVICE_PATH}
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/packages ./packages
COPY --from=build /app/services ./services
CMD ["sh", "-c", "node ${SERVICE_PATH}/dist/index.js"]
