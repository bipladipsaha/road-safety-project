import { Truck, MapPin, Phone, AlertTriangle, Battery, Navigation } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import { useEmergency } from '../context/EmergencyContext';
import { GlassCard } from '../components/GlassCard';
import { MOCK_TOWING } from '../data/mockData';

const towIcon = L.divIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color: #6B7280; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px #6B7280;"></div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

const accidentIcon = L.divIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color: #EF4444; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white;"></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10]
});

export default function VehicleRescue() {
  const { state } = useEmergency();
  const ec = state.emergencyCase;

  if (!ec.active && ec.caseStatus !== 'RESOLVED') {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-4">
          <Truck className="w-16 h-16 text-slate-600 mx-auto" />
          <h2 className="text-2xl font-bold text-slate-400">Post-Emergency Vehicle Rescue</h2>
          <p className="text-slate-500">Towing dashboard activates after medical emergency is handled.</p>
        </div>
      </div>
    );
  }

  const assignedTow = MOCK_TOWING[0]; // Hardcode assignment for demo

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 rounded-full bg-slate-700 flex items-center justify-center border border-slate-500">
          <Truck size={24} className="text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Vehicle Rescue & Towing</h1>
          <p className="text-slate-400">Post-accident vehicle recovery coordination.</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        
        {/* MAP */}
        <GlassCard className="p-0 overflow-hidden h-[500px] border-2 border-white/10">
          <MapContainer 
            bounds={[[assignedTow.lat, assignedTow.lng], [ec.latitude, ec.longitude]]} 
            zoom={14} 
            className="w-full h-full z-0"
            zoomControl={false}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <Marker position={[ec.latitude, ec.longitude]} icon={accidentIcon}>
              <Popup>Damaged Vehicle</Popup>
            </Marker>
            <Marker position={[assignedTow.lat, assignedTow.lng]} icon={towIcon}>
              <Popup>Recovery Truck</Popup>
            </Marker>
            <Polyline 
              positions={[[assignedTow.lat, assignedTow.lng], [ec.latitude, ec.longitude]]} 
              pathOptions={{ color: '#6B7280', dashArray: '5, 10', weight: 3 }} 
            />
          </MapContainer>
        </GlassCard>

        {/* DETAILS */}
        <div className="space-y-6">
          
          <GlassCard className="border-t-4 border-t-slate-500">
            <h2 className="text-xl font-bold mb-6">Assigned Recovery Unit</h2>
            
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-slate-800 rounded-xl">
                  <Truck className="text-slate-300" size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-lg">{assignedTow.name}</h3>
                  <p className="text-slate-400 text-sm">Flatbed Tow Truck</p>
                </div>
              </div>
              <div className="text-right">
                <div className="font-black text-2xl text-slate-200">{assignedTow.eta} min</div>
                <div className="text-xs text-slate-400">ETA to spot</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-6">
              <a href={`tel:${assignedTow.contact}`} className="flex items-center justify-center gap-2 py-3 bg-white/10 hover:bg-white/20 rounded-xl transition-colors font-semibold">
                <Phone size={18} /> Call Driver
              </a>
              <button className="flex items-center justify-center gap-2 py-3 bg-white/10 hover:bg-white/20 rounded-xl transition-colors font-semibold">
                <Navigation size={18} /> Track Live
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg text-sm">
                <span className="text-slate-400">Current Distance</span>
                <span className="font-semibold">{assignedTow.distance} km</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg text-sm">
                <span className="text-slate-400">Police Clearance</span>
                <span className="font-bold text-safe flex items-center gap-1">Granted</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg text-sm">
                <span className="text-slate-400">Destination</span>
                <span className="font-semibold">Central Impound / Garage</span>
              </div>
            </div>
          </GlassCard>

          <GlassCard variant="panel" className="bg-critical/5 border-critical/30 space-y-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="text-critical" size={24} />
              <h3 className="font-bold text-lg">Vehicle Status Alert</h3>
            </div>
            <p className="text-sm text-slate-300">
              Sensors detect potential battery/fuel leak. Towing team advised to bring hazmat containment kit.
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
              <Battery size={14} className="text-critical" /> System automatically cut off ignition.
            </div>
          </GlassCard>

        </div>

      </div>
    </div>
  );
}
