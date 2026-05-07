# Product Requirements Document
## Canopy — Browser-Based 2D/3D Garden Planning Tool with Sun Shadow Simulation

**Version:** 1.0  
**Date:** May 2026  
**Author:** Vibe Coding (AI-assisted development via Claude Code)  
**Target Users:** Homeowners & DIY Gardeners (Netherlands & broader NW Europe focus)

---

## 1. Product Overview

Canopy is a browser-based garden planning tool that lets homeowners design their outdoor space on a 2D floorplan canvas and then view it in real-time 3D — complete with accurate sun shadow simulation based on real-world GPS coordinates, compass orientation, date, and time of day.

The core insight: knowing where shadows fall at different times of year is critical for deciding where to plant sun-loving vs. shade plants, where to position a seating area, and where structures like pergolas or fences will cast unwanted shade.

---

## 2. Goals & Success Metrics

### Primary Goals
- Enable homeowners to visually plan their garden layout without needing professional software
- Provide accurate sun/shadow simulation based on real location and time
- Make 3D visualization approachable and interactive, not intimidating

### Success Metrics (v1)
- User can create a complete garden plan in under 15 minutes
- Sun shadow simulation matches real-world conditions within acceptable margin (±15 min solar time)
- Design can be saved/loaded via JSON without data loss
- 3D view renders all placed elements with correct heights and casts shadows

---

## 3. Target Users

**Primary Persona: Dutch DIY Homeowner**
- Has a garden (typically 50–200 m² in NL)
- Wants to plan before buying plants, pavers, or furniture
- Comfortable with web tools but not CAD software
- Cares about sun exposure due to NL's variable weather
- May want to plan for a new build or renovate an existing garden

**Out of scope for v1:** Professional landscape designers, commercial projects, mobile users

---

## 4. Core Features

### 4.1 Project Setup

When starting a new project, users configure:

| Setting | Options |
|---|---|
| Garden name | Free text |
| Units | Metric (m/cm) or Imperial (ft/in) — switchable at any time |
| Location | Pick on interactive map (lat/long stored) |
| North orientation | Compass rose overlay — user rotates to set which direction is north on their canvas |

**Location picker:** Uses an embedded map (e.g. Leaflet + OpenStreetMap) where the user clicks their property. Lat/long is stored and used for solar calculations. Address search supported.

**North orientation:** After setting the garden boundary, user drags a compass rose to indicate which edge of their canvas faces north. This is critical for accurate shadow direction.

---

### 4.2 2D Floorplan Canvas

#### Canvas Basics
- Infinite canvas with zoom and pan (mouse wheel + drag)
- Optional grid overlay (toggleable, non-snapping — free placement)
- Canvas ruler along top and left edges showing real-world dimensions
- Minimap in corner for orientation on large gardens

#### Garden Boundary
Two methods to define the garden boundary:

1. **Dimension input:** User enters width × height (rectangle), tool draws boundary
2. **Freehand draw:** User clicks to place polygon vertices on canvas, double-click to close

The boundary acts as a visual reference only (does not hard-clip elements). Elements can be placed inside or outside the boundary.

#### Element Placement
- Drag elements from the sidebar panel onto the canvas
- Free placement (no snap-to-grid)
- Click to select; drag to reposition
- Resize by dragging corner/edge handles
- Rotate via rotation handle above selected element
- Multi-select via shift+click or drag selection box
- Delete via Delete/Backspace key or right-click menu
- Undo/redo (Ctrl+Z / Ctrl+Y), minimum 20 steps

#### Element Properties Panel
When an element is selected, a panel appears (right sidebar or modal) showing:
- Name / label (editable)
- Width × Height (real-world dimensions, editable)
- **3D Height** (how tall this element is — preset default, user can override)
- Color / texture override (optional in v1)
- Rotation (degrees)

---

### 4.3 Element Library

All elements have a **preset 3D height** that can be overridden. Below is the full element library for v1, with NL-relevant additions.

#### Ground Cover / Surfaces (flat, height = 0 or thin slab)
| Element | Default 3D Height | Notes |
|---|---|---|
| Grass (lawn) | 0.05 m | Fills area with green texture |
| Pavers / tiles | 0.05 m | Stone grey texture |
| Gravel / pebbles | 0.03 m | Gravel texture |
| Decking (wood) | 0.15 m | Brown wood texture |
| Soil / bare earth | 0.02 m | Dark brown |
| Mulch | 0.05 m | Dark textured |
| Concrete | 0.05 m | Light grey |
| Water feature / pond | 0.00 m | Blue fill |

#### Structures & Boundaries
| Element | Default 3D Height | Notes |
|---|---|---|
| Fence panel | 1.8 m | Vertical flat panel |
| Brick wall | 1.2 m | Stone texture |
| Hedge | 1.5 m | Green cube-ish |
| Raised bed | 0.45 m | Timber frame |
| House footprint | 6.0 m | Solid block, grey |
| Shed / outbuilding | 2.5 m | Smaller block |
| Pergola | 2.4 m | Frame with open top |
| Greenhouse | 2.8 m | Glass texture/transparent |
| Gazebo | 2.8 m | Roofed open structure |
| Carport | 2.5 m | Flat roof structure |
| Compost bin | 1.0 m | Small dark box |
| Rainwater barrel | 1.2 m | Cylinder shape |
| Bike storage / shed | 2.0 m | Box |
| Cold frame / cloche | 0.5 m | Low glass cover |
| Sandbox | 0.3 m | For play areas |
| Trampoline | 0.8 m | Circle/oval |
| Play structure | 2.5 m | Abstract block |
| Step / stair | 0.2 m | Flat slab |
| Retaining wall | 0.6 m | Low stone wall |

#### Trees & Plants
| Element | Default 3D Height | Notes |
|---|---|---|
| Large tree (e.g. oak) | 10 m | Round canopy |
| Medium tree (e.g. apple) | 5 m | Round canopy |
| Small tree / ornamental | 3 m | Narrow canopy |
| Conifer / columnar tree | 6 m | Tall narrow cone |
| Tall hedge / pleached | 3.5 m | Flat-top green wall |
| Bamboo screen | 4 m | Vertical cluster |
| Rose arch / climbing plant | 2.2 m | Arch frame |
| Shrub / bush | 1.0 m | Round low green |
| Flower bed | 0.3 m | Low, colourful fill |
| Vegetable patch | 0.1 m | Dark soil |

#### Outdoor Furniture & Objects
| Element | Default 3D Height | Notes |
|---|---|---|
| Garden table | 0.75 m | Rectangle |
| Chair | 0.9 m | Small square |
| Sun lounger | 0.4 m | Long narrow |
| Parasol / umbrella | 2.5 m | Circle canopy on pole |
| BBQ / grill | 1.1 m | Small box on legs |
| Fire pit | 0.5 m | Circle |
| Planter / pot (large) | 0.6 m | Square/circle |
| Planter / pot (small) | 0.3 m | Small |
| Outdoor sofa | 0.9 m | Long rectangle |
| Hot tub / jacuzzi | 1.0 m | Square/circle |
| Lighting post | 2.5 m | Thin vertical |
| Clothesline post | 2.0 m | Thin vertical |
| Bike rack | 1.0 m | Narrow |

#### Custom Shape
- Rectangle (blank, user sets dimensions and label)
- Circle / oval
- Free polygon (click to define vertices)

---

### 4.4 3D View

#### Switching Modes
A toggle button switches between **2D Floorplan** and **3D View**. State is preserved — the 3D view reads exactly what is on the 2D canvas.

#### 3D Rendering
- Built with **Three.js**
- Camera: Orbit controls (mouse drag to rotate, scroll to zoom, right-drag to pan)
- Each element is extruded to its defined 3D height
- Basic texture materials:
  - Grass → green
  - Wood/decking → brown
  - Pavers/concrete → grey
  - Hedge/trees → dark green
  - House → grey/white
  - Fence → brown/grey
  - Water → blue semi-transparent
- Ground plane rendered in grass/soil color based on dominant ground cover

#### Sun & Shadow Simulation
- Uses **SunCalc.js** library for solar position calculation
- Inputs: lat/long (from setup), date, time of day
- Sun rendered as a directional light source at calculated azimuth and altitude
- All 3D elements cast and receive shadows (Three.js shadow maps)
- Shadow intensity adjustable (soft/realistic)

**Controls in 3D view:**
- **Date picker** — calendar input to select any date of the year
- **Time slider** — scrubs from sunrise to sunset (hours:minutes)
- Current sun position displayed as azimuth and altitude in degrees
- Optional: "Play" button animates sun across the day in 10-second real-time sweep

#### 3D View UI
- Toolbar: orbit reset, zoom to fit, toggle shadows on/off, toggle element labels
- Info overlay: current date/time, sun azimuth/altitude
- Compass rose in corner showing orientation

---

### 4.5 Save & Load

- **Export:** Saves entire design state as a `.canopy.json` file to the user's local disk
- **Import:** Load a `.canopy.json` file via file picker, restoring full design state
- JSON structure includes:
  - Project metadata (name, units, location, north orientation)
  - All elements (type, position, size, rotation, 3D height override, label, color)
  - Canvas viewport state (zoom, pan position)

No cloud storage, no accounts, no autosave in v1.

---

## 5. Technical Architecture

### Stack Recommendation (AI-Assisted / Vibe Coding, Web-Only)

| Layer | Technology | Rationale |
|---|---|---|
| Framework | React (Vite) | Component-based UI; Claude Code generates React extremely well |
| 2D Canvas | Konva.js + react-konva | React-friendly canvas with drag/resize/rotate; well-documented for AI codegen |
| 3D Rendering | Three.js | Industry standard; vast training data means Claude Code handles it confidently |
| Sun Calculation | SunCalc.js | Drop-in library, no configuration needed — easy for AI to wire up |
| Map (location picker) | Leaflet + OpenStreetMap | Free, no API key, simple integration |
| Styling | Tailwind CSS | Utility-first; Claude Code produces clean Tailwind without custom CSS fights |
| State Management | Zustand | Minimal boilerplate; easier for AI to reason about than Redux |
| File I/O | Browser File API | JSON export/import, no backend needed |

### Vibe Coding Notes
Since this will be built via AI-assisted coding (Claude Code), the PRD is written to be **directly prompt-able**. Each section is self-contained and can be handed to Claude Code as a focused task. Recommended approach:

1. **Scaffold first:** Ask Claude Code to set up the Vite + React + Tailwind + Zustand project skeleton
2. **Build in vertical slices:** One feature at a time (canvas → elements → 3D → sun sim → save/load)
3. **Keep components small:** Easier for Claude Code to reason about and regenerate when needed
4. **Use the data model in section 5** as a source of truth — paste it into every Claude Code session that touches state
5. **Paste acceptance criteria** from section 12 to verify each slice before moving on

### No Backend Required (v1)
Everything runs client-side. No server, no database, no authentication.

### Key Data Model

```json
{
  "project": {
    "name": "My Dutch Garden",
    "units": "metric",
    "location": { "lat": 52.3702, "lng": 4.8952 },
    "northAngle": 45
  },
  "boundary": {
    "type": "polygon",
    "points": [[0,0],[12,0],[12,8],[0,8]]
  },
  "elements": [
    {
      "id": "el_001",
      "type": "grass",
      "label": "Back lawn",
      "x": 1.0,
      "y": 1.0,
      "width": 8.0,
      "depth": 5.0,
      "rotation": 0,
      "height3d": 0.05,
      "colorOverride": null
    }
  ],
  "viewport": { "zoom": 1.2, "panX": 0, "panY": 0 }
}
```

---

## 6. UI Layout

```
┌─────────────────────────────────────────────────────────────────┐
│  HEADER: Canopy logo | Project name | Import | Export | [2D/3D toggle] │
├──────────┬──────────────────────────────────────────┬───────────┤
│          │                                          │           │
│ ELEMENT  │           2D CANVAS / 3D VIEW            │ PROPERTIES│
│ LIBRARY  │                                          │  PANEL    │
│ SIDEBAR  │   (main workspace)                       │           │
│          │                                          │ (shows on │
│ Search   │                                          │ selection)│
│ ──────── │                                          │           │
│ Surfaces │                                          │           │
│ Structures│                                         │           │
│ Trees    │                                          │           │
│ Furniture│                                          │           │
│ Custom   │                                          │           │
│          │                                          │           │
└──────────┴──────────────────────────────────────────┴───────────┘
│ STATUS BAR: cursor coords | canvas zoom | units toggle | grid toggle │
```

**3D View overlays (when in 3D mode):**
- Date picker + time slider at bottom center
- Compass rose top-right
- Sun info (azimuth, altitude) top-left
- Orbit reset / zoom-to-fit buttons top-right

---

## 7. User Flows

### Flow 1: Create New Garden
1. Open app → "New Garden" screen
2. Enter name, select units
3. Pick location on map → confirm
4. Set north orientation via compass drag
5. Define garden boundary (enter dimensions OR draw polygon)
6. Land on empty 2D canvas → start placing elements

### Flow 2: Place & Adjust an Element
1. Browse/search element library in left sidebar
2. Drag element onto canvas
3. Resize using handles; rotate using rotation handle
4. Click element → properties panel opens on right
5. Edit label, adjust 3D height if needed
6. Click elsewhere to deselect

### Flow 3: View in 3D with Sun Shadows
1. Click "3D View" toggle in header
2. 3D scene renders automatically from 2D layout
3. Select a date (e.g. June 21 — midsummer in NL)
4. Scrub time slider to see how shadows move throughout the day
5. Identify shadow hotspots for planting decisions
6. Switch back to 2D to adjust layout as needed

### Flow 4: Save & Resume
1. Click "Export" → downloads `my-garden.canopy.json`
2. Next session: click "Import" → file picker → design restores exactly

---

## 8. Element Height Reference (Netherlands Context)

For Dutch gardens specifically, these presets are tuned to common NL garden products and conditions:

- **Standard fence panel height:** 1.8 m (most common in NL)
- **Typical Dutch row house depth:** 6–10 m garden behind terrace
- **Common hedge species (Thuja, Laurel):** 1.5–3 m
- **NL latitude (~52°N):** Low winter sun angle (~15° altitude at noon) means even 1 m hedges cast long shadows in December — this is exactly what the simulation helps users visualise

---

## 9. Out of Scope (v1)

- Mobile / tablet support
- User accounts / cloud save
- Sharing or link generation
- Realistic 3D models (only block/box shapes with textures)
- Terrain elevation / slope modelling
- Plant database / plant care info
- Cost estimation
- Contractor/supplier integration
- Drag-and-drop from image import
- Multiplayer / collaboration
- PDF report export

---

## 10. Future Roadmap (v2+)

- **Plant database:** Link placed plant elements to species info (sun needs, water, spacing)
- **Shadow report:** Export PDF showing shadow map at summer/winter solstice and equinox
- **Photo background:** Import aerial photo of garden as canvas background for tracing
- **Mobile view:** Read-only 3D view on phone for walking the garden
- **Terrain / levels:** Define slope or step changes in garden level
- **Seasonal overlay:** Heatmap showing cumulative daily sun hours across the year
- **Realistic 3D models:** GLB/GLTF assets for trees, furniture, etc.

---

## 11. Open Questions / Decisions for Claude Code Sessions

1. **2D canvas library choice:** Use `react-konva` (not plain Konva or Fabric.js) — it integrates cleanly with React state and Claude Code handles it well. Confirm polygon drawing support before committing.
2. **Shadow map quality vs. performance:** Three.js shadow maps can be expensive. Instruct Claude Code to start with `PCFSoftShadowMap` at 1024px resolution with an option to reduce if performance is poor.
3. **North orientation UX:** Show a permanent North arrow on the 2D canvas — tell Claude Code to render it as an SVG overlay that rotates with the project's `northAngle` setting.
4. **Snap-to-grid:** Even though placement is free by default, have Claude Code add an optional snap toggle from the start — easier to build in than retrofit later.
5. **Vibe coding session boundaries:** Each Claude Code session should be scoped to one slice. Recommended session order: (1) project setup + canvas shell, (2) element library + placement, (3) properties panel + resize/rotate, (4) 3D view static, (5) sun/shadow sim, (6) save/load JSON.

---

## 12. Acceptance Criteria (Definition of Done for v1)

- [ ] User can create a garden with map-based location and north orientation
- [ ] User can define garden boundary by entering dimensions or drawing a polygon
- [ ] All elements in the library can be placed, resized, rotated, and deleted on the 2D canvas
- [ ] Element properties panel shows and allows editing of label, dimensions, and 3D height
- [ ] 3D view correctly renders all placed elements extruded to their defined heights
- [ ] Sun/shadow simulation is accurate for selected location, date, and time
- [ ] Time slider animates shadows in real time as it is dragged
- [ ] Design can be exported to JSON and re-imported with full fidelity
- [ ] Units can be switched between metric and imperial at any time
- [ ] Undo/redo works across at least 20 steps
- [ ] App runs entirely client-side with no backend dependency
