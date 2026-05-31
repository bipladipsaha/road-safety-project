import { useNavigate } from 'react-router-dom';
import { HardHat, Wine, Key, Bluetooth, MapPin, Battery, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { useEmergency } from '../context/EmergencyContext';
import { GlassCard } from '../components/GlassCard';

export default function RiderDashboard() {
  const { state, dispatch } = useEmergency();
  const navigate = useNavigate();
  const rs = state.riderState;

  const canUnlock = rs.helmetWorn && rs.alcoholSafe && rs.deviceConnected;

  const handleUnlock = () => {
    if (canUnlock) {
      dispatch({ type: 'UPDATE_RIDER_STATE', payload: { ignitionStatus: 'UNLOCKED' } });
    }
  };

  const handleLock = () => {
    dispatch({ type: 'UPDATE_RIDER_STATE', payload: { ignitionStatus: 'LOCKED', rideActive: false } });
  };

  const handleStartRide = () => {
    if (rs.ignitionStatus === 'UNLOCKED') {
      dispatch({ type: 'UPDATE_RIDER_STATE', payload: { rideActive: true } });
      navigate('/voice-assistant');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold mb-8">Rider Safety Dashboard</h1>

      {/* ALERT BANNERS */}
      <div className="space-y-2">
        {!rs.alcoholSafe && (
          <div className="bg-critical/20 border border-critical/50 text-critical p-4 rounded-xl flex items-center gap-3">
            <AlertCircle size={24} />
            <span className="font-semibold">Alcohol detected. Riding is unsafe. Ignition locked.</span>
          </div>
        )}
        {!rs.helmetWorn && rs.alcoholSafe && (
          <div className="bg-critical/20 border border-critical/50 text-critical p-4 rounded-xl flex items-center gap-3">
            <AlertCircle size={24} />
            <span className="font-semibold">Helmet not detected. Please wear your helmet.</span>
          </div>
        )}
        {!rs.deviceConnected && rs.helmetWorn && rs.alcoholSafe && (
          <div className="bg-caution/20 border border-caution/50 text-caution p-4 rounded-xl flex items-center gap-3">
            <AlertCircle size={24} />
            <span className="font-semibold">Helmet device not connected.</span>
          </div>
        )}
        {canUnlock && rs.ignitionStatus === 'LOCKED' && (
          <div className="bg-safe/20 border border-safe/50 text-safe p-4 rounded-xl flex items-center gap-3">
            <CheckCircle2 size={24} />
            <span className="font-semibold">All safety checks passed. You may unlock the ignition.</span>
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        
        {/* LEFT PANEL: STATUS CARDS */}
        <div className="grid grid-cols-2 gap-4">
          <GlassCard variant="panel" className={`border-2 ${rs.helmetWorn ? 'border-safe' : 'border-critical'}`}>
            <div className="flex flex-col items-center text-center gap-2">
              <HardHat size={32} className={rs.helmetWorn ? 'text-safe' : 'text-critical'} />
              <div className="text-sm text-slate-400">Helmet Status</div>
              <div className={`font-bold ${rs.helmetWorn ? 'text-safe' : 'text-critical'}`}>
                {rs.helmetWorn ? 'Worn' : 'Not Worn'}
              </div>
            </div>
          </GlassCard>

          <GlassCard variant="panel" className={`border-2 ${rs.alcoholSafe ? 'border-safe' : 'border-critical'}`}>
            <div className="flex flex-col items-center text-center gap-2">
              <Wine size={32} className={rs.alcoholSafe ? 'text-safe' : 'text-critical'} />
              <div className="text-sm text-slate-400">Alcohol Status</div>
              <div className={`font-bold ${rs.alcoholSafe ? 'text-safe' : 'text-critical'}`}>
                {rs.alcoholSafe ? 'Safe' : 'High'}
              </div>
            </div>
          </GlassCard>

          <GlassCard variant="panel" className={`border-2 ${rs.ignitionStatus === 'UNLOCKED' ? 'border-safe bg-safe/10' : 'border-critical'}`}>
            <div className="flex flex-col items-center text-center gap-2">
              <Key size={32} className={rs.ignitionStatus === 'UNLOCKED' ? 'text-safe' : 'text-critical'} />
              <div className="text-sm text-slate-400">Ignition</div>
              <div className={`font-bold ${rs.ignitionStatus === 'UNLOCKED' ? 'text-safe' : 'text-critical'}`}>
                {rs.ignitionStatus}
              </div>
            </div>
          </GlassCard>

          <GlassCard variant="panel" className={`border-2 ${rs.deviceConnected ? 'border-white/20' : 'border-gray-600'}`}>
            <div className="flex flex-col items-center text-center gap-2">
              <Bluetooth size={32} className={rs.deviceConnected ? 'text-location' : 'text-gray-500'} />
              <div className="text-sm text-slate-400">Device</div>
              <div className={`font-bold ${rs.deviceConnected ? 'text-white' : 'text-gray-500'}`}>
                {rs.deviceConnected ? 'Connected' : 'Disconnected'}
              </div>
            </div>
          </GlassCard>

          <GlassCard variant="panel" className="border-white/20">
            <div className="flex flex-col items-center text-center gap-2">
              <MapPin size={32} className="text-location" />
              <div className="text-sm text-slate-400">GPS Status</div>
              <div className="font-bold text-location">Active</div>
            </div>
          </GlassCard>

          <GlassCard variant="panel" className="border-white/20">
            <div className="flex flex-col items-center text-center gap-2 w-full">
              <Battery size={32} className="text-safe" />
              <div className="text-sm text-slate-400">Battery</div>
              <div className="w-full bg-white/10 rounded-full h-2.5 mt-1">
                <div className="bg-safe h-2.5 rounded-full" style={{ width: '87%' }}></div>
              </div>
              <div className="font-bold text-safe text-xs">87%</div>
            </div>
          </GlassCard>
        </div>

        {/* RIGHT PANEL: ACTIONS & CHECKLIST */}
        <div className="space-y-6">
          <GlassCard className="space-y-6">
            <div>
              <h3 className="text-lg font-bold mb-3 text-slate-300">Simulate Helmet Device</h3>
              <div className="flex gap-3">
                <button 
                  onClick={() => dispatch({ type: 'UPDATE_RIDER_STATE', payload: { helmetWorn: true } })}
                  className={`flex-1 py-2 rounded-lg font-medium transition-colors ${rs.helmetWorn ? 'bg-safe text-bg-page' : 'bg-white/5 hover:bg-white/10 border border-white/10'}`}
                >
                  Helmet Worn
                </button>
                <button 
                  onClick={() => dispatch({ type: 'UPDATE_RIDER_STATE', payload: { helmetWorn: false } })}
                  className={`flex-1 py-2 rounded-lg font-medium transition-colors ${!rs.helmetWorn ? 'border border-critical text-critical' : 'bg-white/5 hover:bg-white/10 border border-white/10'}`}
                >
                  Helmet Removed
                </button>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-bold mb-3 text-slate-300">Simulate Alcohol Sensor</h3>
              <div className="flex gap-3">
                <button 
                  onClick={() => dispatch({ type: 'UPDATE_RIDER_STATE', payload: { alcoholSafe: true } })}
                  className={`flex-1 py-2 rounded-lg font-medium transition-colors ${rs.alcoholSafe ? 'bg-safe text-bg-page' : 'bg-white/5 hover:bg-white/10 border border-white/10'}`}
                >
                  Alcohol Safe
                </button>
                <button 
                  onClick={() => dispatch({ type: 'UPDATE_RIDER_STATE', payload: { alcoholSafe: false } })}
                  className={`flex-1 py-2 rounded-lg font-medium transition-colors ${!rs.alcoholSafe ? 'bg-critical text-white' : 'bg-white/5 hover:bg-white/10 border border-white/10'}`}
                >
                  Alcohol High
                </button>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-bold mb-3 text-slate-300">Ignition Control</h3>
              <div className="flex flex-col gap-3">
                <div className="flex gap-3">
                  <button 
                    onClick={handleUnlock}
                    disabled={!canUnlock || rs.ignitionStatus === 'UNLOCKED'}
                    className={`flex-1 py-3 rounded-lg font-bold transition-all ${canUnlock && rs.ignitionStatus === 'LOCKED' ? 'bg-safe hover:bg-green-600 text-bg-page shadow-lg' : 'bg-white/5 text-slate-500 cursor-not-allowed'}`}
                  >
                    Unlock Ignition
                  </button>
                  <button 
                    onClick={handleLock}
                    disabled={rs.ignitionStatus === 'LOCKED'}
                    className={`flex-1 py-3 rounded-lg font-bold transition-all ${rs.ignitionStatus === 'UNLOCKED' ? 'bg-white/10 hover:bg-white/20 border border-white/20 text-white' : 'bg-white/5 text-slate-500 cursor-not-allowed'}`}
                  >
                    Lock Ignition
                  </button>
                </div>
                <button 
                  onClick={handleStartRide}
                  disabled={rs.ignitionStatus === 'LOCKED'}
                  className={`w-full py-4 rounded-xl font-black text-lg transition-all ${rs.ignitionStatus === 'UNLOCKED' ? 'bg-location hover:bg-blue-600 text-white shadow-lg' : 'bg-white/5 text-slate-500 cursor-not-allowed border border-white/10'}`}
                >
                  START RIDE
                </button>
              </div>
            </div>
          </GlassCard>

          <GlassCard>
            <h3 className="text-lg font-bold mb-4">Pre-ride Safety Checklist</h3>
            <div className="space-y-3">
              {[
                { label: 'Helmet worn', checked: rs.helmetWorn },
                { label: 'Alcohol level safe', checked: rs.alcoholSafe },
                { label: 'GPS active', checked: rs.gpsActive },
                { label: 'Emergency contacts saved', checked: true },
                { label: 'Medical profile available', checked: true },
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  {item.checked ? (
                    <CheckCircle2 size={20} className="text-safe" />
                  ) : (
                    <XCircle size={20} className="text-critical" />
                  )}
                  <span className={item.checked ? 'text-slate-200' : 'text-slate-500'}>{item.label}</span>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

      </div>
    </div>
  );
}
