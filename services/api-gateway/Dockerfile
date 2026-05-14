FROM node:22-alpine AS deps
WORKDIR /app
COPY package*.json ./
COPY services/api-gateway/package*.json services/api-gateway/
COPY packages/contracts/package*.json packages/contracts/
RUN npm install

FROM deps AS build
COPY . .
RUN npm run build -w services/api-gateway

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/services/api-gateway/dist ./dist
CMD ["node", "dist/main.js"]
