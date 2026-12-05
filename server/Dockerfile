FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN addgroup -S appgroup && adduser -S node -G appgroup 2>/dev/null || true
COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY src ./src
COPY data ./data
COPY scripts ./scripts
RUN chown -R node:node /app
USER node
EXPOSE 5000
CMD ["node", "src/index.js"]
