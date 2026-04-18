import { useEffect, useRef } from 'react';
import { initMap } from './map';

export default function App() {
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mapRef.current) return;
    const { view } = initMap(mapRef.current);
    return () => {
      view.destroy();
    };
  }, []);

  return (
    <div className="app">
      <div ref={mapRef} className="map-container" data-testid="map-container" />
    </div>
  );
}
