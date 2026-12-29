import { useEffect, useRef } from 'react';
import * as mapboxgl from 'mapbox-gl/esm';
import 'mapbox-gl/dist/mapbox-gl.css';
import MapboxGeocoder from '@mapbox/mapbox-gl-geocoder';
import '@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css';

const HCM = [106.7009, 10.7769];

function MapView({ onLocationChange }) {
  const containerRef = useRef(null);
  const token = import.meta.env.VITE_MAPBOX_TOKEN;

  useEffect(() => {
    if (!token) return;
    const map = new mapboxgl.Map({ accessToken: token, container: containerRef.current, style: 'mapbox://styles/mapbox/streets-v12', center: HCM, zoom: 11 });
    map.addControl(new mapboxgl.NavigationControl());
    const marker = new mapboxgl.Marker({ color: '#e63946' }).setLngLat(HCM).addTo(map);
    const geocoder = new MapboxGeocoder({ accessToken: token, mapboxgl, marker: false, placeholder: 'Tìm địa điểm...' });
    map.addControl(geocoder, 'top-left');

    function moveMarker(lng, lat) {
      marker.setLngLat([lng, lat]);
      onLocationChange({ lng, lat });
    }
    geocoder.on('result', (e) => moveMarker(...e.result.center));
    map.on('click', (e) => moveMarker(e.lngLat.lng, e.lngLat.lat));

    return () => map.remove();
  }, [token, onLocationChange]);

  if (!token) return <p role="alert">Chưa cấu hình VITE_MAPBOX_TOKEN.</p>;
  return <div ref={containerRef} className="map-container" aria-label="Bản đồ chọn vị trí" />;
}

export default MapView;