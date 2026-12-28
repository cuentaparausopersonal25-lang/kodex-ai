# Kodex AI

Kodex is a cloud-first multipurpose AI workspace with Chat normal, Chat Code and Kodex Guardian. The visual identity uses a dark navy base with blue and cyan accents.

## Included
- Next.js + TypeScript responsive web app scaffold.
- Dashboard with Chat, Chat Code and Guardian proposal panels.
- Guardian proposals can target Kodex or Guardian itself.
- Supabase SQL schema for profiles, conversations, messages, proposals and audit logs.
- Health endpoint, Supabase browser-client factory and CI workflow.
- Guardian policy reference allowing self-updates only through reviewed, tested and human-approved changes.

## Current status
This is a project scaffold and UI demonstration, not a fully deployed AI service. Chat responses are illustrative. Approving a proposal in the dashboard changes only local demo state: it does not edit GitHub, run tests, deploy code or send push notifications.

Real AI providers, Google sign-in, GitHub App permissions, persistent memory, scheduled monitoring, push notifications and the production update runner require credentials and deployment configuration. Never put secrets in source files or Git history.

## Local development
Requirements: Node.js 22+ and npm.

    npm install
    cp .env.example .env.local
    npm run dev

Open http://localhost:3000.

## Environment and Supabase
Copy .env.example to .env.local for local work. Configure provider credentials only in server-side environment variables or your hosting provider's secret manager. Never commit .env.local, service-role keys, OAuth secrets or model API keys. Review and run supabase/migrations/0001_initial_schema.sql in a Supabase project. Keep the service-role key server-side only.

## Guardian safety model
Guardian may prepare changes to Kodex and to its own code. It must not change or remove mandatory human approval, access or reveal secrets, deploy without passing checks and a rollback plan, or perform destructive data operations without separate explicit authorization.

Recommended production update path: create a branch, open a pull request, run CI, show the diff and risk summary, request human approval, then deploy with rollback support. High-risk changes should require additional review.

## Free-tier note
The architecture aims to use free tiers where available. Provider quotas, hosting limits, model availability and push-notification delivery are controlled by third parties and can change. No provider is unlimited or guaranteed free.
