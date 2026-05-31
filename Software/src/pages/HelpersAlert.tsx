import { useState } from 'react';
import { HandHelping, Navigation, Shield, Siren, AlertCircle, CheckCircle2, Phone, Heart } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import { useEmergency } from '../context/EmergencyContext';
import { GlassCard } from '../components/GlassCard';

const accidentIcon = L.divIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color: #EF4444; width: 24px; height: 24px; border-radius: 50%; border: 4px solid white; animation: pulse-red 2s infinite;"></div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

const helperIcon = L.divIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color: #EAB308; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px #EAB308;"></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10]
});

export default function HelpersAlert() {
  const { state, dispatch } = useEmergency();
  const ec = state.emergencyCase;
  const [accepted, setAccepted] = useState(false);
  const [arrived, setArrived] = useState(false);

  if (!ec.active && ec.caseStatus !== 'RESOLVED') {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-4">
          <HandHelping className="w-16 h-16 text-slate-600 mx-auto" />
          <h2 className="text-2xl font-bold text-slate-400">Nearby Helper Network</h2>
          <p className="text-slate-500">Thank you for being a registered volunteer. No active emergencies nearby.</p>
        </div>
      </div>
    );
  }

  // Mock helper location (300m away)
  const helperLat = ec.latitude - 0.002;
  const helperLng = ec.longitude - 0.002;

  const handleAccept = () => {
    setAccepted(true);
    dispatch({ type: 'ADD_TIMELINE_EVENT', payload: { event: 'Helper Volunteer En Route', time: new Date() } });
  };

  const handleArrive = () => {
    setArrived(true);
    dispatch({ type: 'ADD_TIMELINE_EVENT', payload: { event: 'Helper Reached', time: new Date() } });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {!accepted ? (
        <div className="bg-warning/20 border-2 border-warning shadow-[0_0_20px_rgba(249,115,22,0.3)] rounded-2xl p-6 text-center space-y-6 animate-pulse">
          <Siren size={64} className="text-warning mx-auto" />
          <div>
            <h1 className="text-3xl font-black text-warning tracking-tight uppercase mb-2">Emergency Nearby!</h1>
            <p className="text-lg text-slate-200">A rider has crashed 300 meters from your location.</p>
          </div>
          
          <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
            <button 
              onClick={handleAccept}
              className="px-8 py-4 bg-warning hover:bg-orange-600 text-bg-page font-bold rounded-xl transition-all shadow-lg text-lg flex items-center justify-center gap-2"
            >
              <HandHelping size={24} /> I Can Help — Navigate Now
            </button>
            <button className="px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/20 text-white font-bold rounded-xl transition-colors">
              I am unavailable
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-safe/20 border-2 border-safe rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-safe text-bg-page flex items-center justify-center border-4 border-safe/30">
              <Heart size={32} />
            </div>
            <div>
              <h1 className="text-2xl font-black text-safe">Thank you for helping!</h1>
              <p className="text-slate-300">Please proceed with caution. Police & Ambulance are also en route.</p>
            </div>
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        
        {/* MAP */}
        <GlassCard className="p-0 overflow-hidden h-[400px] border-2 border-white/10">
          <MapContainer 
            bounds={[[helperLat, helperLng], [ec.latitude, ec.longitude]]} 
            zoom={16} 
            className="w-full h-full z-0"
            zoomControl={false}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <Marker position={[ec.latitude, ec.longitude]} icon={accidentIcon}>
              <Popup>Victim Location</Popup>
            </Marker>
            <Marker position={[helperLat, helperLng]} icon={helperIcon}>
              <Popup>You are here</Popup>
            </Marker>
            {accepted && (
              <Polyline 
                positions={[[helperLat, helperLng], [ec.latitude, ec.longitude]]} 
                pathOptions={{ color: '#EAB308', dashArray: '5, 10', weight: 4 }} 
              />
            )}
          </MapContainer>
        </GlassCard>

        {/* INFO & ACTIONS */}
        <div className="space-y-6">
          
          <GlassCard>
            <h3 className="font-bold text-lg mb-4 text-slate-300">Incident Details</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between items-center pb-2 border-b border-white/10">
                <span className="text-slate-400">Distance</span>
                <span className="font-bold text-lg text-warning">300 meters</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-white/10">
                <span className="text-slate-400">Vehicle Type</span>
                <span className="font-bold">Two-Wheeler</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-white/10">
                <span className="text-slate-400">Time of Incident</span>
                <span className="font-bold">{ec.accidentTime?.toLocaleTimeString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Severity Indicator</span>
                <span className={`font-bold ${ec.severity === 'Critical' ? 'text-critical' : 'text-warning'}`}>{ec.severity}</span>
              </div>
            </div>
          </GlassCard>

          {accepted && (
            <GlassCard className="space-y-4 border-warning/50 bg-warning/5">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <Shield className="text-warning" /> Helper Guidelines
              </h3>
              <ul className="text-sm space-y-2 text-slate-300 list-disc pl-4">
                <li><strong className="text-white">DO NOT remove the rider's helmet</strong> unless breathing is obstructed.</li>
                <li><strong className="text-white">DO NOT move the rider</strong> if neck/back injury is suspected.</li>
                <li>Ensure the scene is safe from traffic before approaching.</li>
                <li>Wait for professional medical help (ETA 4 mins).</li>
              </ul>
              
              <div className="pt-4 border-t border-white/10 space-y-3">
                {!arrived ? (
                  <button 
                    onClick={handleArrive}
                    className="w-full py-3 bg-white hover:bg-slate-200 text-black font-bold rounded-xl transition-colors shadow-lg flex justify-center items-center gap-2"
                  >
                    <Navigation size={20} /> I have reached the spot
                  </button>
                ) : (
                  <div className="p-3 bg-safe/20 border border-safe/50 text-safe rounded-xl font-bold flex items-center justify-center gap-2">
                    <CheckCircle2 size={20} /> Reached the spot. Stay safe.
                  </div>
                )}
                
                <a href="tel:112" className="flex items-center justify-center gap-2 w-full py-3 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-xl transition-colors font-semibold">
                  <Phone size={18} /> Call Police Control Room
                </a>
              </div>
            </GlassCard>
          )}

        </div>

      </div>
    </div>
  );
}
