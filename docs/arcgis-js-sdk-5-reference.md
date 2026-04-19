# ArcGIS Maps SDK for JavaScript 5.0 — AI Agent Reference

Practical reference for AI agents writing code against **@arcgis/core** 5.x via
a bundler (Vite/webpack). Not a tutorial. Read it, then write code.

Sources:
- `https://developers.arcgis.com/javascript/latest/`
- `https://developers.arcgis.com/javascript/latest/install-and-configure/`
- `https://developers.arcgis.com/javascript/latest/tutorials/display-a-map/`
- `https://developers.arcgis.com/javascript/latest/tutorials/add-a-feature-layer/`
- `https://developers.arcgis.com/javascript/latest/tutorials/display-your-location/`
- `https://developers.arcgis.com/javascript/latest/references/`
- Esri Vite template: `https://github.com/Esri/jsapi-resources/tree/main/templates/js-maps-sdk-vite`

Current version: **5.0** (February 2026).

---

## Two ways to use the SDK

1. **Core API via ES modules** — `@arcgis/core`. Full programmatic control.
   This is what most "vibe-coded" apps want.
2. **Map components** — `@arcgis/map-components`. Web components
   (`<arcgis-map>`, `<arcgis-locate>`, etc.) that wrap the core API.
   Great for dashboard-style apps. Plays nicely with Calcite components.

The two are mix-and-match. Components expose the core API under `.map`,
`.view`, `.graphics`, etc. This reference focuses on the Core API.

---

## Install

```bash
npm install @arcgis/core
```

Optional (for the component-based approach):

```bash
npm install @arcgis/map-components @esri/calcite-components
```

Esri also ships a scaffolding CLI:

```bash
npx @arcgis/create -n my-app -t js-maps-sdk-vite
```

Templates include: `js-maps-sdk-vite`, `js-maps-sdk-react`, `js-maps-sdk-angular`,
`js-maps-sdk-vue`, `js-maps-sdk-webpack`, plus AI-components templates.

---

## The two things AI agents forget and then everything renders blank

### 1. Import the CSS

```ts
import "@arcgis/core/assets/esri/themes/light/main.css";
// or dark:
// import "@arcgis/core/assets/esri/themes/dark/main.css";
```

Without this, the map container is a blank div. The SDK does NOT inject
styles automatically.

### 2. Give the container a height

```css
html, body, #root, #app, #viewDiv {
  margin: 0;
  padding: 0;
  height: 100%;
}
```

ArcGIS views size to their container. If the container is 0px tall,
nothing shows. Use `height: 100%` or a fixed `height: 100vh`.

### 3. (Sometimes) set `esriConfig.assetsPath`

`@arcgis/core` ships its assets under `node_modules/@arcgis/core/assets/`.
With modern Vite (5+) serving from node_modules, the default CDN assetsPath
is usually fine. But if you hit missing-icon issues or want offline builds,
copy the assets and point at them:

```ts
import esriConfig from "@arcgis/core/config.js";
esriConfig.assetsPath = "./assets"; // wherever you served @arcgis/core/assets
```

In Vite, use `vite-plugin-static-copy` to ship the assets with your build:

```ts
// vite.config.ts
import { defineConfig } from "vite";
import { viteStaticCopy } from "vite-plugin-static-copy";

export default defineConfig({
  plugins: [
    viteStaticCopy({
      targets: [
        { src: "node_modules/@arcgis/core/assets/*", dest: "assets" }
      ]
    })
  ]
});
```

Rule of thumb: skip `assetsPath` config for local dev, add it when deploying
to production or embedding inside a subpath.

---

## Import paths — cheat sheet

All `@arcgis/core/*` imports are default exports and end with the class name
(the `.js` suffix is optional in TS but required in some ESM-strict setups).

```ts
// Core map + view
import Map from "@arcgis/core/Map";
import MapView from "@arcgis/core/views/MapView";
import SceneView from "@arcgis/core/views/SceneView";
import WebMap from "@arcgis/core/WebMap";

// Layers
import FeatureLayer from "@arcgis/core/layers/FeatureLayer";
import GraphicsLayer from "@arcgis/core/layers/GraphicsLayer";
import VectorTileLayer from "@arcgis/core/layers/VectorTileLayer";
import GeoJSONLayer from "@arcgis/core/layers/GeoJSONLayer";

// Geometry
import Point from "@arcgis/core/geometry/Point";
import Polyline from "@arcgis/core/geometry/Polyline";
import Polygon from "@arcgis/core/geometry/Polygon";
import Extent from "@arcgis/core/geometry/Extent";

// Graphics + symbols
import Graphic from "@arcgis/core/Graphic";
import SimpleMarkerSymbol from "@arcgis/core/symbols/SimpleMarkerSymbol";
import SimpleLineSymbol from "@arcgis/core/symbols/SimpleLineSymbol";
import SimpleFillSymbol from "@arcgis/core/symbols/SimpleFillSymbol";
import PictureMarkerSymbol from "@arcgis/core/symbols/PictureMarkerSymbol";

// Widgets
import Search from "@arcgis/core/widgets/Search";
import Locate from "@arcgis/core/widgets/Locate";
import Track from "@arcgis/core/widgets/Track";
import BasemapGallery from "@arcgis/core/widgets/BasemapGallery";
import Legend from "@arcgis/core/widgets/Legend";
import Expand from "@arcgis/core/widgets/Expand";

// Config + portal
import esriConfig from "@arcgis/core/config";
import Portal from "@arcgis/core/portal/Portal";
import PortalItem from "@arcgis/core/portal/PortalItem";
```

### COMMON IMPORT MISTAKES

- `import Map from "esri/Map"` — legacy AMD path, doesn't work in ES modules.
- `import { Map } from "@arcgis/core/Map"` — wrong, it's a default export.
- `import Search from "@arcgis/core/widgets/Search/Search"` — wrong nesting.

---

## Hello map

```ts
// src/main.ts
import "@arcgis/core/assets/esri/themes/light/main.css";
import Map from "@arcgis/core/Map";
import MapView from "@arcgis/core/views/MapView";

const map = new Map({
  basemap: "arcgis/topographic" // see basemap list below
});

const view = new MapView({
  container: "viewDiv", // id of an HTMLElement
  map,
  center: [-118.805, 34.020], // [lon, lat]
  zoom: 13
});

view.when(() => {
  console.log("view ready");
});
```

```html
<!-- index.html -->
<div id="viewDiv"></div>
```

### Basemap strings

Common values for `basemap`:

- `arcgis/topographic`, `arcgis/streets`, `arcgis/navigation`
- `arcgis/imagery`, `arcgis/imagery-standard`, `arcgis/imagery-labels`
- `arcgis/dark-gray`, `arcgis/light-gray`
- `arcgis/nova`, `arcgis/oceans`, `arcgis/terrain`
- Legacy names still work: `streets-vector`, `topo-vector`, `satellite`,
  `hybrid`, `dark-gray-vector`, `gray-vector`, `streets-navigation-vector`.

For custom basemaps pass a `Basemap` instance or a portal item id.

---

## Add a FeatureLayer

```ts
import FeatureLayer from "@arcgis/core/layers/FeatureLayer";

const trailheads = new FeatureLayer({
  url: "https://services3.arcgis.com/GVgbJbqm8hXASVYi/arcgis/rest/services/Trailheads/FeatureServer/0"
});
map.add(trailheads);

// Or from a portal item:
const layer = new FeatureLayer({
  portalItem: { id: "dd4b2f25487d4a37a45093ba6acd026d" }
});
```

Layer order: `map.add(layer, index)`. Lower index = drawn first (underneath).
Polygons usually go in at 0, lines next, points on top.

### Query features

```ts
const results = await trailheads.queryFeatures({
  where: "ELEV_FT > 1000",
  outFields: ["*"],
  returnGeometry: true
});
results.features.forEach(f => console.log(f.attributes));
```

---

## Click handlers and hit tests

```ts
view.on("click", async (event) => {
  // event.mapPoint is a Point geometry in the view's spatial reference
  console.log("lon/lat:", event.mapPoint.longitude, event.mapPoint.latitude);

  // Hit test against visible layers
  const hit = await view.hitTest(event);
  const graphicHits = hit.results.filter(r => r.type === "graphic");
  if (graphicHits.length) {
    const g = (graphicHits[0] as __esri.GraphicHit).graphic;
    console.log("clicked feature:", g.attributes);
  }
});
```

Other useful view events: `pointer-move`, `pointer-down`, `drag`, `key-down`,
`mouse-wheel`. The view itself emits `extent` changes via a watched property,
not an event:

```ts
import { reactiveUtils } from "@arcgis/core/core/reactiveUtils";
reactiveUtils.watch(
  () => view.extent,
  (extent) => console.log("extent changed", extent)
);
```

---

## Drop a pin (Graphic + GraphicsLayer)

```ts
import Graphic from "@arcgis/core/Graphic";
import GraphicsLayer from "@arcgis/core/layers/GraphicsLayer";
import Point from "@arcgis/core/geometry/Point";
import SimpleMarkerSymbol from "@arcgis/core/symbols/SimpleMarkerSymbol";

const pins = new GraphicsLayer();
map.add(pins);

view.on("click", (event) => {
  const graphic = new Graphic({
    geometry: event.mapPoint,
    symbol: new SimpleMarkerSymbol({
      style: "circle",
      color: "red",
      size: 10,
      outline: { color: "white", width: 1.5 }
    }),
    attributes: { createdAt: Date.now() },
    popupTemplate: {
      title: "Pin",
      content: "Dropped at {createdAt}"
    }
  });
  pins.add(graphic);
});
```

`view.graphics` also exists as a convenience layer if you don't need a
separate GraphicsLayer — but a dedicated layer is easier to clear/toggle.

---

## Geolocation

### Locate widget (one-shot)

```ts
import Locate from "@arcgis/core/widgets/Locate";

const locate = new Locate({ view });
view.ui.add(locate, "top-left");
```

### Track widget (continuous)

```ts
import Track from "@arcgis/core/widgets/Track";
view.ui.add(new Track({ view }), "top-left");
```

### Browser API directly

```ts
navigator.geolocation.getCurrentPosition(
  (pos) => view.goTo({ center: [pos.coords.longitude, pos.coords.latitude], zoom: 14 }),
  (err) => console.error("geolocation denied or failed", err)
);
```

Requires HTTPS (or `localhost`). In production behind a proxy, ensure the
request reaches the browser over HTTPS or the permission prompt never fires.

---

## Widgets (Search, BasemapGallery, Legend, Expand)

```ts
import Search from "@arcgis/core/widgets/Search";
import BasemapGallery from "@arcgis/core/widgets/BasemapGallery";
import Legend from "@arcgis/core/widgets/Legend";
import Expand from "@arcgis/core/widgets/Expand";

view.ui.add(new Search({ view }), "top-right");
view.ui.add(
  new Expand({ view, content: new BasemapGallery({ view }) }),
  "top-right"
);
view.ui.add(new Legend({ view }), "bottom-right");
```

`view.ui.add(widget, position)` — positions: `top-left`, `top-right`,
`bottom-left`, `bottom-right`, `manual`.

---

## API keys

Most hosted services and basemaps need an API key tied to an ArcGIS account:

```ts
import esriConfig from "@arcgis/core/config";
esriConfig.apiKey = import.meta.env.VITE_ARCGIS_API_KEY;
```

Keep the key in `.env` as `VITE_ARCGIS_API_KEY=...`. Never commit it.

For OAuth / secure web maps use `IdentityManager` or `OAuthInfo`:

```ts
import esriId from "@arcgis/core/identity/IdentityManager";
import OAuthInfo from "@arcgis/core/identity/OAuthInfo";

esriId.registerOAuthInfos([new OAuthInfo({
  appId: "YOUR_APP_ID",
  popup: false
})]);
```

---

## 5.0-specific notes

### Map + chart + AI + Calcite components

5.0 ships four companion packages:

- `@arcgis/map-components` — web components (`<arcgis-map>`, `<arcgis-search>`, etc.)
- `@arcgis/charts-components` — charting
- `@arcgis/ai-components` — **beta** agentic UI (see below)
- `@esri/calcite-components` — Esri's design system primitives

All can be mixed with the core API.

### AI components (BETA, limited)

5.0 introduced `<arcgis-assistant>` and related agentic components. Key
constraints for AI agents evaluating them:

- **Beta.** Non-deterministic; expect inaccuracies.
- Built on LangGraph (v1.1) + LangChainJS (v1.1) + Zod — these are bundled
  when you install `@arcgis/ai-components`.
- Out-of-the-box agents **only** work on data already in a web map — no
  external data discovery.
- Require an **AGOL org account** with admin enablement AND pre-generated
  embeddings on the map's feature layers. Won't work against arbitrary
  public feature services.
- Output is **text-only** (no chart or map visual generation).
- Custom agents (define your own tools) are supported via LangGraph —
  template: `npx @arcgis/create -t ai-components-custom-agent-tools-react`.
- Orchestrator gotcha: agents must be registered **before** the orchestrator's
  `loaded()` lifecycle snapshot. Set `.agent` synchronously at module
  top-level, not in an async init.

For most workshop projects: skip AI components unless the project
explicitly calls for them.

### Legacy behaviors gone in 5.0

- SCSS-based widget theming is removed (deprecated in 4.29, gone by 4.31).
  Use Calcite CSS variables instead.
- Dojo/AMD loader usage (`require(["esri/Map"], ...)`) is fully phased out
  on the module side; CDN use now prefers `<script type="module">` +
  `$arcgis.import()`.

---

## Framework-specific gotchas

### React

- Create the view inside `useEffect` with a `ref` to the container div.
  Not inside render.
- Return a cleanup: `view.destroy()` on unmount.
- StrictMode double-invokes effects in dev — guard with a ref flag or
  destroy+recreate cleanly.

```tsx
import { useEffect, useRef } from "react";
import "@arcgis/core/assets/esri/themes/light/main.css";
import Map from "@arcgis/core/Map";
import MapView from "@arcgis/core/views/MapView";

export function MapComponent() {
  const divRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!divRef.current) return;
    const view = new MapView({
      container: divRef.current,
      map: new Map({ basemap: "arcgis/topographic" }),
      center: [-118.805, 34.020],
      zoom: 13
    });
    return () => view.destroy();
  }, []);
  return <div ref={divRef} style={{ height: "100vh" }} />;
}
```

### Vite

- The default `vite.config.ts` works out of the box for the basic map.
- Watch for CJS interop warnings from `@arcgis/core` subpaths — harmless.
- If you use TypeScript strict mode and the SDK types complain, ensure
  `"moduleResolution": "bundler"` or `"node"` in `tsconfig.json`.

---

## Pitfall checklist

Fast mental checklist when "the map isn't showing":

1. Did you import `main.css`?
2. Does the container div have a non-zero height?
3. Is the container ID or ref correct when passed to `MapView({ container })`?
4. Are you on HTTPS or localhost (required for geolocation, some basemaps)?
5. Is the API key set if the basemap needs one?
6. Check the browser console for `404` on `/assets/` — if so, set
   `esriConfig.assetsPath` or add the Vite static-copy plugin.
7. If TypeScript complains about types, install `@types/node` and ensure
   `moduleResolution` is `bundler` or `node`.

---

## What NOT to do

- Don't hand-port old Dojo/AMD samples (`require(["esri/Map"], ...)`).
  Rewrite them as ES modules.
- Don't load both the CDN `<script src="https://js.arcgis.com/5.0/">`
  AND `@arcgis/core` in the same app. Pick one.
- Don't put a MapView's container in a component that unmounts without a
  `view.destroy()` — leaks a WebGL context every time.
- Don't use `@arcgis/core` widgets inside a `<arcgis-map>` web component
  via `view.ui.add` before the view is ready. Listen for
  `arcgisViewReadyChange` first.
