import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import ArcMap from "@arcgis/core/Map";
import MapView from "@arcgis/core/views/MapView";
import Basemap from "@arcgis/core/Basemap";
import OpenStreetMapLayer from "@arcgis/core/layers/OpenStreetMapLayer";
import GraphicsLayer from "@arcgis/core/layers/GraphicsLayer";

type MapContextValue = {
  view: MapView;
  graphicsLayer: GraphicsLayer;
  ringLayer: GraphicsLayer;
  solvedLayer: GraphicsLayer;
  victoryLayer: GraphicsLayer;
};

const MapContext = createContext<MapContextValue | null>(null);

export function useMap(): MapContextValue | null {
  return useContext(MapContext);
}

export function useMapRequired(): MapContextValue {
  const ctx = useContext(MapContext);
  if (!ctx) throw new Error("Map context not ready");
  return ctx;
}

export function MapCanvas({ children }: { children?: ReactNode }) {
  const divRef = useRef<HTMLDivElement>(null);
  const [ctx, setCtx] = useState<MapContextValue | null>(null);

  useEffect(() => {
    if (!divRef.current) return;

    const osmBasemap = new Basemap({
      baseLayers: [new OpenStreetMapLayer()],
      title: "OpenStreetMap",
      id: "osm-basemap",
    });

    const ringLayer = new GraphicsLayer({ id: "rings", listMode: "hide" });
    const graphicsLayer = new GraphicsLayer({ id: "pins", listMode: "hide" });
    const solvedLayer = new GraphicsLayer({ id: "solved", listMode: "hide" });
    const victoryLayer = new GraphicsLayer({ id: "victory", listMode: "hide" });

    const map = new ArcMap({
      basemap: osmBasemap,
      layers: [ringLayer, victoryLayer, graphicsLayer, solvedLayer],
    });

    const view = new MapView({
      container: divRef.current,
      map,
      center: [-123.3656, 48.4284],
      zoom: 14,
      constraints: { snapToZoom: false },
    });

    let disposed = false;
    view.when(() => {
      if (disposed) return;
      setCtx({ view, graphicsLayer, ringLayer, solvedLayer, victoryLayer });
    });

    return () => {
      disposed = true;
      view.destroy();
    };
  }, []);

  return (
    <div className="map-container" ref={divRef}>
      {ctx ? <MapContext.Provider value={ctx}>{children}</MapContext.Provider> : null}
    </div>
  );
}
