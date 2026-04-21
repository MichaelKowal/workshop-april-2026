# Scavenger Hunt — Architecture

A map-exploration puzzle built on the ArcGIS Maps SDK. Authors drop clues on a topographic map (text riddle + reveal radius + required zoom). Players see the active clue, pan and zoom to find the spot, and get screen-edge vignette feedback — **blue when far (cold), red when close (hot)**. Center the map within the reveal radius while zoomed past the threshold: confetti fires, next clue slides in. Sequential. All solves draw a geodesic polyline on a victory screen with timing stats.

No physical geolocation. No server. Single-session, single-player, hand-the-laptop style.

---

## Stack

- **ArcGIS Maps SDK for JavaScript 5.0** — web components (`<arcgis-map>`)
- **Calcite Design System** — shell, panels, sliders, cards
- **Vite** + **TypeScript**
- **canvas-confetti** — solve celebration
- Vanilla TS, no React. Faster interop with web components, less ceremony, smaller surface for a 75-minute build. The component boundaries below translate directly to React if you'd rather — none of the architecture depends on vanilla.

Basemap: `topo-vector` (ArcGIS Esri Topographic, vector). Cleaner labels than the raster topo, stays sharp at all zooms.

---

## Data Model

```ts
type LatLng = { lat: number; lon: number };

type Clue = {
  id: string;
  text: string;
  location: LatLng;
  radiusMeters: number;      // 10–500
  minZoom: number;           // 12–20
  solved: boolean;
  solvedAt?: number;         // epoch ms, used for victory stats
};

type Hunt = {
  id: string;
  name: string;
  clues: Clue[];
  startedAt?: number;
  completedAt?: number;
  currentIndex: number;      // index of the active clue during play
};

type Mode = 'build' | 'play';

type AppState = {
  mode: Mode;
  hunt: Hunt;
  editingClueId: string | null;
  pendingLocation: LatLng | null;   // click-to-add staging before save
};
```

**Persistence:** `localStorage` keyed `scavenger.hunt.v1`. Starter hunt loads if storage is empty. "Reset" button in the build panel wipes and reloads the starter.

---

## File Structure

```
src/
├── main.ts                   # bootstrap, mount Shell, wire subscriptions
├── store.ts                  # AppState + observable store
├── hunt/
│   ├── starter.ts            # hardcoded Victoria hunt
│   ├── persist.ts            # localStorage read/write
│   └── model.ts              # types + constructors + clue id gen
├── map/
│   ├── MapView.ts            # arcgis-map element, view ready promise
│   ├── graphics.ts           # pins, polyline, radius ring
│   └── distance.ts           # center→clue distance, zoom-gate helper
├── build/
│   ├── BuildPanel.ts         # right calcite-shell-panel
│   ├── ClueEditor.ts         # inline form (text + sliders + preview ring)
│   └── ClueList.ts           # numbered card list
├── play/
│   ├── PlayPanel.ts          # top banner with clue text + progress dots
│   ├── Vignette.ts           # full-screen overlay, hue/intensity CSS vars
│   ├── solve.ts              # solve detection, confetti, advance
│   └── victory.ts            # geodesic polyline + stats modal
└── styles.css
```

---

## State Management

One observable store. No Redux, no Zustand:

```ts
class Store<T> {
  private state: T;
  private subs = new Set<(s: T) => void>();
  constructor(initial: T) { this.state = initial; }
  get = () => this.state;
  set = (u: (s: T) => T) => {
    this.state = u(this.state);
    this.subs.forEach(fn => fn(this.state));
  };
  subscribe = (fn: (s: T) => void) => {
    this.subs.add(fn);
    fn(this.state);
    return () => this.subs.delete(fn);
  };
}
```

Components subscribe in their setup function and update DOM on emit. Side effects (confetti, map graphics, localStorage writes) live as effect-style subscribers in `main.ts` so visuals can't drift from state.

---

## Key Algorithms

### Warmer/colder vignette

Hook into `view.watch("stationary")` — fires once the user stops panning/zooming. Continuous is possible but janky on pan; stationary feels snappy and resolves the vignette *after* the motion, which is actually more satisfying.

```ts
function updateVignette(view: MapView, clue: Clue) {
  if (clue.solved || !view.extent) return;

  const half = Math.max(view.extent.width, view.extent.height) / 2;
  const cluePt = toMercator(clue.location);
  const distance = geometryEngine.distance(view.center, cluePt, 'meters');

  // normalized: 1 = off-screen / at edge, 0 = dead center
  const normalized = Math.min(1, distance / half);
  const closeness = 1 - normalized;  // 0 cold → 1 hot

  // Zoom gate: inside radius but not zoomed in far enough. Cap the heat
  // so the vignette can't go full red — signals "close, but zoom in."
  const zoomShort = distance < clue.radiusMeters && view.zoom < clue.minZoom;
  const effective = zoomShort ? Math.min(closeness, 0.55) : closeness;

  // Hue range 210 (cool blue) → 0 (red). Pure blue at 240 reads purple.
  const hue = 210 * (1 - effective);
  // Intensity ramps up with heat so red feels loud and blue feels ambient.
  const intensity = 0.3 + 0.5 * effective;

  const root = document.documentElement.style;
  root.setProperty('--vignette-hue', String(hue));
  root.setProperty('--vignette-intensity', String(intensity));
}
```

**Key design choice: normalize by extent, not a fixed scale.** A 1km miss should feel hot when zoomed out and cold when zoomed in. This makes the feedback "work" at every zoom level without configuration.

### Vignette CSS

```css
.vignette {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 10;
  background: radial-gradient(
    ellipse at center,
    transparent 35%,
    hsl(var(--vignette-hue, 210), 70%, 50%) 100%
  );
  opacity: var(--vignette-intensity, 0);
  mix-blend-mode: multiply;
  transition: opacity 200ms ease-out, background 400ms ease-out;
}
```

`mix-blend-mode: multiply` keeps the topographic basemap readable through the color wash. Topo is green/brown/blue and will fight a saturated red — if it feels muddy on screen, drop the blend mode and lower the gradient stop from `50%` lightness to `45%`, or desaturate to 60%. Tune once it's running, not before.

### Solve detection

Same `stationary` handler:

```ts
function checkSolve(view: MapView, clue: Clue): boolean {
  if (clue.solved) return false;
  const cluePt = toMercator(clue.location);
  const distance = geometryEngine.distance(view.center, cluePt, 'meters');
  return distance <= clue.radiusMeters && view.zoom >= clue.minZoom;
}
```

On true:
1. `confetti({ particleCount: 150, spread: 90, origin: { y: 0.6 } })`
2. Mark clue solved, stamp `solvedAt`
3. Drop a checkmark pin at the clue's actual location (persists for the session)
4. Advance `currentIndex`; if past end, fire victory
5. Slide in next clue banner (300ms pause after confetti for breathing room)

Planar distance via `geometryEngine.distance` in Web Mercator is fine at city scale. For a future global hunt, swap to `geometryEngine.geodesicLength` on a 2-point polyline.

---

## Build Mode

Calcite Shell with a right-side `calcite-shell-panel` (~380px):

- Hunt name input (updates `hunt.name` on blur)
- Clue list — numbered cards, edit and delete on hover
- Empty-state prompt: *"Click the map to add a clue"*

**Click behavior** (map-level, not the panel):

1. `view.on("click", ...)` sets `store.pendingLocation` to the clicked coords
2. A pulsing orange temp graphic renders at that point
3. Inline editor panel opens above the clue list:
   - `calcite-text-area` for clue text
   - `calcite-slider` for radius (10–500m, step 10)
   - `calcite-slider` for minZoom (12–20, step 1)
   - Live radius ring graphic updates as the slider moves
   - Save / Cancel
4. Save: append clue to `hunt.clues`, temp graphic becomes numbered pin with dim persistent ring, editor closes, panel returns to list view.

Clicking an existing pin reopens the editor with its current values.

---

## Play Mode

Full-screen map, no side panel. Top banner is a fixed Calcite Card:

```
Clue 2 of 5 · "Where metal sea birds touch glass water"
● ● ○ ○ ○
```

**Unsolved clue pins are not rendered.** The player only sees their solved-checkmark pins, which build a visible trail. The vignette is the sole spatial feedback for the active clue.

Play start:
- Reset view to the bounding extent of all clues with ~30% padding (player gets a reasonable starting area, not the whole globe)
- `hunt.startedAt = Date.now()`
- Vignette overlay mounts, subscribes to store

---

## Hardcoded Starter Hunt — Victoria

```ts
export const STARTER_HUNT: Hunt = {
  id: 'starter-victoria',
  name: 'Victoria Warmup',
  currentIndex: 0,
  clues: [
    {
      id: 'c1',
      text: 'Where metal sea birds touch glass water.',
      location: { lat: 48.4233, lon: -123.3882 },   // Inner Harbour seaplane base
      radiusMeters: 80,
      minZoom: 17,
      solved: false,
    },
    {
      id: 'c2',
      text: 'Homes that float like jellybeans, beside the sellers of fish.',
      location: { lat: 48.4215, lon: -123.3836 },   // Fisherman's Wharf
      radiusMeters: 60,
      minZoom: 18,
      solved: false,
    },
    {
      id: 'c3',
      text: "Painted giants keep silent watch by the queen's parliament.",
      location: { lat: 48.4199, lon: -123.3672 },   // Thunderbird Park totems
      radiusMeters: 40,
      minZoom: 18,
      solved: false,
    },
  ],
};
```

Three clues in the Inner Harbour means the overview extent zooms to a friendly neighborhood scale — good on-stage aesthetic. Tweak riddle wording to taste; opaque enough to require thought, specific enough to be solvable.

---

## Victory State

Triggered when the final clue is solved:

1. **Confetti** — bigger burst (400 particles, 3s duration)
2. **Geodesic polyline** through all clues in solve order:
   ```ts
   const path = new Polyline({
     paths: [hunt.clues.map(c => [c.location.lon, c.location.lat])],
     spatialReference: { wkid: 4326 },
   });
   const curved = geometryEngine.geodesicDensify(path, 10000, 'meters');
   ```
   Densify gives the slight great-circle curvature even at city scale — subtle but nicer than a straight polyline, and it's the right geometry for if you ever expand to a global hunt.
3. **Zoom** to polyline extent with padding
4. **Stats modal** (Calcite Card over the map):
   - Hunt name + "Complete!"
   - Total time — `completedAt - startedAt`, formatted `mm:ss`
   - Per-clue breakdown — time between consecutive `solvedAt` stamps
   - "Play again" → resets all `solved=false`, `currentIndex=0`, clears solved pins and polyline, re-zooms to overview

Polyline stays on the map after the modal dismisses. Part of the trophy.

---

## Styling

- Calcite default theme, light mode (topo reads better in light)
- CSS vars in `styles.css`:
  ```css
  :root {
    --vignette-hue: 210;
    --vignette-intensity: 0;
    --pin-solved: #22c55e;
    --pin-pending: #f97316;
    --ring-stroke: rgba(249, 115, 22, 0.6);
  }
  ```

---

## 75-Minute Build Order

| Block       | Task                                                                                  |
|-------------|---------------------------------------------------------------------------------------|
| 0–10 min    | Scaffold: Vite + TS + `<arcgis-map>` + Calcite shell. Topo-vector basemap full-screen. Mode toggle at top. |
| 10–25 min   | Build mode: click-to-place, temp graphic, inline editor with sliders, live radius ring preview, save → pin + persistent ring, localStorage, starter hunt on empty storage. |
| 25–40 min   | Play mode core: mode switch, clue banner + progress dots, solve detection on `stationary`, confetti, advance, checkmark pin on solve. |
| 40–55 min   | Vignette: overlay, hue/intensity vars, distance math, zoom-gate cap. Tune against topo on screen. |
| 55–70 min   | Victory: geodesic polyline, stats modal, play-again reset.                            |
| 70–75 min   | Demo polish. Fix the single worst-looking thing. Play through starter end-to-end.     |

---

## Cut List (in order, if behind)

1. Clue edit/delete — keep add-only; reload to reset
2. Per-clue zoom — hardcode minZoom 17 globally, drop the slider
3. Victory polyline — toast with total time only
4. localStorage — just hold the starter in memory
5. Per-clue time breakdown — total only

---

## Demo Narrative (~90s)

1. Open app — Play mode loaded with starter hunt. *"Clue 1 of 3: Where metal sea birds touch glass water."*
2. Pan around wildly, vignette flashes deep blue. Audience chuckle.
3. Drag toward Victoria, vignette turns purple, then orange as you near the harbour.
4. Zoom in on the seaplane base — bright red — **confetti**. Next clue slides in.
5. Solve clues 2 and 3 quickly. Victory polyline draws across the harbour. *"47 seconds."*
6. Flip to Build mode. *"And here's how you made this."* Click map, type clue, set radius, save. Pin appears with its ring.
7. Flip back to Play. Play your new clue. One more confetti.
8. *"Built in 75 minutes. Works anywhere you have a map."*

---

## Notes & Open Flags

- **Topo + red vignette will visually compete.** Budget 2 minutes at minute ~55 to tune hue range / blend mode / saturation. Don't tune blind — do it once it's rendering.
- **Zoom-gate UX is the most likely point of confusion.** The lukewarm-cyan cap is the mitigation. If demo audiences still look confused, add a one-line subtitle to the banner: *"zoom closer"* when `distance < radius && zoom < minZoom`.
- **Touch vs. mouse zoom threshold.** `view.zoom` is fractional. The `>= clue.minZoom` check works either way, but on trackpads you can end up at zoom 16.97 and feel robbed. Consider `view.zoom >= clue.minZoom - 0.05` as a forgiveness band.
- **Accessibility.** The vignette is pure color — add a small text distance readout in the top banner as a fallback. *"1.2 km away"* is also just fun to see tick down.
