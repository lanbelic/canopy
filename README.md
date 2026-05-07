# Canopy

Canopy is a browser-based garden design tool for homeowners and DIY gardeners. It lets users set up a garden project, place elements on a 2D floorplan, switch to a 3D view, and simulate sun position and shadows based on real-world location, date, time, and north orientation.

The product direction is captured in [garden-design-tool-PRD.md](./garden-design-tool-PRD.md). The v1 focus is a client-only planning experience for typical residential gardens, especially Dutch and northwestern European gardens where sun exposure and shadow planning are important.

## Current Capabilities

- Guided project setup for garden name, units, map location, north orientation, and rectangular boundary dimensions.
- Interactive 2D editor built with Konva, including grid/ruler display, zoom, pan, selection, resize, rotation, labels, snapping, delete, duplicate, undo, and redo.
- Element library covering surfaces, structures, plants/trees, furniture, and custom primitives with default real-world dimensions, colors, and 3D heights.
- Properties panel for selected elements, including label, position, width, depth, 3D height, rotation, and color override.
- 3D viewer built with Three.js and OrbitControls, rendering placed elements as simple geometry with height-based extrusion.
- Sun and shadow controls using SunCalc for location-aware date/time simulation, sunrise/sunset slider bounds, play-through animation, and shadow toggling.
- Local import/export using `.canopy.json` files through the browser File API, with legacy `.gardencraft.json` imports still accepted.

Some PRD items are still planned or partial, such as freehand/polygon boundary drawing, address search, minimap, richer textures/models, full unit switching behavior, and broader v1 acceptance coverage.

## Tech Stack

- **Framework:** React 19 with Vite
- **Language:** TypeScript
- **Styling:** Tailwind CSS via `@tailwindcss/vite`, plus small global CSS rules
- **2D Canvas:** Konva and `react-konva`
- **3D Rendering:** Three.js with `OrbitControls`
- **Sun Position:** SunCalc
- **Map:** Leaflet and `react-leaflet` with OpenStreetMap tiles
- **State Management:** Zustand
- **Persistence:** Browser File API JSON import/export
- **Tooling:** ESLint, TypeScript project references, Vite build/preview

## Getting Started

Install dependencies:

```bash
npm install
```

Start the local development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

Run linting:

```bash
npm run lint
```

## Project Structure

```text
.
├── garden-design-tool-PRD.md       # Product requirements and v1 scope
├── package.json                    # Scripts and npm dependencies
├── public/                         # Static public assets
├── src/
│   ├── App.tsx                     # Top-level setup/editor/viewer routing
│   ├── components/
│   │   ├── editor2d/               # Konva canvas, element shapes, selection tools
│   │   ├── layout/                 # Header, element library, properties panel, status bar
│   │   ├── setup/                  # Project setup flow, map picker, north orientation
│   │   └── viewer3d/               # Three.js viewer, scene builder, sun controls/lights
│   ├── constants/
│   │   └── elements.ts             # Element catalog, defaults, categories, colors
│   ├── hooks/                      # Canvas sizing and sun-position helpers
│   ├── store/
│   │   └── useGardenStore.ts       # Zustand app state and actions
│   ├── types/
│   │   └── garden.ts               # Core project, element, boundary, and state types
│   └── utils/                      # Coordinate units, element defaults, file I/O, sun math
├── tsconfig*.json                  # TypeScript configuration
└── vite.config.ts                  # Vite, React, and Tailwind configuration
```

## Data Model

The app keeps the garden state in a Zustand store. The core state includes:

- `project`: name, units, location, north angle, and boundary
- `elements`: placed garden elements with type, label, position, size, rotation, height, color, and optional polygon points
- `selectedIds`: current 2D editor selection
- `sunConfig`: active date and time for simulation
- `viewMode`: `2d` or `3d`
- editor/viewer flags such as zoom, pan, grid, labels, shadows, and snapping

Exports serialize this state to a `.canopy.json` file so designs can be restored later through import. The importer also accepts older `.gardencraft.json` files.

## Development Notes

- The application is entirely client-side. There is no backend, account system, database, or cloud storage in v1.
- Coordinates are stored internally in meters. Imperial values are converted for display/input where supported.
- The 2D canvas uses meters mapped to pixels through `pixelsPerMeter`.
- The 3D scene uses the same element data and treats `height3d` as the vertical extrusion height.
- North orientation is applied to sun-light calculations so shadows align with the configured canvas direction.
