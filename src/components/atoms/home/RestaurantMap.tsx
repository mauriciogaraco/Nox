/* eslint-disable @typescript-eslint/ban-ts-comment */
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.fullscreen/Control.FullScreen.css";
import "leaflet.fullscreen";
import L from "leaflet";
import FullscreenControl from "./FullScreenControl";

// 👇 Importa las imágenes del marker desde leaflet
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

// Arreglar tipos internos
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const RestaurantMap: React.FC = () => {
  const position: [number, number] = [37.2869301, -121.9425607];

  return (
    <div className="relative z-0 w-full h-[400px] border border-grape-800 rounded-lg overflow-hidden shadow-lg">
      {/* @ts-ignore */}
      <MapContainer center={position} zoom={15} className="w-full h-full">
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <Marker position={position}>
          <Popup>
            📍 <b>Nox Cookie Bar</b>
            <br /> Downtown Campbell, California.
          </Popup>
        </Marker>
        <FullscreenControl />
      </MapContainer>
    </div>
  );
};

export default RestaurantMap;
