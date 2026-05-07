# Feature PRD: 3D View Style Picker
## Canopy — Garden Design Tool

**Feature:** 3D Visual Style Picker  
**Version:** 1.0  
**Status:** Proposed — v1.1 feature  
**Depends on:** Core 3D view (v1.0)

---

## 1. Feature Overview

The 3D Style Picker allows users to switch the visual rendering style of the 3D garden view between a set of curated presets. Rather than one fixed aesthetic, users can choose the style that best suits their purpose — from a clean architectural overview to a mood-lit evening scene.

This feature leverages Three.js's material and lighting system to swap styles at runtime with no scene rebuild required.

---

## 2. Problem Statement

The default "Basic Blocks + Textures" style works well for functional planning, but different users have different needs in different moments:

- A user sharing their design with a partner wants something **visually appealing**
- A user planning planting positions wants **maximum clarity and contrast**
- A user planning outdoor lighting wants to see the garden **at night**
- A user presenting to a contractor wants an **architectural/blueprint** feel

One style cannot serve all these needs. A style picker adds significant perceived value with relatively low implementation cost.

---

## 3. Goals

- Let users switch 3D rendering style with a single click
- Styles must switch instantly (no reload, no scene rebuild)
- Each style should feel meaningfully different, not just a color tweak
- Sun/shadow simulation must remain functional in all styles
- Default style remains Basic Blocks + Textures (existing behaviour unchanged)

---

## 4. The Style Presets

### Style 1 — Basic Blocks *(default)*
> Clean flat textures, simple colored materials, neutral lighting.

The existing default. Grass is green, wood is brown, pavers are grey. Directional sun light + soft ambient. Shadows enabled. This is the baseline — every other style is a departure from this.

- **Three.js implementation:** `MeshLambertMaterial` with flat color/texture maps
- **Lighting:** Directional sun light + ambient light
- **Post-processing:** None
- **Build difficulty:** Already built ✅

---

### Style 2 — Isometric Flat
> Low-poly, flat colors, cel-shaded. Like a friendly city-builder game.

No realistic lighting or shadows in this mode — instead a fixed top-down soft light that gives everything a consistent pastel look. Great for a clear overview of the layout. Feels approachable and modern.

- **Three.js implementation:** `MeshToonMaterial` with flat colors, fixed overhead light
- **Lighting:** Fixed ambient + subtle top directional (not sun-driven)
- **Post-processing:** Optional outline pass (`OutlinePass` from Three.js examples)
- **Shadow simulation:** Disabled in this style (sun sim not meaningful without shadows)
- **Build difficulty:** Easy 🟢

---

### Style 3 — Blueprint
> White lines on deep navy blue. Architectural plan aesthetic.

All geometry renders as wireframe-style outlines on a dark blue background. Feels like a professional architectural drawing. Great for sharing with builders or contractors. Element labels are more prominent in this style.

- **Three.js implementation:** `MeshBasicMaterial` with dark background, `EdgesGeometry` + `LineSegments` for outlines
- **Lighting:** No lighting (unlit materials)
- **Post-processing:** None required; optional `UnrealBloomPass` for a subtle glow on lines
- **Shadow simulation:** Disabled (no meaningful shadows in wireframe)
- **Build difficulty:** Medium 🟡 — requires edge geometry pass alongside main geometry

---

### Style 4 — Miniature / Scale Model
> Warm lighting, slightly soft focus, toy-like feel. Like an architect's physical model.

The scene renders like a small physical scale model on a table — warm tones, subtle depth of field blur on near/far elements, slightly exaggerated shadows. Very shareable and visually distinctive.

- **Three.js implementation:** `MeshLambertMaterial` with warm color temperature adjustments, `BokehPass` for depth of field
- **Lighting:** Warm directional sun (golden hour temperature) + strong ambient
- **Post-processing:** `BokehPass` (depth of field), optional `FilmPass` for slight grain
- **Shadow simulation:** Enabled and looks great in this style
- **Build difficulty:** Medium 🟡 — post-processing pipeline required

---

### Style 5 — Night / Mood Lighting
> Dark scene lit by artificial garden lights. Evening ambience.

The sun is replaced by a dark sky and simulated point lights placed at user-defined lamp/lighting post elements. Warm glows emanate from light sources. Ideal for planning outdoor lighting placement and seeing how it illuminates seating areas.

- **Three.js implementation:** `MeshStandardMaterial`, ambient light near-zero, `PointLight` instances at each lighting element, optional `SpotLight` for path lighting
- **Lighting:** Near-zero ambient + point lights at lamp positions
- **Post-processing:** `UnrealBloomPass` for light glow effect
- **Shadow simulation:** Shadow direction concept replaced by light radius from point sources
- **Special behaviour:** Sun position slider is hidden; instead a "Light intensity" slider appears
- **Build difficulty:** Medium-Hard 🟠 — requires reading lamp element positions and spawning point lights

---

### Style 6 — Watercolour / Illustrated
> Soft painterly look with pastel tones and blended edges.

The most visually distinctive style. Uses post-processing to give the scene a hand-illustrated, watercolour-like quality. Soft edges, slightly desaturated palette, painterly depth. Beautiful for sharing on social media or presenting to clients.

- **Three.js implementation:** `MeshToonMaterial` base + custom GLSL shader post-processing
- **Lighting:** Soft diffuse (similar to overcast day)
- **Post-processing:** Custom fragment shader for edge softening + colour palette shift
- **Shadow simulation:** Simplified — soft shadow blobs rather than sharp directional shadows
- **Build difficulty:** Hard 🔴 — requires custom shader writing

---

## 5. Style Comparison Table

| Style | Shadows | Sun Sim | Post-Processing | Difficulty |
|---|---|---|---|---|
| Basic Blocks | ✅ | ✅ | None | ✅ Built |
| Isometric Flat | ❌ | ❌ | Optional outline | 🟢 Easy |
| Blueprint | ❌ | ❌ | Optional bloom | 🟡 Medium |
| Miniature | ✅ | ✅ | Depth of field | 🟡 Medium |
| Night Mode | ⚡ Point lights | ❌ | Bloom glow | 🟠 Medium-Hard |
| Watercolour | ✅ Soft | ✅ | Custom shader | 🔴 Hard |

---

## 6. UI Design

### Style Picker Placement
A horizontal row of style thumbnail buttons sits at the **bottom of the 3D view**, above the date/time controls. Always visible in 3D mode, hidden in 2D mode.

```
┌─────────────────────────────────────────────────────────────────┐
│                        3D CANVAS                                │
│                                                                 │
│                                                                 │
│  [Compass]                              [Zoom] [Reset] [Labels] │
├─────────────────────────────────────────────────────────────────┤
│  STYLE:  [■ Basic] [◈ Flat] [⊞ Blueprint] [⬡ Miniature] [☾ Night] [❧ Watercolour] │
├─────────────────────────────────────────────────────────────────┤
│  📅 21 June 2026        🕐 ──────●──────────── 14:30           │
└─────────────────────────────────────────────────────────────────┘
```

### Thumbnail Buttons
Each style button shows:
- A small icon or colour swatch representing the style
- Style name below the icon
- Active style highlighted with a border/underline
- Hover tooltip with one-line description

### Style Switch Behaviour
- Switching styles is **instant** — no loading state needed for styles 1–4
- Night mode and Watercolour may show a brief "Applying..." indicator if post-processing takes >200ms
- When switching to a style where sun sim is disabled, the date/time controls grey out with a tooltip explaining why
- When switching back to a sun-sim style, controls re-enable and restore the previously selected date/time

---

## 7. State & Persistence

The selected style is saved as part of the project JSON:

```json
{
  "project": {
    "name": "My Garden",
    "viewStyle3d": "miniature"
  }
}
```

Valid values: `"basic"` | `"flat"` | `"blueprint"` | `"miniature"` | `"night"` | `"watercolour"`

Default: `"basic"`

---

## 8. Technical Implementation Notes

### Style Manager Architecture
Create a `StyleManager` class that encapsulates all style-switching logic:

```javascript
// Pseudocode
class StyleManager {
  constructor(scene, renderer, camera) { ... }
  
  applyStyle(styleName) {
    this.clearPostProcessing();
    this.resetLighting();
    switch(styleName) {
      case 'basic':       this.applyBasic(); break;
      case 'flat':        this.applyFlat(); break;
      case 'blueprint':   this.applyBlueprint(); break;
      case 'miniature':   this.applyMiniature(); break;
      case 'night':       this.applyNight(); break;
      case 'watercolour': this.applyWatercolour(); break;
    }
  }
}
```

### Material Swapping Strategy
Rather than rebuilding the scene, maintain two material sets per element:
- `defaultMaterial` — used by Basic, Miniature, Night, Watercolour
- `styleMaterial` — swapped in for Flat (toon) and Blueprint (basic/edge)

Traverse `scene.children` on style switch and swap materials.

### Post-Processing Pipeline
Use Three.js `EffectComposer` from the start, even for styles that don't use it (just pass through `RenderPass` only). This avoids needing to restructure the render loop when adding post-processing styles later.

```javascript
// Always use EffectComposer
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
// Style-specific passes added/removed here
```

### Recommended Build Order
Given difficulty, implement styles in this order:

1. **Isometric Flat** — quick win, just swap to `MeshToonMaterial`
2. **Blueprint** — edge geometry, satisfying visual payoff
3. **Miniature** — add `EffectComposer` + `BokehPass`
4. **Night Mode** — point lights from lamp elements
5. **Watercolour** — custom shader, save for last

---

## 9. Vibe Coding Session Guide

Because this feature touches the Three.js render pipeline, each style should be its own Claude Code session:

| Session | Task | Key prompt context to include |
|---|---|---|
| Session A | Style picker UI component + state | Include the Zustand store shape and the 3D view component structure |
| Session B | Isometric Flat + Blueprint styles | Include the current scene setup and element mesh creation code |
| Session C | Miniature style + EffectComposer setup | Include the render loop; ask Claude Code to refactor to EffectComposer first |
| Session D | Night mode + point lights | Include element data model so Claude Code knows where lamp positions live |
| Session E | Watercolour shader | Standalone session — provide the EffectComposer setup from Session C |

---

## 10. Out of Scope

- Custom user-defined styles or colour themes
- Per-element style overrides
- Style-specific element visibility toggles
- Exporting renders in a specific style (v2 idea)
- Animated style transitions (cross-fade between styles)

---

## 11. Acceptance Criteria

- [ ] Style picker UI is visible at the bottom of 3D view and hidden in 2D mode
- [ ] Clicking a style switches the scene immediately with no reload
- [ ] All 6 styles render correctly with no console errors
- [ ] Sun/shadow simulation remains functional in Basic and Miniature styles
- [ ] Date/time controls grey out correctly for styles where sun sim is disabled
- [ ] Selected style is saved to and restored from project JSON
- [ ] Style picker shows active style with a clear visual indicator
- [ ] Night mode spawns point lights at the position of all lamp/lighting post elements
- [ ] Watercolour style applies post-processing without breaking shadow casting
- [ ] Switching styles rapidly (clicking through all 6) does not cause memory leaks or render errors
