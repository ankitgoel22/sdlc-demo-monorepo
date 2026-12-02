# FT platform monorepo (demo)

Two services and one shared library in a single repo, built with **npm workspaces + Nx**.
CI and CD only touch what a change actually affects.

```
.
├── libs/
│   └── geo-utils/          @ft/geo-utils: haversine distance, ETA maths (shared)
├── services/
│   ├── shipment-api/       shipments + ETA         → depends on @ft/geo-utils
│   └── fleet-api/          trucks + nearest truck  → depends on @ft/geo-utils
├── deploy/
│   └── rollout.template.yaml   one canary template for every service
├── tools/
│   └── affected.js         "what does this change affect?" (Nx project graph)
└── .github/
    ├── CODEOWNERS          ownership per folder
    └── workflows/          ci.yml, cd.yml, deploy.yml (shared by all services)
```

## Dependency graph

```mermaid
graph LR
  shipment-api --> geo-utils["@ft/geo-utils"]
  fleet-api --> geo-utils
```

Nx infers this from each `package.json` (`"@ft/geo-utils": "*"`).

## What runs when

| You change… | Affected | CI lints/tests | CD builds + deploys |
|---|---|---|---|
| `services/fleet-api/**` | fleet-api | fleet-api | fleet-api only |
| `services/shipment-api/**` | shipment-api | shipment-api | shipment-api only |
| `libs/geo-utils/**` | geo-utils + both services | all 3 | both services |
| root config (`package-lock.json`, `nx.json`) | everything | all | all |

- **CI** (`ci.yml`): `nx affected -t lint test`, then a Docker build + E2E for each affected service (a matrix job). A single **"CI passed"** job is the required status check, so branch protection works however many matrix jobs run.
- **CD** (`cd.yml`): plan → build & push one image per affected service → staging canary + E2E → production canary + smoke → per-service release tag (e.g. `fleet-api@v1.0.4`).

## Local commands

```bash
npm ci
npx nx graph                                   # interactive dependency graph
npx nx show projects --affected --base=main    # what does my branch affect?
npx nx affected -t lint test --base=main       # test only that
npx nx run-many -t lint test                   # everything
node tools/affected.js main HEAD               # Markdown summary used in CI
```

Nx caches task results: re-running an unchanged project's tests is instant.
