FROM node:24-slim AS base
WORKDIR /repo
RUN corepack enable

FROM base AS deps
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./
COPY packages/config/package.json packages/config/
COPY packages/domain/package.json packages/domain/
COPY apps/api/package.json apps/api/
RUN pnpm install --frozen-lockfile

FROM deps AS build
COPY packages/config packages/config
COPY packages/domain packages/domain
COPY apps/api apps/api
RUN pnpm --filter @finance/domain run build && pnpm --filter @finance/api run build

FROM base AS runtime
ENV NODE_ENV=production
COPY --from=build /repo/packages/config packages/config
COPY --from=build /repo/packages/domain packages/domain
COPY --from=build /repo/apps/api apps/api
COPY --from=deps /repo/node_modules node_modules
COPY --from=deps /repo/apps/api/node_modules apps/api/node_modules
WORKDIR /repo/apps/api
EXPOSE 4000
CMD ["node", "dist/index.js"]
