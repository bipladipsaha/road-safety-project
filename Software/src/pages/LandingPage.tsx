import { useNavigate } from 'react-router-dom';
import { Shield, Activity, Siren, HardHat, Lock, Volume2, AlertTriangle, Zap, MapPin, Hospital, Clock } from 'lucide-react';
import { GlassCard } from '../components/GlassCard';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="max-w-6xl mx-auto space-y-24 py-12 px-4">
      
      {/* HERO SECTION */}
      <section className="text-center space-y-8 relative">
        {/* Animated background hint (using simple CSS approach inline) */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(239,68,68,0.1)_0,transparent_50%)] -z-10" />
        
        <div className="flex justify-center">
          <div className="relative">
            <div className="absolute inset-0 animate-pulse-red rounded-full" />
            <Shield className="w-24 h-24 text-critical relative z-10" strokeWidth={1.5} />
          </div>
        </div>

        <div className="space-y-4">
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white drop-shadow-lg">
            RoadRaksha
          </h1>
          <p className="text-xl md:text-2xl text-slate-400 font-medium">
            Smart Helmet AutoSOS & Golden Hour Emergency Dispatch System
          </p>
        </div>

        <div className="inline-block px-6 py-2 rounded-full border border-critical/50 bg-critical/10 text-critical font-semibold uppercase tracking-wider text-sm shadow-[0_0_15px_rgba(239,68,68,0.5)]">
          Prevent. Detect. Alert. Save the Golden Hour.
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
          <button 
            onClick={() => navigate('/emergency')}
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-critical hover:bg-red-600 text-white font-bold text-lg shadow-lg hover:shadow-critical/50 transition-all animate-pulse-red"
          >
            Open Emergency Dashboard
          </button>
          <button 
            onClick={() => navigate('/rider')}
            className="w-full sm:w-auto px-8 py-4 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 text-white font-bold text-lg transition-all"
          >
            Start Demo Ride
          </button>
        </div>
        
        <div className="flex items-center justify-center gap-6 pt-4 text-sm text-slate-400">
          <button onClick={() => navigate('/hospital')} className="hover:text-white transition-colors underline underline-offset-4">View Hospital Dashboard</button>
          <button onClick={() => navigate('/police')} className="hover:text-white transition-colors underline underline-offset-4">View Police Dashboard</button>
        </div>
      </section>

      {/* THREE CORE PILLARS SECTION */}
      <section className="grid md:grid-cols-3 gap-6">
        <GlassCard hoverEffect className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 rounded-full bg-safe/20 flex items-center justify-center border border-safe/30">
            <Shield className="w-8 h-8 text-safe" />
          </div>
          <h3 className="text-xl font-bold">Prevent Unsafe Riding</h3>
          <p className="text-slate-400">Helmet detection + alcohol ignition lock blocks unsafe rides before they start.</p>
        </GlassCard>

        <GlassCard hoverEffect className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 rounded-full bg-warning/20 flex items-center justify-center border border-warning/30">
            <Activity className="w-8 h-8 text-warning" />
          </div>
          <h3 className="text-xl font-bold">Auto Crash Detection</h3>
          <p className="text-slate-400">Helmet sensors detect impact, tilt, and no-movement within milliseconds.</p>
        </GlassCard>

        <GlassCard hoverEffect className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 rounded-full bg-critical/20 flex items-center justify-center border border-critical/30">
            <Siren className="w-8 h-8 text-critical" />
          </div>
          <h3 className="text-xl font-bold">3-Second AutoSOS</h3>
          <p className="text-slate-400">Emergency alert sent to family, hospital, police, and patrol in under 3 seconds.</p>
        </GlassCard>
      </section>

      {/* FEATURE HIGHLIGHTS SECTION */}
      <section className="space-y-10">
        <h2 className="text-3xl font-bold text-center">Everything your helmet does for you</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: HardHat, title: "Helmet Worn Detection", color: "text-safe", border: "border-safe/20" },
            { icon: Lock, title: "Alcohol Ignition Lock", color: "text-critical", border: "border-critical/20" },
            { icon: Volume2, title: "Road Voice Assistant", color: "text-location", border: "border-location/20" },
            { icon: AlertTriangle, title: "Crash Detection", color: "text-warning", border: "border-warning/20" },
            { icon: Zap, title: "3-Second AutoSOS", color: "text-critical", border: "border-critical/20" },
            { icon: MapPin, title: "GPS Emergency Location", color: "text-location", border: "border-location/20" },
            { icon: Hospital, title: "Hospital & Police Alert", color: "text-accent", border: "border-accent/20" },
            { icon: Clock, title: "Golden Hour Timer", color: "text-caution", border: "border-caution/20" },
          ].map((feat, idx) => (
            <GlassCard key={idx} variant="panel" className={`border-t-2 ${feat.border} flex flex-col items-center text-center gap-3`}>
              <feat.icon className={`w-8 h-8 ${feat.color}`} />
              <h4 className="font-semibold text-sm leading-tight">{feat.title}</h4>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section className="space-y-10">
        <h2 className="text-3xl font-bold text-center">From crash to care in under 3 seconds</h2>
        <div className="flex flex-col md:flex-row justify-between items-center md:items-start gap-8 md:gap-4 relative">
          <div className="hidden md:block absolute top-1/2 left-0 right-0 h-1 bg-white/10 -translate-y-1/2 z-0" />
          
          {[
            { step: 1, title: "Crash Detected", desc: "Sensors analyze impact", icon: Activity, color: "text-critical", bg: "bg-critical/20" },
            { step: 2, title: "AutoSOS Sent", desc: "Alert dispatched instantly", icon: Zap, color: "text-warning", bg: "bg-warning/20" },
            { step: 3, title: "Responders Alerted", desc: "Hospital, Police, Family", icon: Siren, color: "text-caution", bg: "bg-caution/20" },
            { step: 4, title: "Golden Hour Starts", desc: "Medical profile shared", icon: Clock, color: "text-safe", bg: "bg-safe/20" },
          ].map((s) => (
            <div key={s.step} className="relative z-10 flex flex-col items-center text-center gap-4 w-full max-w-[200px]">
              <div className={`w-16 h-16 rounded-full ${s.bg} flex items-center justify-center border-4 border-bg-page`}>
                <s.icon className={`w-8 h-8 ${s.color}`} />
              </div>
              <div>
                <h4 className="font-bold text-lg">Step {s.step}</h4>
                <p className="text-white font-medium">{s.title}</p>
                <p className="text-xs text-slate-400 mt-1">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* STATS BAR SECTION */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { stat: "3 sec", label: "AutoSOS trigger time" },
          { stat: "60 min", label: "Golden hour window" },
          { stat: "8+", label: "Responder types alerted" },
          { stat: "100%", label: "Helmet-first safety" },
        ].map((s, i) => (
          <GlassCard key={i} className="text-center py-8">
            <div className="text-4xl font-black text-white mb-2">{s.stat}</div>
            <div className="text-sm text-slate-400">{s.label}</div>
          </GlassCard>
        ))}
      </section>

      {/* FOOTER */}
      <footer className="pt-12 pb-8 border-t border-white/10 text-center space-y-4">
        <p className="font-bold text-lg text-slate-300">RoadRaksha — Built for RoadSoS Hackathon</p>
        <p className="text-xs text-slate-500 max-w-xl mx-auto">
          Privacy Note: Medical data is encrypted and shared only with verified hospital dashboards during an active SOS emergency.
        </p>
      </footer>
    </div>
  );
}
