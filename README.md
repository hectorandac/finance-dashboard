# finance-dashboard

A self-hosted, single-owner personal finance app: monthly closes by category,
savings funds fed by category spending, investment tiers and holdings, money lent
out, and multi-currency conversion. It also exposes an MCP endpoint, so an AI
agent can act as your financial manager.

| Part | Stack | Path |
|---|---|---|
| API | Fastify 5, MongoDB, zod | `apps/api` |
| Web | Next.js | `apps/web` |
| Mobile | Flutter (quick-add expenses, notifications) | `apps/mobile` |
| Domain logic | TypeScript, shared by the API and web | `packages/domain` |
| Deploy | Helm chart, Dockerfiles, docker-compose | `deploy/helm/finance`, `docker/` |

```mermaid
flowchart LR
  web["Next.js web"] --> api["Fastify API<br/>REST :4001"]
  mobile["Flutter app<br/>quick-add, notifications"] --> api
  api --> db[("MongoDB")]
  agent["AI agent<br/>in an allowed namespace"] -->|Bearer token| mcp["MCP endpoint :4100<br/>same process, own port"]
  mcp -->|calls the REST routes in-process| api
```

## Run locally

```bash
cp .env.example .env        # set JWT_SECRET and ADMIN_PASSWORD
docker compose up --build   # web http://localhost:3001, API http://localhost:4001
```

Development: `pnpm install`, then `pnpm dev:api` and `pnpm --filter @finance/web dev`.
Tests: `pnpm test`. The API tests start an in-memory MongoDB, which needs `libcurl`.

## MCP (AI agent access)

With `MCP_TOKEN` set, the API serves an MCP endpoint (Streamable HTTP, stateless)
at `http://<api-host>:4100/mcp`, on its own port so it can stay off your public
ingress. Clients send `Authorization: Bearer <MCP_TOKEN>`. The tools act as one
owner (`MCP_OWNER_USERNAME`, default the admin user).

![The 12 MCP tools: seven read-only, five that write](docs/mcp-tools.png)

| Tool | Does |
|---|---|
| `overview` | Dashboard summary, the month's close and the phone app's draft |
| `list_setup` | Categories, funds, category-fund links, investment tiers, currencies |
| `list_months`, `get_month` | Closed months: totals, or one month in full with edit history |
| `category_trend`, `fund_history` | One category against its budget target over time; one fund's growth |
| `investments` | Tier dashboard, holdings with quotes, at-risk capital |
| `quick_add_expense` | Add an amount to a category for a month |
| `close_month` | Record a month (with `dryRun` to preview the allocation) |
| `edit_month` | Change a closed month |
| `change_setup` | Create/update categories, funds, links, tiers, assets, holdings, lent money |
| `record_asset_performance` | Monthly return for an asset |

The tools run the app's own REST routes in-process, so validation, allocation
recompute and edit history apply exactly as in the UI. These guardrails are
enforced in code:

- There are no delete tools.
- Editing an earlier month, and any change to categories, funds, links or tiers,
  needs `confirmedByOwner: true`.

Example client config (Hermes Agent):

```yaml
mcp_servers:
  finance:
    url: http://finance-api.finance.svc.cluster.local:4100/mcp
    headers:
      Authorization: "Bearer ${FINANCE_MCP_TOKEN}"
```

## Deploy (Kubernetes)

```bash
kubectl -n finance create secret generic finance-api-env \
  --from-literal=JWT_SECRET=... --from-literal=ADMIN_USERNAME=... --from-literal=ADMIN_PASSWORD=...
kubectl -n finance create secret generic finance-mcp --from-literal=token=...   # if mcp.enabled
helm upgrade --install finance deploy/helm/finance -n finance -f my-values.yaml
```

Put your registry, domains and image tags in your own values file (see the
comments in `deploy/helm/finance/values.yaml`). The chart's NetworkPolicies limit
MongoDB to the API, and the MCP port to `mcp.allowedNamespaces`.

## License

MIT, see [LICENSE](LICENSE).
