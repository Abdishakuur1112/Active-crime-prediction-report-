import React, { useState, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import 'leaflet.heat';
import { Box, Button, ButtonGroup } from '@mui/material';

import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

const RecenterAutomatically = ({ center }) => {
  const map = useMap();
  React.useEffect(() => {
    map.setView(center);
  }, [center, map]);
  return null;
}

const CrimeMap = ({ data }) => {
  const [showHotspot, setShowHotspot] = useState(false);
  const mapCenter = [2.0469, 45.3182]; // Mogadishu

  const heatmapData = useMemo(() => {
    return data.map(report => [report.latitude, report.longitude, 1]);
  }, [data]);

  return (
    <Box sx={{ height: '100%', position: 'relative' }}>
      <ButtonGroup 
        variant="contained" 
        sx={{ position: 'absolute', top: 10, right: 10, zIndex: 1000 }}
      >
        <Button onClick={() => setShowHotspot(false)} disabled={!showHotspot}>
          Clusters
        </Button>
        <Button onClick={() => setShowHotspot(true)} disabled={showHotspot}>
          Hotspots
        </Button>
      </ButtonGroup>

      <MapContainer 
        center={mapCenter} 
        zoom={13} 
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />

        {showHotspot ? (
          <HeatLayer points={heatmapData} />
        ) : (
          <MarkerClusterGroup>
            {data.map((report) => (
              <Marker key={report._id} position={[report.latitude, report.longitude]}>
                <Popup>
                  <strong>Category:</strong> {report.category || 'N/A'}
                  <br />
                  <strong>Description:</strong> {report.description}
                  <br />
                  <strong>Date:</strong> {new Date(report.date).toLocaleString()}
                </Popup>
              </Marker>
            ))}
          </MarkerClusterGroup>
        )}
        <RecenterAutomatically center={mapCenter} />
      </MapContainer>
    </Box>
  );
};

export default CrimeMap;

function HeatLayer({ points }) {
  const map = useMap();
  React.useEffect(() => {
    if (!map) return;
    const latLngs = points.map(p => [p[0], p[1], p[2] ?? 1]);
    const layer = L.heatLayer(latLngs, { radius: 30, blur: 25 });
    layer.addTo(map);
    return () => {
      layer.remove();
    };
  }, [map, points]);
  return null;
}