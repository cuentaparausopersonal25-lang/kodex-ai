# Kodex architecture

## Runtime boundaries
- The browser renders the user interface and may use only public, user-scoped credentials.
- Server routes own provider API calls and all privileged operations.
- Supabase Auth identifies users; PostgreSQL Row Level Security scopes user data.
- GitHub integration should use a GitHub App with narrowly scoped installation permissions.

## AI routing
A server-side router should classify a request (chat, code, image analysis, or other supported task), check provider availability and quotas, then choose an eligible provider. Provider keys stay in deployment secret storage. If no provider is configured or a free quota is exhausted, return a clear unavailable/limit response rather than silently incurring charges.

## Guardian update lifecycle
1. Scheduled or event-driven checks collect health signals and repository status.
2. Guardian produces a structured proposal with a risk level, rationale, patch and rollback plan.
3. The patch is isolated on a dedicated branch and opened as a pull request.
4. CI and security checks run in an isolated environment.
5. The owner reviews the diff and explicitly approves or rejects it.
6. Only approved, passing changes may be deployed.
7. A deployment record and audit event are stored; failed health checks trigger rollback.

Guardian may propose changes to its own implementation. It cannot alter the approval gate, audit trail, secret boundaries, or rollback requirements. Those controls must be enforced outside model-generated code and protected by repository/deployment permissions.

## Notifications
Push notifications require an installed PWA/service worker, explicit browser permission, a server-side push provider and stored device subscriptions. Notification delivery is best-effort and must never itself approve a change.

## Current implementation status
The repository currently contains the responsive UI scaffold, demonstration-only chat and proposal controls, a health endpoint, a policy reference, a SQL schema and CI workflow. The integrations and production update runner described above are architecture requirements, not yet active services.
