import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { divIcon } from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { price } from "./catalog";
function Bounds({ points }) {
  const map = useMap();
  const key = JSON.stringify(points);
  useEffect(() => {
    map.fitBounds(JSON.parse(key), { maxZoom: 13, padding: [36, 36] });
  }, [key, map]);
  return null;
}
export default function WorldMap({ homes }) {
  const shown = homes.filter(
    (h) => Number.isFinite(h.lat) && Number.isFinite(h.lng),
  );
  if (!shown.length)
    return (
      <p>
        No map pins for these homes. Open a listing for neighborhood directions.
      </p>
    );
  return (
    <div className="map">
      <MapContainer center={[25, 0]} zoom={2} scrollWheelZoom={false}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Bounds points={shown.map((h) => [h.lat, h.lng])} />
        {shown.map((h) => (
          <Marker
            key={h.id}
            title={h.title}
            position={[h.lat, h.lng]}
            icon={divIcon({
              className: "pin",
              html: price(h),
              iconSize: [94, 26],
            })}
          >
            <Popup>
              <Link to={"/properties/" + h.id}>
                {h.title} · {h.city}
              </Link>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      <small>
        Approximate areas · {shown.length} of {homes.length} homes mapped
      </small>
    </div>
  );
}
