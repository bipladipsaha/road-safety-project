import { useNavigate } from 'react-router-dom';
import { Siren, Users, Building2, Shield, Car, Truck, MapPin, Phone, Copy, FileHeart, Lock } from 'lucide-react';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEmergency } from '../context/EmergencyContext';
import { GlassCard } from '../components/GlassCard';
import { SeverityBadge } from '../components/SeverityBadge';
import { GoldenHourTimer } from '../components/GoldenHourTimer';

const accidentIcon = L.divIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color: #EF4444; width: 24px; height: 24px; border-radius: 50%; border: 4px solid white; animation: pulse-red 2s infinite;"></div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

export default function FamilyDashboard() {
  const { state } = useEmergency();
  const navigate = useNavigate();
  const ec = state.emergencyCase;

  if (!ec.active && ec.caseStatus !== 'RESOLVED') {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-4">
          <Users className="w-16 h-16 text-slate-600 mx-auto" />
          <h2 className="text-2xl font-bold text-slate-400">Family Dashboard</h2>
          <p className="text-slate-500">Waiting for updates. No active emergency reported.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* TOP ALERT BANNER */}
      <div className={`w-full p-4 md:p-6 rounded-2xl flex flex-col md:flex-row items-center gap-6 ${ec.caseStatus === 'RESOLVED' ? 'bg-safe/20 border border-safe/50 text-safe' : 'bg-critical/20 border border-critical/50 text-white shadow-[0_0_30px_rgba(239,68,68,0.2)]'}`}>
        <Siren size={48} className={ec.caseStatus === 'RESOLVED' ? 'text-safe' : 'text-critical animate-pulse-red'} />
        <div className="text-center md:text-left flex-1">
          <h1 className="text-xl md:text-2xl font-black mb-1">
            {ec.caseStatus === 'RESOLVED' ? 'Emergency Resolved' : 'RoadRaksha detected a possible accident.'}
          </h1>
          <p className="text-slate-200">
            {ec.caseStatus === 'RESOLVED' 
              ? 'The emergency situation has been handled and resolved.' 
              : 'Emergency responders have been alerted. Track the case below.'}
          </p>
        </div>
        <div className="text-right">
          <div className="font-bold text-lg">{ec.riderName}</div>
          <div className="text-sm opacity-80">{ec.accidentTime?.toLocaleTimeString()}</div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        
        {/* RIDER INFO & MAP */}
        <div className="space-y-6">
          <GlassCard className="flex items-center gap-6">
            <div className="w-16 h-16 rounded-full bg-slate-700 flex items-center justify-center text-2xl font-bold border-2 border-white/20">
              {ec.riderName.split(' ').map(n => n[0]).join('')}
            </div>
            <div>
              <h2 className="text-2xl font-bold">{ec.riderName}</h2>
              <p className="text-slate-400">98765-XXXXX</p>
              <div className="mt-2 flex items-center gap-2">
                <SeverityBadge severity={ec.severity} />
              </div>
            </div>
          </GlassCard>

          <GlassCard className="p-0 overflow-hidden h-[200px] relative">
            <MapContainer 
              center={[ec.latitude, ec.longitude]} 
              zoom={14} 
              className="w-full h-full z-0" 
              zoomControl={false} 
              dragging={false}
              scrollWheelZoom={false}
              doubleClickZoom={false}
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <Marker position={[ec.latitude, ec.longitude]} icon={accidentIcon} />
            </MapContainer>
            <div className="absolute inset-0 pointer-events-none border-[6px] border-bg-card rounded-2xl z-10"></div>
            <button 
              onClick={() => navigate('/map')}
              className="absolute bottom-4 right-4 z-20 px-4 py-2 bg-bg-card/90 border border-white/20 rounded-lg text-sm font-bold shadow-lg hover:bg-white/10 transition-colors"
            >
              View Full Map
            </button>
          </GlassCard>

          <GoldenHourTimer />
        </div>

        {/* STATUS & ACTIONS */}
        <div className="space-y-6">
          
          {/* RESPONDER STATUS CARDS */}
          <GlassCard>
            <h3 className="text-lg font-bold mb-4">Emergency Responders</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-safe/10 border border-safe/30 rounded-xl">
                <div className="flex items-center gap-2 text-safe mb-1">
                  <Building2 size={16} /> <span className="font-bold text-xs uppercase">Hospital</span>
                </div>
                <div className="text-sm font-medium">Apollo Trauma</div>
                <div className="text-xs text-slate-400">ETA 4 min</div>
              </div>
              <div className="p-3 bg-safe/10 border border-safe/30 rounded-xl">
                <div className="flex items-center gap-2 text-safe mb-1">
                  <Shield size={16} /> <span className="font-bold text-xs uppercase">Police</span>
                </div>
                <div className="text-sm font-medium">Central Station</div>
                <div className="text-xs text-slate-400">ETA 3 min</div>
              </div>
              <div className={`p-3 border rounded-xl ${ec.patrolAssigned ? 'bg-safe/10 border-safe/30' : 'bg-warning/10 border-warning/30'}`}>
                <div className={`flex items-center gap-2 mb-1 ${ec.patrolAssigned ? 'text-safe' : 'text-warning'}`}>
                  <Car size={16} /> <span className="font-bold text-xs uppercase">Patrol</span>
                </div>
                <div className="text-sm font-medium">{ec.patrolAssigned ? 'Patrol P1' : 'Pending Assignment'}</div>
                <div className="text-xs text-slate-400">{ec.patrolAssigned ? '1 min away' : 'Awaiting dispatch'}</div>
              </div>
              <div className={`p-3 border rounded-xl ${ec.ambulanceDispatched ? 'bg-safe/10 border-safe/30' : 'bg-warning/10 border-warning/30'}`}>
                <div className={`flex items-center gap-2 mb-1 ${ec.ambulanceDispatched ? 'text-safe' : 'text-warning'}`}>
                  <Truck size={16} /> <span className="font-bold text-xs uppercase">Ambulance</span>
                </div>
                <div className="text-sm font-medium">{ec.ambulanceDispatched ? 'Ambulance A1' : 'Pending Dispatch'}</div>
                <div className="text-xs text-slate-400">{ec.ambulanceDispatched ? 'ETA 2 min' : 'Awaiting dispatch'}</div>
              </div>
              <div className="p-3 bg-safe/10 border border-safe/30 rounded-xl col-span-2">
                <div className="flex items-center gap-2 text-safe mb-1">
                  <FileHeart size={16} /> <span className="font-bold text-xs uppercase">Medical Profile</span>
                </div>
                <div className="text-sm font-medium">Shared securely with hospital</div>
              </div>
            </div>
          </GlassCard>

          {/* ACTIONS */}
          <div className="grid grid-cols-2 gap-3">
            <a href="tel:03323456789" className="flex flex-col items-center justify-center p-4 bg-location/20 hover:bg-location/30 border border-location/50 text-location rounded-xl transition-colors">
              <Phone size={24} className="mb-2" />
              <span className="font-bold text-sm">Call Hospital</span>
            </a>
            <a href="tel:03312345678" className="flex flex-col items-center justify-center p-4 bg-blue-900/40 hover:bg-blue-900/60 border border-blue-500/50 text-blue-400 rounded-xl transition-colors">
              <Phone size={24} className="mb-2" />
              <span className="font-bold text-sm">Call Police</span>
            </a>
          </div>

          <GlassCard variant="panel" className="flex items-center justify-between">
            <div>
              <div className="text-sm text-slate-400 mb-1 flex items-center gap-2"><MapPin size={14}/> Location</div>
              <div className="font-mono text-sm">{ec.latitude.toFixed(4)}°N, {ec.longitude.toFixed(4)}°E</div>
            </div>
            <button 
              onClick={() => navigator.clipboard.writeText(`${ec.latitude}, ${ec.longitude}`)}
              className="p-3 bg-white/5 hover:bg-white/10 rounded-lg transition-colors border border-white/10"
            >
              <Copy size={20} />
            </button>
          </GlassCard>

        </div>
      </div>
      
      <div className="text-center pt-8">
        <Lock className="w-4 h-4 mx-auto text-slate-500 mb-2" />
        <p className="text-xs text-slate-500">
          Full medical profile is shared only with the receiving hospital. This dashboard shows emergency status only.
        </p>
      </div>
    </div>
  );
}
