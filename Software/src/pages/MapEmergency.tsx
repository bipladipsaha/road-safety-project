import { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Phone, Navigation, Building2, Shield, Car, Truck, HandHelping, Wrench, AlertTriangle } from 'lucide-react';
import { useEmergency } from '../context/EmergencyContext';
import { GlassCard } from '../components/GlassCard';
import { 
  MOCK_HOSPITALS, MOCK_POLICE_STATIONS, MOCK_PATROLS, MOCK_AMBULANCES, 
  MOCK_HELPERS, MOCK_TOWING, MOCK_BLACKSPOTS, MOCK_LOCATION 
} from '../data/mockData';

// Icons Factory
const createMapIcon = (color: string) => L.divIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color: ${color}; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px ${color};"></div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

const accidentIcon = L.divIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color: #EF4444; width: 30px; height: 30px; border-radius: 50%; border: 4px solid white; animation: pulse-red 2s infinite;"></div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 15]
});

const blackspotIcon = L.divIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color: #F97316; width: 16px; height: 16px; border-radius: 50%; border: 2px solid white; opacity: 0.8;"></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8]
});

type FilterType = 'All' | 'Hospitals' | 'Police' | 'Patrol' | 'Ambulance' | 'Helpers' | 'Towing' | 'Blackspots';

export default function MapEmergency() {
  const { state } = useEmergency();
  const ec = state.emergencyCase;
  const [filter, setFilter] = useState<FilterType>('All');

  const center = ec.active ? [ec.latitude, ec.longitude] : [MOCK_LOCATION.lat, MOCK_LOCATION.lng];

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)] relative">
      
      {/* FILTER BUTTONS */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[400] flex gap-2 bg-bg-card/80 backdrop-blur-md p-2 rounded-full border border-white/10 overflow-x-auto max-w-[90vw] no-scrollbar shadow-2xl">
        {['All', 'Hospitals', 'Police', 'Patrol', 'Ambulance', 'Helpers', 'Towing', 'Blackspots'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f as FilterType)}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${filter === f ? 'bg-white text-black' : 'hover:bg-white/10 text-white'}`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* MAP */}
      <div className="flex-1 w-full rounded-2xl overflow-hidden border border-white/10 relative z-0">
        <MapContainer center={center as [number, number]} zoom={13} className="w-full h-full">
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          
          {ec.active && (
            <>
              <Marker position={[ec.latitude, ec.longitude]} icon={accidentIcon}>
                <Popup>
                  <strong>ACCIDENT LOCATION</strong><br/>
                  {ec.riderName} | {ec.severity}<br/>
                  {ec.accidentTime?.toLocaleTimeString()}
                </Popup>
              </Marker>
              <Circle center={[ec.latitude, ec.longitude]} radius={500} pathOptions={{ color: '#EF4444', fillColor: '#EF4444', fillOpacity: 0.08, dashArray: '5,5' }} />
              <Circle center={[ec.latitude, ec.longitude]} radius={1000} pathOptions={{ color: '#F97316', fillColor: '#F97316', fillOpacity: 0.04, dashArray: '8,8' }} />
            </>
          )}

          {(filter === 'All' || filter === 'Hospitals') && MOCK_HOSPITALS.map(h => (
            <Marker key={h.id} position={[h.lat, h.lng]} icon={createMapIcon('#3B82F6')}>
              <Popup><strong>{h.name}</strong><br/>ETA: {h.eta} min</Popup>
            </Marker>
          ))}

          {(filter === 'All' || filter === 'Police') && MOCK_POLICE_STATIONS.map(p => (
            <Marker key={p.id} position={[p.lat, p.lng]} icon={createMapIcon('#1E3A8A')}>
              <Popup><strong>{p.name}</strong><br/>ETA: {p.eta} min</Popup>
            </Marker>
          ))}

          {(filter === 'All' || filter === 'Patrol') && MOCK_PATROLS.map(p => (
            <Marker key={p.id} position={[p.lat, p.lng]} icon={createMapIcon('#8B5CF6')}>
              <Popup><strong>{p.name}</strong><br/>ETA: {p.eta} min</Popup>
            </Marker>
          ))}

          {(filter === 'All' || filter === 'Ambulance') && MOCK_AMBULANCES.map(a => (
            <Marker key={a.id} position={[a.lat, a.lng]} icon={createMapIcon('#10B981')}>
              <Popup><strong>{a.name}</strong><br/>ETA: {a.eta} min</Popup>
            </Marker>
          ))}

          {(filter === 'All' || filter === 'Helpers') && MOCK_HELPERS.map(h => (
            <Marker key={h.id} position={[h.lat, h.lng]} icon={createMapIcon('#EAB308')}>
              <Popup><strong>{h.name}</strong><br/>Distance: {h.distance}m</Popup>
            </Marker>
          ))}

          {(filter === 'All' || filter === 'Towing') && MOCK_TOWING.map(t => (
            <Marker key={t.id} position={[t.lat, t.lng]} icon={createMapIcon('#6B7280')}>
              <Popup><strong>{t.name}</strong><br/>ETA: {t.eta} min</Popup>
            </Marker>
          ))}

          {(filter === 'All' || filter === 'Blackspots') && MOCK_BLACKSPOTS.map(b => (
            <Marker key={b.id} position={[b.lat, b.lng]} icon={blackspotIcon}>
              <Popup><strong>Accident Blackspot</strong><br/>{b.accidents} accidents recorded</Popup>
            </Marker>
          ))}

        </MapContainer>
        
        {/* LEGEND */}
        <div className="absolute bottom-6 right-6 z-[400] bg-bg-card/90 backdrop-blur-md p-4 rounded-xl border border-white/10 shadow-2xl">
          <h4 className="text-xs font-bold uppercase tracking-wider mb-3 text-slate-400">Map Legend</h4>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-critical"></div> Accident</div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-location"></div> Hospital</div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-blue-900"></div> Police</div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-purple-500"></div> Patrol</div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-safe"></div> Ambulance</div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-caution"></div> Helper</div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-warning"></div> Blackspot</div>
          </div>
        </div>
      </div>

      {/* RESPONDER CARDS (Bottom Scroll) */}
      <div className="mt-4 flex gap-4 overflow-x-auto pb-2 no-scrollbar">
        {MOCK_HOSPITALS.map(h => (
          <GlassCard key={h.id} variant="panel" className="min-w-[280px] shrink-0">
            <div className="flex items-center gap-3 mb-2">
              <Building2 className="text-location" size={20} />
              <strong className="truncate">{h.name}</strong>
            </div>
            <div className="flex justify-between text-sm text-slate-400 mb-3">
              <span>{h.distance} km</span>
              <span className={`px-2 py-0.5 rounded text-xs font-bold ${h.eta < 5 ? 'bg-safe/20 text-safe' : 'bg-warning/20 text-warning'}`}>{h.eta} min ETA</span>
            </div>
            <div className="flex gap-2">
              <a href={`tel:${h.contact}`} className="flex-1 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded flex justify-center items-center gap-2 transition-colors">
                <Phone size={14} /> Call
              </a>
              <button className="flex-1 py-1.5 bg-location/20 hover:bg-location/30 border border-location/50 text-location rounded flex justify-center items-center gap-2 transition-colors">
                <Navigation size={14} /> Nav
              </button>
            </div>
          </GlassCard>
        ))}

        {MOCK_PATROLS.map(p => (
          <GlassCard key={p.id} variant="panel" className="min-w-[280px] shrink-0 border-purple-500/30">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <Car className="text-purple-500" size={20} />
                <strong>{p.name}</strong>
              </div>
              {p.recommended && <span className="text-[10px] uppercase font-bold bg-purple-500/20 text-purple-400 px-2 py-1 rounded">Recommended</span>}
            </div>
            <div className="flex justify-between text-sm text-slate-400 mb-3">
              <span>{p.distance} km</span>
              <span className="px-2 py-0.5 rounded text-xs font-bold bg-safe/20 text-safe">{p.eta} min ETA</span>
            </div>
            <button className="w-full py-1.5 bg-purple-600/20 hover:bg-purple-600/40 border border-purple-500/50 text-purple-300 rounded transition-colors font-semibold text-sm">
              Assign Patrol
            </button>
          </GlassCard>
        ))}
      </div>

    </div>
  );
}
