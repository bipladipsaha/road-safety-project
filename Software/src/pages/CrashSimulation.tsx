import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, RotateCcw, Move, AlertTriangle, User, Siren, Phone, X } from 'lucide-react';
import { GlassCard } from '../components/GlassCard';
import { useEmergency } from '../context/EmergencyContext';
import type { Severity, RiderResponse } from '../context/EmergencyContext';
import { SeverityBadge } from '../components/SeverityBadge';

export default function CrashSimulation() {
  const { state, dispatch } = useEmergency();
  const navigate = useNavigate();

  // Sensor State
  const [impactLevel, setImpactLevel] = useState<'None' | 'LOW' | 'MEDIUM' | 'HIGH'>('None');
  const [tiltAngle, setTiltAngle] = useState('0°');
  const [movement, setMovement] = useState<'Normal' | 'Reduced' | 'None'>('Normal');
  const [severity, setSeverity] = useState<Severity>('None');
  const [riderResponse, setRiderResponse] = useState<RiderResponse>('Normal');
  const [sosStatus, setSosStatus] = useState<'Inactive' | 'Countdown' | 'Sent'>('Inactive');

  // Timers
  const [countdown10, setCountdown10] = useState<number | null>(null);
  const [countdown3, setCountdown3] = useState<number | null>(null);
  const [bannerMsg, setBannerMsg] = useState('');

  const triggerSOS = (triggeredSeverity: Severity, impact: string, isFall: boolean, noMove: boolean, rResponse: RiderResponse) => {
    dispatch({
      type: 'TRIGGER_SOS',
      payload: {
        severity: triggeredSeverity,
        impactLevel: impact,
        fallDetected: isFall,
        noMovement: noMove,
        riderResponse: rResponse,
      }
    });
    setSosStatus('Sent');
    setTimeout(() => {
      navigate('/emergency');
    }, 1000);
  };

  // Handle 10s Medium Fall Countdown
  useEffect(() => {
    if (countdown10 !== null && countdown10 > 0) {
      const timer = setTimeout(() => setCountdown10(countdown10 - 1), 1000);
      return () => clearTimeout(timer);
    } else if (countdown10 === 0) {
      triggerSOS('Medium', 'MEDIUM', true, false, 'No Response');
      setCountdown10(null);
    }
  }, [countdown10]);

  // Handle 3s Critical Crash Countdown
  useEffect(() => {
    if (countdown3 !== null && countdown3 > 0) {
      const timer = setTimeout(() => setCountdown3(countdown3 - 1), 1000);
      return () => clearTimeout(timer);
    } else if (countdown3 === 0) {
      triggerSOS('Critical', 'HIGH', true, true, 'No Response');
    }
  }, [countdown3]);

  const handleMinorJerk = () => {
    setImpactLevel('LOW');
    setTiltAngle('15°');
    setMovement('Normal');
    setSeverity('Low');
    setRiderResponse('Normal');
    setBannerMsg('Minor jerk detected. Monitoring rider...');
    setSosStatus('Inactive');
    setCountdown10(null);
  };

  const handleMediumFall = () => {
    setImpactLevel('MEDIUM');
    setTiltAngle('45°');
    setMovement('Reduced');
    setSeverity('Medium');
    setRiderResponse('No Response');
    setBannerMsg('Medium fall detected. Auto-cancelling in 10 seconds...');
    setSosStatus('Countdown');
    setCountdown10(10);
  };

  const handleCriticalCrash = () => {
    setImpactLevel('HIGH');
    setTiltAngle('90°');
    setMovement('None');
    setSeverity('Critical');
    setRiderResponse('No Response');
    setSosStatus('Countdown');
    setCountdown3(3);
  };

  const handleCancel = () => {
    setCountdown10(null);
    setCountdown3(null);
    setSosStatus('Inactive');
    setRiderResponse('Cancelled');
    setBannerMsg('Alert Cancelled by rider.');
  };

  const handleManualSOS = () => {
    setImpactLevel('None');
    setTiltAngle('0°');
    setMovement('Normal');
    setSeverity('Critical');
    setRiderResponse('Manual SOS');
    triggerSOS('Critical', 'Manual', false, false, 'Manual SOS');
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      
      {/* FULLSCREEN CRITICAL OVERLAY */}
      {countdown3 !== null && (
        <div className="fixed inset-0 bg-critical/95 backdrop-blur-md z-50 flex flex-col items-center justify-center text-white">
          <Siren size={80} className="animate-pulse mb-6 text-white" />
          <h1 className="text-5xl md:text-7xl font-black mb-4 tracking-wider text-center">CRITICAL CRASH</h1>
          <p className="text-2xl mb-12">AutoSOS activating...</p>
          
          <div className="relative w-48 h-48 flex items-center justify-center">
            <svg className="absolute inset-0 w-full h-full transform -rotate-90">
              <circle cx="96" cy="96" r="88" className="stroke-white/20" strokeWidth="12" fill="none" />
              <circle 
                cx="96" cy="96" r="88" 
                className="stroke-white transition-all duration-1000 ease-linear" 
                strokeWidth="12" fill="none" 
                strokeDasharray="553" 
                strokeDashoffset={553 - (553 * countdown3) / 3} 
              />
            </svg>
            <span className="text-8xl font-black">{countdown3}</span>
          </div>

          <p className="mt-12 text-white/70">Hold Cancel to stop</p>
          <button 
            onClick={handleCancel}
            className="mt-6 px-12 py-4 bg-white/20 hover:bg-white/30 border-2 border-white rounded-full font-bold text-xl transition-all"
          >
            CANCEL AUTOSOS
          </button>
        </div>
      )}

      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 rounded-full bg-warning/20 flex items-center justify-center border border-warning/30">
          <AlertTriangle size={24} className="text-warning" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Accident Simulation</h1>
          <p className="text-slate-400">Gateway to the emergency flow. Simulate helmet crash detection logic.</p>
        </div>
      </div>

      {/* SENSOR DATA CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <GlassCard variant="panel" className="flex items-center gap-4">
          <div className={`p-3 rounded-xl ${impactLevel === 'HIGH' ? 'bg-critical/20 text-critical' : impactLevel === 'MEDIUM' ? 'bg-warning/20 text-warning' : impactLevel === 'LOW' ? 'bg-caution/20 text-caution' : 'bg-white/5 text-slate-400'}`}>
            <Activity size={24} />
          </div>
          <div>
            <div className="text-xs text-slate-400">Impact Level</div>
            <div className="font-bold text-lg">{impactLevel}</div>
          </div>
        </GlassCard>

        <GlassCard variant="panel" className="flex items-center gap-4">
          <div className={`p-3 rounded-xl ${tiltAngle === '90°' ? 'bg-critical/20 text-critical' : tiltAngle === '45°' ? 'bg-warning/20 text-warning' : tiltAngle === '15°' ? 'bg-caution/20 text-caution' : 'bg-safe/20 text-safe'}`}>
            <RotateCcw size={24} />
          </div>
          <div>
            <div className="text-xs text-slate-400">Tilt Angle</div>
            <div className="font-bold text-lg">{tiltAngle}</div>
          </div>
        </GlassCard>

        <GlassCard variant="panel" className="flex items-center gap-4">
          <div className={`p-3 rounded-xl ${movement === 'None' ? 'bg-critical/20 text-critical' : movement === 'Reduced' ? 'bg-warning/20 text-warning' : 'bg-safe/20 text-safe'}`}>
            <Move size={24} />
          </div>
          <div>
            <div className="text-xs text-slate-400">Movement</div>
            <div className="font-bold text-lg">{movement}</div>
          </div>
        </GlassCard>

        <GlassCard variant="panel" className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-white/5 text-slate-300">
            <AlertTriangle size={24} />
          </div>
          <div>
            <div className="text-xs text-slate-400 mb-1">Crash Severity</div>
            <SeverityBadge severity={severity} />
          </div>
        </GlassCard>

        <GlassCard variant="panel" className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-white/5 text-slate-300">
            <User size={24} />
          </div>
          <div>
            <div className="text-xs text-slate-400">Rider Response</div>
            <div className="font-bold text-sm text-white">{riderResponse}</div>
          </div>
        </GlassCard>

        <GlassCard variant="panel" className="flex items-center gap-4">
          <div className={`p-3 rounded-xl ${sosStatus === 'Sent' ? 'bg-critical/20 text-critical' : sosStatus === 'Countdown' ? 'bg-warning/20 text-warning animate-pulse' : 'bg-white/5 text-slate-400'}`}>
            <Siren size={24} />
          </div>
          <div>
            <div className="text-xs text-slate-400">SOS Status</div>
            <div className="font-bold text-lg">{sosStatus}</div>
          </div>
        </GlassCard>
      </div>

      {/* 10s COUNTDOWN BANNER */}
      {countdown10 !== null && (
        <div className="bg-warning/20 border border-warning/50 rounded-xl p-6 text-center shadow-[0_0_20px_rgba(249,115,22,0.2)]">
          <h3 className="text-warning font-bold text-xl mb-4">Auto-cancelling in {countdown10} seconds...</h3>
          <div className="w-full bg-black/50 rounded-full h-4 mb-6 overflow-hidden">
            <div className="bg-warning h-full transition-all duration-1000 ease-linear" style={{ width: `${(countdown10 / 10) * 100}%` }}></div>
          </div>
          <button 
            onClick={handleCancel}
            className="px-8 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg font-bold flex items-center justify-center gap-2 mx-auto"
          >
            <X size={20} /> Cancel False Alert
          </button>
        </div>
      )}

      {/* GENERAL BANNER */}
      {bannerMsg && countdown10 === null && countdown3 === null && (
        <div className="bg-white/5 border border-white/10 p-4 rounded-xl text-center text-slate-300">
          {bannerMsg}
        </div>
      )}

      {/* SIMULATION BUTTONS */}
      <GlassCard>
        <h2 className="text-xl font-bold mb-6">Trigger Crash Simulation</h2>
        <div className="grid md:grid-cols-2 gap-4">
          
          <button 
            onClick={handleMinorJerk}
            className="p-6 rounded-xl border border-caution/50 hover:bg-caution/10 flex flex-col items-center gap-3 transition-colors"
          >
            <AlertTriangle className="text-caution w-8 h-8" />
            <span className="font-bold text-caution">Simulate Minor Jerk</span>
          </button>

          <button 
            onClick={handleMediumFall}
            className="p-6 rounded-xl border border-warning/50 hover:bg-warning/10 flex flex-col items-center gap-3 transition-colors"
          >
            <Activity className="text-warning w-8 h-8" />
            <span className="font-bold text-warning">Simulate Medium Fall</span>
          </button>

          <button 
            onClick={handleCriticalCrash}
            className="p-8 rounded-2xl bg-critical hover:bg-red-600 text-white flex flex-col items-center gap-4 transition-all shadow-[0_0_20px_rgba(239,68,68,0.4)] hover:shadow-[0_0_30px_rgba(239,68,68,0.6)] md:col-span-2"
          >
            <Siren className="w-12 h-12" />
            <div className="text-center">
              <span className="font-black text-2xl block mb-1">Simulate Critical Crash</span>
              <span className="text-red-200 text-sm">Triggers 3-second AutoSOS countdown</span>
            </div>
          </button>

          <button 
            onClick={handleManualSOS}
            className="p-4 rounded-xl bg-critical border border-red-400 hover:bg-red-600 text-white flex items-center justify-center gap-3 transition-colors md:col-span-2 mt-4"
          >
            <Phone size={20} />
            <span className="font-bold">Manual SOS (Instant)</span>
          </button>

        </div>
      </GlassCard>

    </div>
  );
}
