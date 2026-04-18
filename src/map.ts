import Map from '@arcgis/core/Map';
import MapView from '@arcgis/core/views/MapView';

export interface MapHandles {
  map: Map;
  view: MapView;
}

/**
 * Initialize an ArcGIS Map + MapView in the given container.
 *
 * Defaults to a streets-vector basemap centered roughly on the continental US.
 * Feel free to change the basemap, center, or zoom — this is just a starting
 * point for the workshop exercise.
 */
export function initMap(container: HTMLDivElement): MapHandles {
  const map = new Map({
    basemap: 'streets-vector',
  });

  const view = new MapView({
    container,
    map,
    center: [-98.5795, 39.8283], // geographic center of the contiguous US
    zoom: 4,
  });

  return { map, view };
}
