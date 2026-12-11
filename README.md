# ⚡ PhiTech Web Dashboard

> Enterprise web console for PhiTech utility operations: consumer, meter, substation and distribution-transformer (DT) management. It is the web version of the PhiTech mobile app and uses the same backend APIs.

![Angular](https://img.shields.io/badge/Angular-17-DD0031?logo=angular)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript)
![RxJS](https://img.shields.io/badge/RxJS-7.8-B7178C?logo=reactivex)
![IDE](https://img.shields.io/badge/IDE-Visual%20Studio%202026-5C2D91?logo=visualstudio)
![License](https://img.shields.io/badge/license-Proprietary-lightgrey)

---

## 📌 Overview

The PhiTech mobile app is used in the field to view and update consumer and network data. **PhiTech Web Dashboard** brings the same workflows to the desktop browser with:

- a modern, responsive admin layout (sidebar, top bar, KPI cards, data tables, charts)
- **the same REST APIs as the mobile app**, so there is one backend and one source of truth
- a feature-based, layered architecture that a team can grow screen by screen

## ✨ Features

| Module | Description | Status |
|---|---|---|
| 🔐 Authentication | Login, token handling, route guards, auto logout | Planned |
| 📊 Dashboard | KPIs (consumers, active meters, DT substations, pending updates), recent activity | In progress |
| 👤 Consumer Details | Search a consumer, view profile, meter, DT and substation mapping | Planned |
| 🔌 Consumer ↔ Meter | View and update consumer–meter mapping | Planned |
| 🏭 Substation ↔ DT | View and update substation–DT mapping | Planned |
| 🔗 Consumer ↔ DT | View and update consumer–DT mapping | Planned |
| 📁 Reports | Filter, sort, paginate and export (Excel/PDF) | Planned |

## 🏗️ Architecture

The app follows a **Core / Shared / Features** structure with a clear flow between layers:

```
UI Component  →  Facade (state)  →  API Service  →  HttpClient + Interceptors  →  Backend REST API
     ▲                                                                                   │
     └──────────────────────── typed Models / DTOs ◄─────────────────────────────────────┘
```

| Layer | Responsibility |
|---|---|
| **Pages / Components** | Presentation only. No direct HTTP calls. |
| **Facades** | Screen state (loading, data, errors) exposed as Observables/Signals |
| **API Services** | One service per backend resource; wraps endpoints from `api-endpoints.ts` |
| **Models** | TypeScript interfaces for every request and response (shared with mobile contracts) |
| **Core** | Singletons: interceptors (auth token, errors, loader), guards, config |
| **Shared** | Reusable UI: tables, cards, dialogs, pipes, directives |

### Folder structure

```
phitech-web/                       # repository root
├── README.md
└── PhiTech/                       # Angular app (target structure)
├── src/
│   ├── app/
│   │   ├── core/                  # Loaded once
│   │   │   ├── interceptors/      # auth.interceptor.ts, error.interceptor.ts, loader.interceptor.ts
│   │   │   ├── guards/            # auth.guard.ts
│   │   │   ├── services/          # auth.service.ts, storage.service.ts, toast.service.ts
│   │   │   └── constants/         # api-endpoints.ts (all mobile app API URLs in one place)
│   │   ├── shared/                # Reusable UI
│   │   │   ├── components/        # data-table, stat-card, page-header, confirm-dialog
│   │   │   ├── pipes/
│   │   │   └── directives/
│   │   ├── layout/                # shell: sidebar, navbar, footer
│   │   ├── features/              # One folder per business module
│   │   │   ├── auth/
│   │   │   ├── dashboard/
│   │   │   ├── consumer-details/
│   │   │   │   ├── models/        # consumer.model.ts
│   │   │   │   ├── services/      # consumer-api.service.ts
│   │   │   │   ├── state/         # consumer.facade.ts
│   │   │   │   └── pages/         # consumer-list, consumer-detail
│   │   │   ├── consumer-meter/
│   │   │   ├── substation-dt/
│   │   │   └── consumer-dt/
│   │   ├── app.routes.ts          # Lazy-loaded feature routes
│   │   └── app.config.ts
│   ├── environments/              # environment.ts / environment.prod.ts (API base URL)
│   ├── assets/
│   └── styles/                    # theme, variables, design tokens
├── angular.json
├── package.json
└── README.md
```

## 🔌 API Integration

All endpoints are the **same ones the mobile app uses**. They are listed in `src/app/core/constants/api-endpoints.ts`. The base URL comes from `src/environments/`.

| Module | Method | Endpoint | Purpose |
|---|---|---|---|
| Auth | `POST` | `/api/...` | Login |
| Consumer | `GET` | `/api/...` | Consumer details |
| Consumer–Meter | `GET` / `POST` | `/api/...` | Get / update mapping |
| Substation–DT | `GET` / `POST` | `/api/...` | Get / update mapping |
| Consumer–DT | `GET` / `POST` | `/api/...` | Get / update mapping |

> Fill in this table from the mobile app's API layer as each module is built.

## 🛠️ Tech Stack

- **Framework:** Angular 17 (standalone components, lazy routes)
- **Language:** TypeScript 5
- **State and async:** RxJS / Angular Signals
- **Styling:** SCSS with design tokens, Font Awesome icons
- **HTTP:** Angular `HttpClient` with interceptors
- **IDE:** Visual Studio 2026 (`.esproj` JavaScript/TypeScript project) or VS Code
- **Version control:** Git + GitHub

## 🚀 Getting Started

### Prerequisites
- Node.js 20 LTS or later
- Angular CLI 17: `npm install -g @angular/cli@17`
- Visual Studio 2026 with the **Node.js / JavaScript and TypeScript** workload

### Setup
```bash
git clone https://github.com/Saurabh-J14/phitech-web.git
cd phitech-web/PhiTech
npm install
```

Set the API base URL in `PhiTech/src/environments/environment.ts`:
```ts
export const environment = {
  production: false,
  apiBaseUrl: 'https://<your-api-host>/api'
};
```

### Run
```bash
npm start          # http://localhost:4200
npm run build      # production build in /dist
```

### Open in Visual Studio 2026
1. **File → Open → Project/Solution** and pick the `.esproj` file, or use **File → Open → Folder**.
2. Press **F5** to run with debugging.
3. Use **Git → Git Changes** to commit, pull and push, and **Git → Manage Branches** for branches.

## 🌿 Git Workflow

| Branch | Purpose |
|---|---|
| `main` | Production-ready code |
| `develop` | Integration branch |
| `feature/<module>` | One branch per feature, e.g. `feature/consumer-details` |
| `fix/<issue>` | Bug fixes |

**Commit convention** ([Conventional Commits](https://www.conventionalcommits.org/)):
```
feat(consumer): add consumer details page
fix(auth): handle expired token
refactor(core): move endpoints to constants
```

## 🗺️ Roadmap

- [x] Project shell: sidebar, navbar, dashboard layout
- [ ] Core layer: environments, interceptors, auth guard
- [ ] Login with the mobile app's auth API
- [ ] Consumer Details module
- [ ] Consumer–Meter, Substation–DT and Consumer–DT modules
- [ ] Reports and export
- [ ] Dark / light theme
- [ ] Unit tests and CI pipeline

## 📄 License

Proprietary © PhiTech. All rights reserved.
