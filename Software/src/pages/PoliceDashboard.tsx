import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, MapPin, Car, AlertTriangle, Siren, CheckCircle2 } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import { useEmergency } from '../context/EmergencyContext';
import { GlassCard } from '../components/GlassCard';
import { SeverityBadge } from '../components/SeverityBadge';
import { MOCK_POLICE_STATIONS, MOCK_PATROLS } from '../data/mockData';

const accidentIcon = L.divIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color: #EF4444; width: 24px; height: 24px; border-radius: 50%; border: 4px solid white; animation: pulse-red 2s infinite;"></div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

const policeIcon = L.divIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color: #1E3A8A; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white;"></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10]
});

const patrolIcon = L.divIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color: #8B5CF6; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white;"></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10]
});

export default function PoliceDashboard() {
  const { state, dispatch } = useEmergency();
  const navigate = useNavigate();
  const ec = state.emergencyCase;
  const [showConfirm, setShowConfirm] = useState(false);
  const [notes, setNotes] = useState('');

  if (!ec.active && ec.caseStatus !== 'RESOLVED') {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-4">
          <Shield className="w-16 h-16 text-slate-600 mx-auto" />
          <h2 className="text-2xl font-bold text-slate-400">Police Control Room</h2>
          <p className="text-slate-500">No active incidents in your jurisdiction.</p>
        </div>
      </div>
    );
  }

  const handleAssignPatrol = (patrolId: string, patrolName: string) => {
    dispatch({ type: 'UPDATE_EMERGENCY_CASE', payload: { patrolAssigned: true } });
    dispatch({ type: 'ADD_TIMELINE_EVENT', payload: { event: `${patrolName} Assigned`, time: new Date() } });
  };

  const handleMarkFalseAlert = () => {
    dispatch({ type: 'RESOLVE_CASE', payload: 'FALSE_ALERT' });
    setShowConfirm(false);
  };

  const recommendedPatrol = MOCK_PATROLS.find(p => p.recommended);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      
      {/* TOP ALERT CARD */}
      <div className="bg-blue-900/20 border-2 border-blue-500/50 shadow-[0_0_20px_rgba(59,130,246,0.15)] rounded-2xl p-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full flex items-center justify-center border-4 bg-blue-600 text-white border-blue-400/50">
              <Siren size={32} />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-black text-blue-400 mb-1 tracking-tight">ACCIDENT ALERT RECEIVED</h1>
              <div className="flex items-center gap-4 text-slate-300">
                <span className="font-mono">{ec.accidentId}</span>
                <span>•</span>
                <span>{MOCK_POLICE_STATIONS[0].name}</span>
                <span>•</span>
                <span>{ec.accidentTime?.toLocaleTimeString()}</span>
              </div>
            </div>
          </div>
          <button 
            className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors shadow-lg"
          >
            Acknowledge Alert
          </button>
        </div>
      </div>

      {/* ACCIDENT DETAILS CARDS ROW */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <GlassCard variant="panel" className="border-l-4 border-l-location">
          <div className="text-xs text-slate-400 mb-1">Location</div>
          <div className="font-bold text-sm">Near Kolkata, WB</div>
          <div className="text-xs font-mono text-slate-500 mt-1">{ec.latitude.toFixed(4)}°, {ec.longitude.toFixed(4)}°</div>
        </GlassCard>
        
        <GlassCard variant="panel" className={`border-l-4 ${ec.severity === 'Critical' ? 'border-l-critical' : 'border-l-warning'}`}>
          <div className="text-xs text-slate-400 mb-1">Severity</div>
          <SeverityBadge severity={ec.severity} className="mt-1" />
        </GlassCard>

        <GlassCard variant="panel" className="border-l-4 border-l-slate-400">
          <div className="text-xs text-slate-400 mb-1">Vehicle Info</div>
          <div className="font-bold text-sm">Two-Wheeler</div>
          <div className="text-xs text-slate-500 mt-1">Smart Helmet Connected</div>
        </GlassCard>

        <GlassCard variant="panel" className={`border-l-4 ${ec.riderResponse === 'No Response' ? 'border-l-critical' : 'border-l-safe'}`}>
          <div className="text-xs text-slate-400 mb-1">Rider Status</div>
          <div className={`font-bold text-sm ${ec.riderResponse === 'No Response' ? 'text-critical' : 'text-safe'}`}>
            {ec.riderResponse}
          </div>
        </GlassCard>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Map & Controls */}
        <div className="lg:col-span-7 space-y-6">
          
          <GlassCard className="p-0 overflow-hidden h-[350px] relative border-2 border-white/10">
            <MapContainer 
              center={[ec.latitude, ec.longitude]} 
              zoom={13} 
              className="w-full h-full z-0"
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <Marker position={[ec.latitude, ec.longitude]} icon={accidentIcon}>
                <Popup>Accident Location</Popup>
              </Marker>
              
              {MOCK_POLICE_STATIONS.map(p => (
                <Marker key={p.id} position={[p.lat, p.lng]} icon={policeIcon}>
                  <Popup>{p.name}</Popup>
                </Marker>
              ))}

              {MOCK_PATROLS.map(p => (
                <Marker key={p.id} position={[p.lat, p.lng]} icon={patrolIcon}>
                  <Popup>{p.name}</Popup>
                </Marker>
              ))}

              {/* Route line for recommended patrol */}
              {recommendedPatrol && !ec.patrolAssigned && (
                <Polyline 
                  positions={[[recommendedPatrol.lat, recommendedPatrol.lng], [ec.latitude, ec.longitude]]} 
                  pathOptions={{ color: '#8B5CF6', dashArray: '5, 10', weight: 3 }} 
                />
              )}
            </MapContainer>
          </GlassCard>

          <GlassCard>
            <h3 className="font-bold text-lg mb-4">Case Controls</h3>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => dispatch({ type: 'ADD_TIMELINE_EVENT', payload: { event: 'Police Team Reached', time: new Date() } })}
                className="px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/20 text-white rounded-xl font-semibold transition-colors flex justify-center items-center gap-2"
              >
                <CheckCircle2 size={18} /> Team Reached
              </button>
              <button 
                onClick={() => dispatch({ type: 'UPDATE_EMERGENCY_CASE', payload: { caseStatus: 'RESOLVED' } })}
                className="px-4 py-3 bg-safe/20 hover:bg-safe/30 border border-safe/50 text-safe rounded-xl font-semibold transition-colors flex justify-center items-center gap-2"
              >
                <Shield size={18} /> Case Under Control
              </button>
              
              {showConfirm ? (
                <div className="col-span-2 flex items-center gap-3 p-3 border border-critical/50 bg-critical/10 rounded-xl">
                  <span className="text-sm font-semibold text-critical flex-1">Confirm false alert?</span>
                  <button onClick={handleMarkFalseAlert} className="px-4 py-1.5 bg-critical text-white rounded-lg text-sm font-bold">Yes</button>
                  <button onClick={() => setShowConfirm(false)} className="px-4 py-1.5 bg-white/10 text-white rounded-lg text-sm font-bold">No</button>
                </div>
              ) : (
                <button 
                  onClick={() => setShowConfirm(true)}
                  className="col-span-2 px-4 py-3 bg-white/5 hover:bg-critical/20 border border-white/10 hover:border-critical/50 text-slate-400 hover:text-critical rounded-xl font-semibold transition-colors flex justify-center items-center gap-2"
                >
                  <AlertTriangle size={18} /> Mark False Alert
                </button>
              )}
            </div>

            <div className="mt-4">
              <textarea 
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add case notes..."
                className="w-full bg-black/30 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-blue-500 text-sm"
                rows={3}
              ></textarea>
              <div className="flex justify-end mt-2">
                <button className="px-4 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-semibold transition-colors">
                  Save Notes
                </button>
              </div>
            </div>
          </GlassCard>

        </div>

        {/* RIGHT COLUMN: Patrols */}
        <div className="lg:col-span-5 space-y-6">
          
          <GlassCard className="border-2 border-purple-500/30 bg-purple-900/10 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-20">
              <Car size={80} className="text-purple-500" />
            </div>
            <div className="relative z-10">
              <h3 className="text-sm font-bold uppercase tracking-wider text-purple-400 mb-1 flex items-center gap-2">
                <CheckCircle2 size={16} /> Auto-Recommendation
              </h3>
              <div className="text-2xl font-black text-white mb-2">Assign {recommendedPatrol?.name}</div>
              <p className="text-sm text-slate-300 mb-6">
                Nearest unit — {recommendedPatrol?.distance} km, ETA {recommendedPatrol?.eta} min
              </p>
              <button 
                onClick={() => handleAssignPatrol(recommendedPatrol!.id, recommendedPatrol!.name)}
                disabled={ec.patrolAssigned}
                className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {ec.patrolAssigned ? 'Patrol Assigned' : `Assign ${recommendedPatrol?.name} Now`}
              </button>
            </div>
          </GlassCard>

          <GlassCard className="p-0 overflow-hidden">
            <div className="p-4 border-b border-white/10 bg-white/5">
              <h3 className="font-bold text-lg">Available Patrol Units</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-white/5 text-slate-400 border-b border-white/10">
                  <tr>
                    <th className="p-4 font-semibold">Unit</th>
                    <th className="p-4 font-semibold">Dist / ETA</th>
                    <th className="p-4 font-semibold">Status</th>
                    <th className="p-4 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {MOCK_PATROLS.map(p => (
                    <tr key={p.id} className={`transition-colors hover:bg-white/5 ${p.recommended && !ec.patrolAssigned ? 'bg-purple-900/20' : ''} ${ec.patrolAssigned && p.recommended ? 'bg-safe/10' : ''}`}>
                      <td className="p-4">
                        <div className="font-bold flex items-center gap-2">
                          <Car size={16} className={p.recommended ? 'text-purple-400' : 'text-slate-400'} />
                          {p.name}
                        </div>
                        {p.recommended && <div className="text-[10px] text-purple-400 uppercase font-bold mt-1">Recommended</div>}
                      </td>
                      <td className="p-4 text-slate-300">
                        {p.distance} km<br/>
                        <span className="text-xs text-slate-500">{p.eta} min</span>
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${p.status === 'Available' ? 'bg-safe/20 text-safe' : 'bg-white/10 text-slate-400'} ${ec.patrolAssigned && p.recommended ? 'bg-blue-500/20 text-blue-400' : ''}`}>
                          {ec.patrolAssigned && p.recommended ? 'Dispatched' : p.status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button 
                          onClick={() => handleAssignPatrol(p.id, p.name)}
                          disabled={ec.patrolAssigned || p.status !== 'Available'}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${p.recommended ? 'bg-purple-600 text-white hover:bg-purple-700' : 'bg-white/10 text-white hover:bg-white/20'} disabled:opacity-50 disabled:cursor-not-allowed`}
                        >
                          Assign
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>

        </div>
      </div>
    </div>
  );
}
