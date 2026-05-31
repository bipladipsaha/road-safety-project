import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Shield, AlertTriangle, FileHeart, Lock, MapPin, Activity, Siren } from 'lucide-react';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import L from 'leaflet';
import { useEmergency } from '../context/EmergencyContext';
import { GlassCard } from '../components/GlassCard';
import { SeverityBadge } from '../components/SeverityBadge';
import { GoldenHourTimer } from '../components/GoldenHourTimer';
import { MOCK_RIDER, MOCK_HOSPITALS } from '../data/mockData';

const accidentIcon = L.divIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color: #EF4444; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; animation: pulse-red 2s infinite;"></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10]
});

export default function HospitalDashboard() {
  const { state, dispatch } = useEmergency();
  const navigate = useNavigate();
  const ec = state.emergencyCase;
  const [profile, setProfile] = useState(MOCK_RIDER);

  useEffect(() => {
    const savedProfile = localStorage.getItem('roadraksha_medical_profile');
    if (savedProfile) {
      setProfile(JSON.parse(savedProfile));
    }
  }, []);

  if (!ec.active && ec.caseStatus !== 'RESOLVED') {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-4">
          <Building2 className="w-16 h-16 text-slate-600 mx-auto" />
          <h2 className="text-2xl font-bold text-slate-400">Hospital Dashboard</h2>
          <p className="text-slate-500">No incoming trauma cases.</p>
        </div>
      </div>
    );
  }

  const [hospitalStatus, setHospitalStatus] = useState('Pending');

  const handleAccept = () => {
    setHospitalStatus('Case Accepted');
    dispatch({ type: 'ADD_TIMELINE_EVENT', payload: { event: 'Hospital Accepted Case', time: new Date() } });
  };

  const handleTraumaReady = () => {
    setHospitalStatus('Trauma Team Ready');
    dispatch({ type: 'ADD_TIMELINE_EVENT', payload: { event: 'Trauma Team Ready', time: new Date() } });
  };

  const handleAmbulanceDispatch = () => {
    setHospitalStatus('Ambulance Dispatched');
    dispatch({ type: 'UPDATE_EMERGENCY_CASE', payload: { ambulanceDispatched: true } });
    dispatch({ type: 'ADD_TIMELINE_EVENT', payload: { event: 'Ambulance Dispatched', time: new Date() } });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      
      {/* INCOMING CASE ALERT CARD */}
      <div className="bg-critical/20 border-2 border-critical shadow-[0_0_20px_rgba(239,68,68,0.3)] rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <Activity size={120} />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h1 className="text-2xl md:text-4xl font-black text-critical mb-2 uppercase tracking-tight flex items-center gap-3">
              <Siren className="animate-pulse-red" />
              INCOMING TRAUMA CASE
            </h1>
            <div className="flex items-center gap-4 text-slate-300 font-medium">
              <span className="font-mono">{ec.accidentId}</span>
              <span>•</span>
              <span>Received at: {ec.accidentTime?.toLocaleTimeString()}</span>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <button 
              onClick={handleAccept}
              disabled={hospitalStatus !== 'Pending'}
              className="px-8 py-3 bg-safe hover:bg-green-600 text-bg-page font-bold rounded-xl transition-colors whitespace-nowrap shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Accept Case
            </button>
            <button 
              className="px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/20 text-white font-medium rounded-xl transition-colors whitespace-nowrap"
            >
              Cannot Accept
            </button>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Medical Profile */}
        <div className="lg:col-span-8 space-y-6">
          
          <GlassCard className="relative overflow-hidden border-2 border-white/20">
            <div className="absolute top-0 left-0 bg-accent px-4 py-1 text-xs font-bold uppercase tracking-wider rounded-br-xl">
              Hospital Access Only
            </div>
            
            <div className="mt-6 flex items-center gap-3 mb-8">
              <FileHeart size={32} className="text-accent" />
              <div>
                <h2 className="text-2xl font-bold">Emergency Medical Profile</h2>
                <p className="text-slate-400">Shared securely via RoadRaksha SOS</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              {/* Left col */}
              <div className="space-y-6">
                <div>
                  <h4 className="text-sm text-slate-500 mb-1">Patient</h4>
                  <p className="text-2xl font-bold">{profile.name}</p>
                  <p className="text-slate-400">{profile.age} years old</p>
                </div>
                
                <div>
                  <h4 className="text-sm text-slate-500 mb-2">Blood Group</h4>
                  <div className="inline-block px-6 py-2 bg-critical text-white text-3xl font-black rounded-xl shadow-lg border-2 border-red-400">
                    {profile.bloodGroup}
                  </div>
                </div>

                <div>
                  <h4 className="text-sm text-slate-500 mb-1">Emergency Contact</h4>
                  <p className="font-semibold text-lg">{profile.emergencyContactName}</p>
                  <p className="text-location text-xl font-bold">{profile.emergencyContactPhone}</p>
                </div>
              </div>

              {/* Right col */}
              <div className="space-y-6">
                {profile.allergy && profile.allergy.toLowerCase() !== 'none' && (
                  <div className="p-4 bg-critical/20 border-2 border-critical text-critical rounded-xl">
                    <div className="flex items-center gap-2 font-bold mb-1">
                      <AlertTriangle size={20} />
                      ALLERGY ALERT
                    </div>
                    <p className="font-semibold text-lg">{profile.allergy}</p>
                  </div>
                )}
                
                <div>
                  <h4 className="text-sm text-slate-500 mb-1">Existing Diseases</h4>
                  <p className="font-medium text-lg">{profile.existingDiseases || 'None'}</p>
                </div>
                
                <div>
                  <h4 className="text-sm text-slate-500 mb-1">Current Medicines</h4>
                  <p className="font-medium text-lg">{profile.currentMedicines || 'None'}</p>
                </div>
                
                <div>
                  <h4 className="text-sm text-slate-500 mb-1">Past Surgeries / Injuries</h4>
                  <p className="font-medium text-lg">{profile.pastSurgeries || 'None'}</p>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-white/10 flex flex-col md:flex-row justify-between gap-4">
              <div>
                <h4 className="text-sm text-slate-500 mb-1">Insurance</h4>
                <p className="font-medium">{profile.insurance || 'Not provided'}</p>
              </div>
              <div className="flex items-center gap-2 text-safe bg-safe/10 px-4 py-2 rounded-lg border border-safe/30 text-sm font-semibold">
                <Shield size={16} /> Patient has consented to share profile
              </div>
            </div>
          </GlassCard>

          {/* PRIVACY NOTE */}
          <div className="flex items-start gap-4 p-4 bg-black/40 border border-white/10 rounded-xl">
            <Lock className="text-slate-400 flex-shrink-0" size={24} />
            <p className="text-sm text-slate-400">
              Full medical profile is visible to this hospital only. Data is encrypted and shared exclusively for this emergency. Family dashboard and QR page show limited info only.
            </p>
          </div>

        </div>

        {/* RIGHT COLUMN */}
        <div className="lg:col-span-4 space-y-6">
          
          <GoldenHourTimer />

          <GlassCard>
            <h3 className="font-bold text-lg mb-4">Hospital Response Status</h3>
            <div className="space-y-3">
              <div className={`p-3 rounded-xl border ${hospitalStatus === 'Pending' ? 'bg-warning/20 border-warning text-warning font-bold' : 'bg-safe/20 border-safe text-safe'} transition-colors`}>
                1. Case Accepted
              </div>
              <div className={`p-3 rounded-xl border ${hospitalStatus === 'Case Accepted' ? 'bg-warning/20 border-warning text-warning font-bold' : (hospitalStatus === 'Trauma Team Ready' || hospitalStatus === 'Ambulance Dispatched') ? 'bg-safe/20 border-safe text-safe' : 'bg-white/5 border-white/10 text-slate-500'} transition-colors`}>
                2. Trauma Team Ready
              </div>
              <div className={`p-3 rounded-xl border ${hospitalStatus === 'Trauma Team Ready' ? 'bg-warning/20 border-warning text-warning font-bold' : hospitalStatus === 'Ambulance Dispatched' ? 'bg-safe/20 border-safe text-safe' : 'bg-white/5 border-white/10 text-slate-500'} transition-colors`}>
                3. Ambulance Dispatched
              </div>
            </div>
            
            <div className="mt-6 flex flex-col gap-3">
              <button 
                onClick={handleTraumaReady}
                disabled={hospitalStatus !== 'Case Accepted'}
                className="w-full py-3 bg-blue-600/20 hover:bg-blue-600/40 border border-blue-500/50 text-blue-300 rounded-xl font-semibold disabled:opacity-50 transition-colors"
              >
                Mark Trauma Team Ready
              </button>
              <button 
                onClick={handleAmbulanceDispatch}
                disabled={hospitalStatus !== 'Trauma Team Ready'}
                className="w-full py-3 bg-teal-600/20 hover:bg-teal-600/40 border border-teal-500/50 text-teal-300 rounded-xl font-semibold disabled:opacity-50 transition-colors"
              >
                Dispatch Ambulance A1
              </button>
            </div>
          </GlassCard>

          <GlassCard>
            <h3 className="font-bold text-lg mb-4">Crash Details</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-white/10">
                <span className="text-slate-400">Severity</span>
                <SeverityBadge severity={ec.severity} />
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-white/10">
                <span className="text-slate-400">Impact Level</span>
                <span className={`font-bold ${ec.impactLevel === 'HIGH' ? 'text-critical' : 'text-warning'}`}>{ec.impactLevel}</span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-white/10">
                <span className="text-slate-400">Fall Detected</span>
                <span className={`font-bold ${ec.fallDetected ? 'text-critical' : 'text-safe'}`}>{ec.fallDetected ? 'Yes' : 'No'}</span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-white/10">
                <span className="text-slate-400">Movement</span>
                <span className={`font-bold ${ec.noMovement ? 'text-critical' : 'text-safe'}`}>{ec.noMovement ? 'None' : 'Normal'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Rider Response</span>
                <span className={`font-bold ${ec.riderResponse === 'No Response' ? 'text-critical' : 'text-safe'}`}>{ec.riderResponse}</span>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="p-0 overflow-hidden h-[200px] relative">
            <MapContainer 
              center={[ec.latitude, ec.longitude]} 
              zoom={13} 
              className="w-full h-full z-0"
              zoomControl={false}
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <Marker position={[ec.latitude, ec.longitude]} icon={accidentIcon} />
            </MapContainer>
            <div className="absolute inset-x-0 bottom-0 p-3 bg-bg-card/90 backdrop-blur-md border-t border-white/10 z-10 flex justify-between items-center">
              <div>
                <div className="text-xs text-slate-400">Distance from Hospital</div>
                <div className="font-bold">{MOCK_HOSPITALS[0].distance} km</div>
              </div>
              <button 
                onClick={() => navigate('/map')}
                className="px-4 py-1.5 bg-location/20 border border-location/50 text-location text-sm rounded-lg font-semibold"
              >
                View Map
              </button>
            </div>
          </GlassCard>

        </div>
      </div>
    </div>
  );
}
