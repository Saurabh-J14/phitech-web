# ⚡ PhiTech Web Dashboard

> Web console for PhiTech utility operations: consumer, meter, substation, feeder and distribution-transformer (DT) management. It is the web version of the PhiTech Android app (Consumer_Details) and uses **the same backend APIs**.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?logo=javascript&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![IDE](https://img.shields.io/badge/IDE-Visual%20Studio%202026-5C2D91?logo=visualstudio)

---

## ✨ Features

| Module | What it does | APIs |
|---|---|---|
| 🔐 **Login** | Sign in with the mobile app's user ID and password; session kept across refresh | `Login` |
| 📊 **Dashboard** | Total / Completed / Pending counts, survey progress chart, consumer lists with full record and meter photo | `TotalConsumer`, `GetCompletedCount`, `PendingTotalConsumer`, `GetAllSubstation` |
| 👥 **Consumer List** | Substation → Feeder → DT picker, consumers on a feeder | `GetFeederIDBySubstationName`, `GetDTCNAMEByFeederID`, `GetConsumerListByFeederID` |
| 🔎 **Consumer Details** | Look up by consumer number, view profile, **update** meter, phase, voltage, load, mobile, DT mapping, GPS location and photo | `GetConsumerDataByConsumerNumber`, `EditConsumerDetails` |
| 🏭 **Substation & Feeder** | Browse the network hierarchy with DTs per feeder | `GetAllSubstation`, `GetFeederIDBySubstationName`, `GetDTCNAMEByFeederID` |
| 🔌 **DT Management** | Add and delete DTs on a feeder | `CreateNewDT`, `DeleteDTCNAME` |

## 🏗️ Architecture

Each layer only talks to the one below it:

```
Page (features/*/pages)
  └─► Hook (features/*/hooks)          React Query: caching, loading, errors, refetch
        └─► Service (services/*)        one function per endpoint
              └─► httpClient (core/api) axios: Bearer token, unwraps { resCode, resData, resMessage }, 401 → logout
                    └─► Backend REST API (same as the Android app)
```

| Layer | Folder | Android equivalent |
|---|---|---|
| Endpoints | `src/core/api/endpoints.js` | `ApiInterface.kt` |
| Request bodies | `src/core/api/requestBodies.js` | `data/body/*.kt` |
| HTTP client | `src/core/api/httpClient.js` | `RetrofitClient.kt` |
| Services | `src/services/*.js` | `data/repository/*.kt` |
| Hooks (state) | `src/features/*/hooks/*.js` | `ui/viewModel/*.kt` |
| Pages / components | `src/features/*/pages`, `components` | Activities / Fragments / layouts |
| Session | `src/core/auth/authStore.js` | `PrefManager.kt` |

### Folder structure

```
phitech-web/
├── README.md
└── PhiTech/                          # React app
    ├── index.html
    ├── vite.config.js                # dev proxy for /api and /images
    ├── jsconfig.json                 # "@/..." import alias
    ├── .env.example                  # copy to .env
    └── src/
        ├── main.jsx                  # entry point
        ├── app/                      # router.jsx, providers.jsx
        ├── config/                   # env.js
        ├── core/
        │   ├── api/                  # endpoints, requestBodies, httpClient, normalize
        │   └── auth/                 # authStore (zustand), ProtectedRoute
        ├── services/                 # authService, networkService, consumerService, statsService
        ├── components/
        │   ├── layout/               # AppLayout, Sidebar, Topbar
        │   └── ui/                   # Button, Card, DataTable, Drawer, Select, StatCard, States…
        ├── features/
        │   ├── auth/                 # LoginPage
        │   ├── dashboard/            # DashboardPage, useStats
        │   ├── consumers/            # List & Details pages, ConsumerProfile, ConsumerUpdateForm
        │   └── network/              # NetworkPage, DtManagementPage, NetworkPicker
        ├── styles/                   # Tailwind theme
        └── utils/
```

## 🔌 API Reference

Base URL: the same server as `RetrofitClient.BASE_URL` in the Android app. Every call sends `Authorization: Bearer <token>`.
Every response has the shape `{ resCode, resData, resMessage }`.

| Method | Endpoint | Body / Query |
|---|---|---|
| `POST` | `/api/Consumer/Login` | `{ userID: number, password }` → `resData.token` |
| `GET` | `/api/Consumer/GetAllSubstation` | → `string[]` |
| `POST` | `/api/Consumer/GetFeederIDBySubstationName` | `{ SubstationName }` → `string[]` |
| `POST` | `/api/Consumer/GetDTCNAMEByFeederID` | `{ FeederID }` → `string[]` |
| `POST` | `/api/Consumer/CreateNewDT` | `{ DTC_Name, feederID, feeder_Name, substation_Name }` |
| `DELETE` | `/api/Consumer/DeleteDTCNAME` | `?DTCNAME=` |
| `POST` | `/api/Consumer/GetConsumerListByFeederID` | `{ feederId }` → `string[]` (consumer numbers) |
| `POST` | `/api/Consumer/GetConsumerDataByConsumerNumber` | `{ Consumer_Number, DTC_NAME }` |
| `PUT` | `/api/Consumer/EditConsumerDetails` | `?ConsumerNumber=` + multipart: `MeterNumber, FeederId, Feeder_Name, Substation_Name, PhaseDesignation, Voltage, DTCName, DTCCode, Latitude, Longitude, Location, UserID, SanctionedLoad, MobileNo, CreatedOn, Image` |
| `GET` | `/api/Consumer/TotalConsumer` | → `{ data[], totalCount }` |
| `GET` | `/api/Consumer/GetCompletedCount` | → `{ data[], totalCount }` |
| `GET` | `/api/Consumer/PendingTotalConsumer` | → `{ data[], totalCount }` |

## 🛠️ Tech Stack

- **React 19** with plain **JavaScript** (JSX), built with **Vite**
- **React Router 7**: routes, protected routes, lazy-loaded pages
- **TanStack React Query**: server state, caching, auto-refresh
- **Axios**: HTTP client with interceptors
- **Zustand**: auth session store
- **Tailwind CSS 4**: dark theme with design tokens
- **lucide-react** icons, **Recharts** charts, **react-hot-toast** notifications

## 🚀 Getting Started

### Prerequisites
- Node.js 20 LTS or later
- Visual Studio 2026 (or VS Code)
- Network access to the API server (same as the mobile app)

### Setup
```bash
git clone https://github.com/Saurabh-J14/phitech-web.git
cd phitech-web/PhiTech
npm install
cp .env.example .env      # then set VITE_API_PROXY_TARGET to the API server
```

### Run
```bash
npm run dev       # http://localhost:5173
npm run build     # production build in PhiTech/dist
npm run preview   # serve the production build
```

In development, Vite forwards `/api` and `/images` to `VITE_API_PROXY_TARGET`, so the browser has no CORS problems.
For production, either host the app behind the same domain as the API (recommended), or set `VITE_API_BASE_URL` and enable CORS on the API.

### Open in Visual Studio 2026
1. **File → Open → Folder…** and select `phitech-web`.
2. Open a terminal (**View → Terminal**) in `PhiTech` and run `npm install`, then `npm run dev`.
3. **Git → Git Changes** to commit, pull and push. **Git → Manage Branches** for branches.

## 🌿 Git Workflow

| Branch | Purpose |
|---|---|
| `main` | Stable code |
| `saurabh` | Active development |
| `feature/<module>` | Optional per-feature branches |

Commit convention ([Conventional Commits](https://www.conventionalcommits.org/)):
```
feat(consumer): add consumer update form
fix(api): handle resCode errors
```

## 🗺️ Roadmap

- [x] React project with layered architecture
- [x] API layer matching the Android app
- [x] Login, Dashboard, Consumer List, Consumer Details + Update, Network, DT Management
- [ ] Map view of surveyed consumers
- [ ] Export lists to Excel / PDF
- [ ] Role-based access
- [ ] Unit tests and CI

## 📄 License

Proprietary © PhiTech. All rights reserved.
