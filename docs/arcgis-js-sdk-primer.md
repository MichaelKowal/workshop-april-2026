# ArcGIS JS SDK 4.x — Workshop Primer

This is the condensed reference. For the real deal, see:
https://developers.arcgis.com/javascript/latest/

Everything below assumes SDK 4.31 or later, ES modules, bundled via Vite.

## Installation

Already installed in this repo:

```bash
npm install @arcgis/core
```

The CSS is loaded from Esri's CDN in `index.html`:

```html
<link rel="stylesheet" href="https://js.arcgis.com/4.31/esri/themes/light/main.css" />
```

If you'd rather self-host the CSS, copy `node_modules/@arcgis/core/assets/esri/themes/light/main.css` into the bundle.

## Map and MapView

A `Map` holds layers. A `MapView` renders the map in a DOM container.

```ts
import Map from '@arcgis/core/Map';
import MapView from '@arcgis/core/views/MapView';

const map = new Map({ basemap: 'streets-vector' });

const view = new MapView({
  container: divElement,
  map,
  center: [-98.58, 39.83], // [longitude, latitude]
  zoom: 4,
});
```

**Common basemaps:** `streets-vector`, `satellite`, `hybrid`, `topo-vector`, `gray-vector`, `dark-gray-vector`, `osm`.

Always call `view.destroy()` when unmounting a React component — otherwise
you'll leak WebGL contexts and the page will eventually crash.

## Geometry

Point (a single coordinate):

```ts
import Point from '@arcgis/core/geometry/Point';

const pt = new Point({ longitude: -122.4, latitude: 37.8 });
```

Polygon / Polyline / Extent follow the same pattern. Use WGS84 (lat/lon) for
input; the view handles projection to web mercator.

## Graphics and GraphicsLayer

Graphics are ephemeral features you draw on the map without a backing
service. Perfect for user-placed points, temporary highlights, etc.

```ts
import Graphic from '@arcgis/core/Graphic';
import GraphicsLayer from '@arcgis/core/layers/GraphicsLayer';

const graphicsLayer = new GraphicsLayer();
map.add(graphicsLayer);

const graphic = new Graphic({
  geometry: new Point({ longitude: -122.4, latitude: 37.8 }),
  symbol: {
    type: 'simple-marker',
    color: [226, 119, 40],
    outline: { color: [255, 255, 255], width: 1 },
  },
  attributes: { name: 'My point', note: 'Hello' },
  popupTemplate: {
    title: '{name}',
    content: '{note}',
  },
});

graphicsLayer.add(graphic);
```

## FeatureLayer (hosted services)

For data backed by a service (ArcGIS Online, ArcGIS Server, your own):

```ts
import FeatureLayer from '@arcgis/core/layers/FeatureLayer';

const layer = new FeatureLayer({
  url: 'https://services.arcgis.com/.../FeatureServer/0',
  outFields: ['*'],
  popupTemplate: {
    title: '{NAME}',
    content: '{DESCRIPTION}',
  },
});

map.add(layer);
```

Querying features:

```ts
const result = await layer.queryFeatures({
  where: "STATE = 'CO'",
  outFields: ['*'],
  returnGeometry: true,
});
console.log(result.features); // Graphic[]
```

## View events

Click to get map coordinates:

```ts
view.on('click', (event) => {
  console.log(event.mapPoint.longitude, event.mapPoint.latitude);
});
```

Hit test (what did the user click on?):

```ts
view.on('click', async (event) => {
  const response = await view.hitTest(event);
  const graphic = response.results[0]?.graphic;
  if (graphic) {
    console.log('Clicked graphic:', graphic.attributes);
  }
});
```

## Popups

If a layer or graphic has a `popupTemplate`, clicking it opens a popup
automatically. To open one programmatically:

```ts
view.openPopup({
  title: 'Hello',
  content: 'This is a popup',
  location: new Point({ longitude: -122.4, latitude: 37.8 }),
});
```

## Common gotchas

- `view.when()` returns a promise that resolves when the view is ready.
  Always await it before calling methods that depend on the layers being
  loaded.
- Coordinates are `[longitude, latitude]` in arrays, but `{ longitude, latitude }`
  in Point objects. Easy to mix up.
- `@arcgis/core` is big. Import only what you need (see how this primer
  imports specific paths, not the whole namespace).
- If you see a blank map, 90% of the time it's a missing CSS link.
