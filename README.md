# retro-retro
application de rétrospective agile

## Démarrage

Prérequis : Node.js LTS, pnpm 10, Docker.

```bash
pnpm install                 # installe toutes les dépendances du monorepo
docker compose up -d         # démarre MongoDB (port 27017)
pnpm dev                     # API (http://localhost:4000) et webapp (http://localhost:3000)
```

Variables de l'API (voir `apps/api/.env.example`) : `MONGODB_URI`, `SESSION_SECRET`, `GOOGLE_CLIENT_ID`,
`GOOGLE_CLIENT_SECRET`, `CALLBACK_URL`, `WEBAPP_URL`. Sans identifiants Google, la connexion réelle est désactivée
mais les tests E2E fonctionnent (session simulée, ADR-0020).

## Tests

```bash
pnpm test:unit               # tests unitaires de l'API (Vitest)
pnpm test:e2e                # scénarios Cucumber + Playwright (docs/scenarios), nécessite MongoDB et `pnpm dev`
```

Le rapport HTML/JSON des scénarios est écrit dans `tests/e2e/reports/`. Le contrat entre l'interface et les tests
(sélecteurs `data-testid` et attributs du canevas) est décrit dans `docs/guides/e2e-contract.md`.
