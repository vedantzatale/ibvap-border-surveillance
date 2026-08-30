# IBVAP — Intelligent Border Video Analytics Platform

**SIH Problem Statement 26187** — AI-Based Intelligent Video Analytics Platform for Border Surveillance using Existing CCTV Infrastructure
**Team:** Power Rangers

IBVAP is a working demo/prototype of a command platform that turns existing CCTV infrastructure into an intelligent border-surveillance system: edge AI detection → virtual-fence and watchlist checks → threat classification → operator alerting → incident verification → QRT dispatch → field resolution → tamper-evident evidence logging.

This build is a **self-contained frontend demo**. There is no backend server or database to start — `npm run dev` is the entire application. Every "AI", "CCTV feed", and "blockchain ledger" behavior described below is simulated client-side, behind clean service interfaces designed so each can later be swapped for a real implementation without touching the UI. See [What's simulated vs. real](#whats-simulated-vs-real) and [Integrating real components later](#integrating-real-components-later).

## Quick start

```bash
cd frontend
npm install
npm run dev
```

Open the printed local URL (typically `http://localhost:5173`). No environment variables, API keys, database, or external services are required.

To produce a production build: `npm run build` (output in `frontend/dist`), previewed with `npm run preview`.

## Demo credentials

Shown directly on the login screen as one-click "Demo Access" cards. Manual login also works:

| Role | Operator ID | Password |
|---|---|---|
| Command Operator | `OP-1042` | `ibvap2026` |
| System Administrator | `ADM-0110` | `ibvap2026` |
| Field Officer | `FO-2207` | `ibvap2026` |

Role-based routing/guards: Command Operator and System Administrator land on the Command Dashboard (Admin gets two extra pages, Camera Management and System Health); Field Officer lands on a mobile-first dispatch view. Authentication is a demo-appropriate client-side simulation (Zustand store persisted to `localStorage`), not a real JWT/session — there is no backend to issue one.

## Running the main demo story

1. Log in as **Command Operator**.
2. On the Command Dashboard, open the collapsed **Demo Simulation Control** bar (bottom-left).
3. Click **Run Full Incident Scenario**. This scripts the flagship story: a person appears on CAM-07, gets tracked, crosses the Sector-07 virtual fence, and a CRITICAL alert fires — you're taken straight to the new Incident.
4. On the Incident page: **Verify Threat** → **Dispatch QRT** (watch the QRT card's live ETA countdown).
5. Sign out and log back in as **Field Officer**. The dispatched incident is waiting — **Acknowledge** → **Arrived on Site** → **Mark Resolved**.
6. Open **Evidence Audit** as Command Operator/Admin — the resolved incident now has a real, freshly-computed SHA-256 block in the ledger. Click **Verify Hash** to see the integrity check pass.
7. Open **Analytics** — the incident is already reflected in the charts and KPIs.

Other individually-triggerable buttons in the Demo Simulation Control bar (Trigger Fence Breach / ANPR Match / Face Match / Camera Offline) let a presenter fire specific scenarios on demand instead of waiting for the auto-simulation loop (Start Simulation) to roll one randomly.

Because state lives in memory (see below), the story only carries across a **client-side** sign-out/sign-in (the Topbar/Field header "sign out" button) — a hard browser refresh resets the simulated day back to its seeded baseline.

## What's simulated vs. real

Explicitly, so nothing here is overstated:

- **CCTV feeds** — There are no real camera streams or video files. Each camera tile is a `<canvas>` procedurally rendering a stylized night-surveillance scene (terrain/fence/checkpost silhouettes, scanlines, grain, an ambient wandering figure) unique per camera, so the wall reads as live surveillance rather than placeholder boxes.
- **AI detection, tracking, FRS, ANPR, threat classification** — Implemented as small deterministic/randomized services (`frontend/src/services/*.ts`) that generate plausible events, confidences, and bounding boxes from seed data (cameras, watchlist entries, plate pools). No model inference actually runs.
- **Evidence ledger ("blockchain")** — Genuinely real in one specific sense: block hashes are computed with the browser's WebCrypto SHA-256 (`crypto.subtle.digest`) over each block's canonical content and chained via `prevHash`, and "Verify Hash" recomputes and compares for real. What's simulated is the *distributed* part — this is an in-memory chain, not a Hyperledger Fabric network with consensus across peers.
- **Authentication/RBAC** — Client-side only; role stored in a persisted store, routes gated by role. No server-issued tokens.
- **All app state** (alerts, incidents, cameras, fences, watchlist, ledger) — In-memory Zustand stores, seeded with a plausible day's history on load. Nothing is written to a database; a hard page refresh resets it.

## Integrating real components later

The point of the service-interface layer under `frontend/src/services/` is that none of this requires a frontend rewrite later:

| Interface | Demo implementation | Production replacement |
|---|---|---|
| `DetectionService` | `MockDetectionService` | YOLOv8 inference on edge nodes, exposed via a FastAPI endpoint |
| `TrackingService` | `MockTrackingService` | ByteTrack multi-object tracking |
| `FaceRecognitionService` | `MockFaceRecognitionService` | RetinaFace/ArcFace embedding search against the watchlist index |
| `ThreatClassificationService` | `MockThreatClassificationService` | Rule/ML-based scoring service |
| `ANPRService` | `MockANPRService` | PaddleOCR plate detection/recognition pipeline |
| `EvidenceLedgerService` | `MockHyperledgerService` (real SHA-256 chain, in-memory) | Hyperledger Fabric chaincode with the same `commitEvidence` / `verifyEvidence` / `getAuditTrail` contract |

To go further, a FastAPI + PostgreSQL backend would sit behind these same interfaces (implementations that call `fetch()` instead of generating data locally) and stream live `DetectionEvent`s over WebSocket/SSE into the same `simulationEngine.emit()` entry point the UI already listens to — the Zustand stores, pages, and components would not need to change. Real camera ingestion (RTSP via an edge box) would replace the `CameraTile` canvas renderer with a `<video>`/WebRTC element while keeping the same bounding-box overlay contract (`DetectionOverlay`).

## Architecture

```
/frontend
  /src
    /components
      /ui            shadcn-style primitives (Button, Card, Badge, Dialog, Tabs, ConfidenceBar, ...)
      /layout        Sidebar, Topbar, CommandLayout, FieldLayout, RequireAuth guard
      /map           CommandMap — custom SVG command map (no external tile server)
      /surveillance  CameraTile (canvas scene renderer) + sceneRenderer.ts
      /alerts        AlertCard
      /incident       IncidentTimeline, QRTCard
      /demo          DemoControlPanel (floating presenter controls)
      /charts        recharts theme helpers
    /pages           one file per route (Login, CommandDashboard, LiveSurveillance,
                       AlertCenter, IncidentDetail, GisFence, Watchlist, CameraManagement,
                       Analytics, EvidenceAudit, SystemHealth, FieldOfficer)
    /store           Zustand stores: auth, camera, alert, incident, fence, watchlist,
                       ledger, simulation, toast — one concern each
    /services        DetectionService, TrackingService, FaceRecognitionService, ANPRService,
                       ThreatClassificationService, EvidenceLedgerService (interface + Mock*),
                       and simulationEngine.ts, which wires them together into one
                       DetectionEvent → Alert → Incident pipeline shared by the auto-loop,
                       the manual trigger buttons, and the scripted full-incident scenario
    /data            seed seed data: sectors/BOPs (fictional), cameras, watchlist,
                       fences, users, ledger — plus seedRuntime.ts which backfills a
                       plausible day's alert/incident history at startup
    /types           shared domain types (Alert, Incident, Camera, VirtualFence, ...)
    /utils           id/hash generators (real SHA-256), time formatting, small PRNG
```

Fictional border sectors, BOPs, camera IDs, and incident numbers are used throughout — none of the coordinates or unit names represent real locations or dispositions.

## Notes on scope

Per the brief, this build prioritizes a convincing, fully-clickable command-platform experience over infrastructure a judge won't see: there's no FastAPI/PostgreSQL backend, no real Hyperledger Fabric network, no real ML models, and no live RTSP ingestion in this pass — each is abstracted behind an interface above specifically so it's a drop-in addition later, not a rewrite.
