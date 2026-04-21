import Graphic from "@arcgis/core/Graphic";
import Circle from "@arcgis/core/geometry/Circle";
import Polyline from "@arcgis/core/geometry/Polyline";
import * as geometryEngine from "@arcgis/core/geometry/geometryEngine";
import SimpleMarkerSymbol from "@arcgis/core/symbols/SimpleMarkerSymbol";
import SimpleLineSymbol from "@arcgis/core/symbols/SimpleLineSymbol";
import SimpleFillSymbol from "@arcgis/core/symbols/SimpleFillSymbol";
import TextSymbol from "@arcgis/core/symbols/TextSymbol";
import type { Clue, LatLng } from "../hunt/model";
import { toMercator } from "./distance";

const ORANGE = "#f97316";
const ORANGE_SOFT = [249, 115, 22, 0.15] as [number, number, number, number];
const GREEN = "#22c55e";
const BLUE = "#2563eb";

export function makePendingMarker(loc: LatLng): Graphic {
  const pt = toMercator(loc);
  return new Graphic({
    geometry: pt,
    symbol: new SimpleMarkerSymbol({
      style: "circle",
      color: ORANGE,
      size: 16,
      outline: { color: "white", width: 2 },
    }),
    attributes: { kind: "pending" },
  });
}

export function makeRadiusRing(loc: LatLng, radiusMeters: number, clueId: string): Graphic {
  const center = toMercator(loc);
  const ring = new Circle({
    center,
    radius: radiusMeters,
    radiusUnit: "meters",
    geodesic: true,
  });
  return new Graphic({
    geometry: ring,
    symbol: new SimpleFillSymbol({
      color: ORANGE_SOFT,
      outline: new SimpleLineSymbol({ color: ORANGE, width: 1.5, style: "dash" }),
    }),
    attributes: { kind: "ring", clueId },
  });
}

export function makeCluePin(clue: Clue, index: number): Graphic {
  const pt = toMercator(clue.location);
  return new Graphic({
    geometry: pt,
    symbol: new SimpleMarkerSymbol({
      style: "circle",
      color: ORANGE,
      size: 22,
      outline: { color: "white", width: 2 },
    }),
    attributes: { kind: "cluePin", clueId: clue.id, index },
  });
}

export function makeCluePinLabel(clue: Clue, index: number): Graphic {
  const pt = toMercator(clue.location);
  return new Graphic({
    geometry: pt,
    symbol: new TextSymbol({
      text: String(index + 1),
      color: "white",
      font: { size: 11, weight: "bold", family: "sans-serif" },
      verticalAlignment: "middle",
      horizontalAlignment: "center",
      haloColor: "transparent",
      haloSize: 0,
    }),
    attributes: { kind: "cluePinLabel", clueId: clue.id },
  });
}

export function makeSolvedPin(clue: Clue): Graphic {
  const pt = toMercator(clue.location);
  return new Graphic({
    geometry: pt,
    symbol: new SimpleMarkerSymbol({
      style: "circle",
      color: GREEN,
      size: 20,
      outline: { color: "white", width: 2 },
    }),
    attributes: { kind: "solvedPin", clueId: clue.id },
  });
}

export function makeSolvedPinCheck(clue: Clue): Graphic {
  const pt = toMercator(clue.location);
  return new Graphic({
    geometry: pt,
    symbol: new TextSymbol({
      text: "✓",
      color: "white",
      font: { size: 14, weight: "bold", family: "sans-serif" },
      verticalAlignment: "middle",
      horizontalAlignment: "center",
    }),
    attributes: { kind: "solvedPinCheck", clueId: clue.id },
  });
}

export function makeVictoryPolyline(points: LatLng[]): Graphic {
  const path = new Polyline({
    paths: [points.map((p) => [p.lon, p.lat])],
    spatialReference: { wkid: 4326 },
  });
  const densified = geometryEngine.geodesicDensify(path, 10000, "meters") as Polyline;
  return new Graphic({
    geometry: densified,
    symbol: new SimpleLineSymbol({
      color: BLUE,
      width: 3,
      style: "solid",
      cap: "round",
      join: "round",
    }),
    attributes: { kind: "victoryPolyline" },
  });
}
