import Point from "@arcgis/core/geometry/Point";
import * as geometryEngine from "@arcgis/core/geometry/geometryEngine";
import * as webMercatorUtils from "@arcgis/core/geometry/support/webMercatorUtils";
import type MapView from "@arcgis/core/views/MapView";
import type { LatLng } from "../hunt/model";

export function toMercator(loc: LatLng): Point {
  const wgs = new Point({ longitude: loc.lon, latitude: loc.lat, spatialReference: { wkid: 4326 } });
  return webMercatorUtils.geographicToWebMercator(wgs) as Point;
}

export function distanceToClueMeters(view: MapView, loc: LatLng): number {
  const cluePt = toMercator(loc);
  const center = view.center;
  if (!center) return Infinity;
  return geometryEngine.distance(center, cluePt, "meters");
}

export function extentHalfMeters(view: MapView): number {
  const ext = view.extent;
  if (!ext) return 1;
  return Math.max(ext.width, ext.height) / 2;
}
