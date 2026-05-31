import { useState } from 'react';
import { Siren, Users, Building2, Shield, Car, Truck, HandHelping, FileHeart, MapPin, Copy, WifiOff, CheckCircle2 } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { GlassCard } from '../components/GlassCard';
import { useEmergency } from '../context/EmergencyContext';
import { SeverityBadge } from '../components/SeverityBadge';
import { GoldenHourTimer } from '../components/GoldenHourTimer';
import { MOCK_HOSPITALS, MOCK_POLICE_STATIONS, MOCK_LOCATION } from '../data/mockData';

// Custom Map Icons
const createIcon = (color: string) => L.divIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color: ${color}; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px ${color};"></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10]
});

const accidentIcon = L.divIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color: #EF4444; width: 24px; height: 24px; border-radius: 50%; border: 4px solid white; animation: pulse-red 2s infinite;"></div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

export default function EmergencyDashboard() {
  const { state, dispatch } = useEmergency();
  const [copied, setCopied] = useState(false);
  const ec = state.emergencyCase;

  if (!ec.active && ec.caseStatus !== 'RESOLVED') {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-4">
          <Siren className="w-16 h-16 text-slate-600 mx-auto" />
          <h2 className="text-2xl font-bold text-slate-400">No Active Emergency</h2>
          <p className="text-slate-500">The system is monitoring for incidents.</p>
        </div>
      </div>
    );
  }

  const messageText = `Emergency SOS Alert!
Possible road accident detected.
Rider: ${ec.riderName} | May be unable to respond.
Location: ${ec.latitude}°N, ${ec.longitude}°E
Severity: ${ec.severity}
Nearest Hospital: ${MOCK_HOSPITALS[0].name} (${MOCK_HOSPITALS[0].distance} km)
Nearest Police: ${MOCK_POLICE_STATIONS[0].name} (${MOCK_POLICE_STATIONS[0].distance} km)
Golden Hour Timer: STARTED`;

  const handleCopyMessage = () => {
    navigator.clipboard.writeText(messageText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const alertCards = [
    { label: 'Family Alerted', icon: Users, status: ec.familyAlerted, color: 'text-safe' },
    { label: 'Hospital Alerted', icon: Building2, status: ec.hospitalAlerted, color: 'text-safe' },
    { label: 'Police Alerted', icon: Shield, status: ec.policeAlerted, color: 'text-safe' },
    { label: 'Patrol Assigned', icon: Car, status: ec.patrolAssigned, pending: 'Recommended', color: ec.patrolAssigned ? 'text-safe' : 'text-warning' },
    { label: 'Ambulance Dispatched', icon: Truck, status: ec.ambulanceDispatched, pending: 'Suggested', color: ec.ambulanceDispatched ? 'text-safe' : 'text-warning' },
    { label: 'Helpers Notified', icon: HandHelping, status: ec.helpersNotified, color: 'text-safe' },
    { label: 'Medical Profile Sent', icon: FileHeart, status: ec.medicalProfileSent, color: 'text-safe' },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      
      {/* ACTIVE SOS HEADER */}
      <div className={`p-6 rounded-2xl border-2 flex flex-col sm:flex-row items-center justify-between gap-4 ${ec.caseStatus === 'RESOLVED' ? 'bg-safe/10 border-safe/50' : 'bg-critical/10 border-critical/50 shadow-[0_0_20px_rgba(239,68,68,0.2)]'}`}>
        <div className="flex items-center gap-4">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center border-4 ${ec.caseStatus === 'RESOLVED' ? 'bg-safe text-white border-safe/30' : 'bg-critical text-white border-critical/30 animate-pulse-red'}`}>
            {ec.caseStatus === 'RESOLVED' ? <CheckCircle2 size={32} /> : <Siren size={32} />}
          </div>
          <div>
            <h1 className={`text-2xl md:text-3xl font-black tracking-tight ${ec.caseStatus === 'RESOLVED' ? 'text-safe' : 'text-critical'}`}>
              {ec.caseStatus === 'RESOLVED' ? 'EMERGENCY RESOLVED' : 'EMERGENCY SOS ACTIVE'}
            </h1>
            <div className="flex items-center gap-4 mt-1 text-slate-300">
              <span className="font-mono">{ec.accidentId}</span>
              <span>•</span>
              <span>{ec.accidentTime?.toLocaleTimeString()}</span>
            </div>
          </div>
        </div>
        <SeverityBadge severity={ec.severity} className="text-lg px-6 py-2 border-2" />
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN (60%) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* MAP */}
          <GlassCard className="p-0 overflow-hidden h-[300px] relative z-0">
            <MapContainer center={[ec.latitude, ec.longitude]} zoom={14} className="w-full h-full">
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <Marker position={[ec.latitude, ec.longitude]} icon={accidentIcon}>
                <Popup>Accident Location</Popup>
              </Marker>
              <Circle center={[ec.latitude, ec.longitude]} radius={500} pathOptions={{ color: '#EF4444', fillColor: '#EF4444', fillOpacity: 0.1, dashArray: '5,5' }} />
              {/* Plot Hospitals */}
              {MOCK_HOSPITALS.map(h => (
                <Marker key={h.id} position={[h.lat, h.lng]} icon={createIcon('#3B82F6')}>
                  <Popup>{h.name}</Popup>
                </Marker>
              ))}
              {/* Plot Police */}
              {MOCK_POLICE_STATIONS.map(p => (
                <Marker key={p.id} position={[p.lat, p.lng]} icon={createIcon('#1E3A8A')}>
                  <Popup>{p.name}</Popup>
                </Marker>
              ))}
            </MapContainer>
            
            <div className="absolute top-4 right-4 z-[400] bg-bg-card border border-white/10 px-4 py-2 rounded-xl flex items-center gap-2 font-mono text-sm shadow-xl">
              <MapPin size={16} className="text-location" />
              {ec.latitude.toFixed(4)}°N, {ec.longitude.toFixed(4)}°E
            </div>
          </GlassCard>

          {/* ALERT STATUS GRID */}
          <GlassCard>
            <h3 className="text-lg font-bold mb-4">Emergency Responders Alerted</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {alertCards.map((card, idx) => (
                <div key={idx} className={`p-3 rounded-xl border flex flex-col gap-2 ${card.status ? 'bg-safe/10 border-safe/30' : 'bg-white/5 border-white/10'}`}>
                  <div className="flex items-center justify-between">
                    <card.icon size={20} className={card.status ? 'text-safe' : 'text-slate-400'} />
                    <span className={`text-xs font-bold px-2 py-1 rounded border ${card.status ? 'bg-safe/20 text-safe border-safe/30' : 'bg-warning/20 text-warning border-warning/30'}`}>
                      {card.status ? 'Alerted' : (card.pending || 'Pending')}
                    </span>
                  </div>
                  <span className="text-sm font-medium text-slate-300">{card.label}</span>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* EMERGENCY MESSAGE */}
          <GlassCard>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">Auto-Generated Emergency Message</h3>
              <button 
                onClick={handleCopyMessage}
                className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm transition-colors"
              >
                {copied ? <CheckCircle2 size={16} className="text-safe" /> : <Copy size={16} />}
                {copied ? 'Copied!' : 'Copy Message'}
              </button>
            </div>
            <pre className="bg-black/50 p-4 rounded-xl text-sm font-mono text-slate-300 whitespace-pre-wrap border border-white/5">
              {messageText}
            </pre>
          </GlassCard>

        </div>

        {/* RIGHT COLUMN (40%) */}
        <div className="lg:col-span-5 space-y-6">
          
          <GoldenHourTimer />

          {/* TIMELINE */}
          <GlassCard>
            <h3 className="text-lg font-bold mb-4">Case Timeline</h3>
            <div className="space-y-4">
              {[
                { label: 'SOS Sent', color: 'bg-critical', completed: true, time: ec.accidentTime },
                { label: 'Family Alerted', color: 'bg-orange-500', completed: ec.familyAlerted, time: ec.accidentTime },
                { label: 'Hospital Alerted', color: 'bg-blue-500', completed: ec.hospitalAlerted, time: ec.accidentTime },
                { label: 'Police Alerted', color: 'bg-indigo-500', completed: ec.policeAlerted, time: ec.accidentTime },
                { label: 'Patrol Assigned', color: 'bg-purple-500', completed: ec.patrolAssigned, time: ec.timeline.find(t => t.event.includes('Patrol'))?.time },
                { label: 'Ambulance Dispatched', color: 'bg-teal-500', completed: ec.ambulanceDispatched, time: ec.timeline.find(t => t.event.includes('Ambulance'))?.time },
                { label: 'Help Reached', color: 'bg-safe', completed: ec.timeline.some(t => t.event === 'Help Reached'), time: ec.timeline.find(t => t.event === 'Help Reached')?.time },
                { label: 'Case Resolved', color: 'bg-slate-400', completed: ec.caseStatus === 'RESOLVED', time: ec.timeline.find(t => t.event === 'Case Resolved')?.time },
              ].map((step, idx, arr) => (
                <div key={idx} className="flex gap-4 relative">
                  {idx !== arr.length - 1 && (
                    <div className={`absolute left-[11px] top-7 bottom-[-16px] w-[2px] ${step.completed ? step.color : 'bg-white/10'}`}></div>
                  )}
                  <div className={`w-6 h-6 rounded-full border-4 mt-0.5 flex-shrink-0 z-10 ${step.completed ? `${step.color} border-bg-card` : 'bg-bg-card border-white/20'}`}></div>
                  <div className="flex-1 pb-4">
                    <div className={`font-semibold ${step.completed ? 'text-white' : 'text-slate-500'}`}>{step.label}</div>
                    <div className="text-xs text-slate-400">
                      {step.completed ? step.time?.toLocaleTimeString() : 'Pending'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* ACTION BUTTONS */}
          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={() => {
                dispatch({ type: 'UPDATE_EMERGENCY_CASE', payload: { patrolAssigned: true } });
                dispatch({ type: 'ADD_TIMELINE_EVENT', payload: { event: 'Patrol Assigned', time: new Date() } });
              }}
              disabled={ec.patrolAssigned || ec.caseStatus === 'RESOLVED'}
              className="px-4 py-3 bg-purple-600/20 hover:bg-purple-600/40 border border-purple-500/50 text-purple-300 rounded-xl font-semibold disabled:opacity-50 transition-colors"
            >
              Assign Patrol
            </button>
            <button 
              onClick={() => {
                dispatch({ type: 'UPDATE_EMERGENCY_CASE', payload: { ambulanceDispatched: true } });
                dispatch({ type: 'ADD_TIMELINE_EVENT', payload: { event: 'Ambulance Dispatched', time: new Date() } });
              }}
              disabled={ec.ambulanceDispatched || ec.caseStatus === 'RESOLVED'}
              className="px-4 py-3 bg-teal-600/20 hover:bg-teal-600/40 border border-teal-500/50 text-teal-300 rounded-xl font-semibold disabled:opacity-50 transition-colors"
            >
              Dispatch Amb.
            </button>
            <button 
              onClick={() => {
                dispatch({ type: 'ADD_TIMELINE_EVENT', payload: { event: 'Help Reached', time: new Date() } });
              }}
              disabled={ec.timeline.some(t => t.event === 'Help Reached') || ec.caseStatus === 'RESOLVED'}
              className="px-4 py-3 bg-safe/20 hover:bg-safe/40 border border-safe/50 text-safe rounded-xl font-semibold disabled:opacity-50 transition-colors"
            >
              Help Reached
            </button>
            <button 
              onClick={() => dispatch({ type: 'RESOLVE_CASE', payload: 'RESOLVED' })}
              disabled={ec.caseStatus === 'RESOLVED'}
              className="px-4 py-3 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-xl font-semibold disabled:opacity-50 transition-colors"
            >
              Resolve Case
            </button>
          </div>

          {/* OFFLINE MODE CARD */}
          <GlassCard variant="panel" className="flex items-start gap-4 border-slate-600">
            <div className="p-3 bg-white/5 rounded-full">
              <WifiOff size={20} className="text-slate-400" />
            </div>
            <div>
              <div className="flex justify-between items-center mb-1">
                <h4 className="font-bold text-slate-300">Low Network Mode Ready</h4>
                <div className="w-2 h-2 rounded-full bg-safe"></div>
              </div>
              <ul className="text-xs text-slate-500 list-disc pl-4 space-y-1">
                <li>GSM SMS fallback active</li>
                <li>Emergency contacts cached</li>
                <li>Last known GPS location saved</li>
                <li>Offline SOS template ready</li>
              </ul>
            </div>
          </GlassCard>

        </div>
      </div>
    </div>
  );
}
