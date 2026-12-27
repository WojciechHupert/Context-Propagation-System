# CPS Website
[![Deploy static content to Pages](https://github.com/WojciechHupert/Context-Propagation-System/actions/workflows/deploy.yml/badge.svg)](https://github.com/WojciechHupert/Context-Propagation-System/actions/workflows/deploy.yml)

[**Live website**](https://contextpropagationsystem.com/)

This repository contains the public website for the **Context Propagation System (CPS)**, an independently developed simulation and narrative engine for autonomous characters in authored worlds.

## CPS Engine and Studio

CPS keeps shared world state distinct from each character's identity, experience and knowledge. Characters choose among available actions; model-generated language does not establish world facts. The actor-local ledger tracks source-bound communication, corrections, exposure and acknowledgment. CPS Studio is the separate simulation workspace, with a read-only Cause-and-Effect Ledger, Case Registry, event inspection and replay.

Lelit Distrikt is the first narrative game built with CPS. Its existing Unreal Engine integration supports resident movement, speech and player interaction. In a recorded standalone engine test, the story director introduced new evidence grounded in prior events, residents inspected the evidence, and sourced investigative intentions were recorded. The investigation was not completed. Reliable follow-through and longer narrative continuity remain in development.

The site presents current capabilities and development evidence; it is not the simulation runtime itself. See the [product overview](https://contextpropagationsystem.com/onepager.html) and [technical paper](https://contextpropagationsystem.com/whitepaper.html).

## Tech Stack

- **Framework:** [React 19](https://react.dev/)
- **Build Tool:** [Vite](https://vitejs.dev/)
- **Visualization:** [react-force-graph-3d](https://github.com/vasturiano/react-force-graph)
- **3D Engine:** [Three.js](https://threejs.org/)
- **Data Flow:** [XYFlow (@xyflow/react)](https://xyflow.com/)
- **Styling:** Vanilla CSS (Brutalist/Clinical Aesthetic)

## Getting Started

### Prerequisites

- Node.js (Latest LTS recommended)
- npm

### Installation

```bash
npm install
```

### Development

Run the development server:

```bash
npm run dev
```

### Build

Build for production:

```bash
npm run build
```

## Project Structure

- `src/`: Main application logic.
  - `ForceGraph.jsx`: The core 3D social network visualization.
  - `system.jsx`: React Flow implementation for the system architecture.
  - `style.css`: Global design system and typography.
  - `system.css`: Layout and component styles for the system page.
- `public/`: Static assets (Logos, Illustrations, Social Previews).
- `references/`: Historical project and website reference documents; the live product pages describe current public capabilities.

---

*Created by: Wojciech Hupert // Shapeseeds*
*This project is part of the Lelit Distrikt ecosystem.*
<!-- Triggering deployment redeployment -->

