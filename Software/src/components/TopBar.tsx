import { useEffect, useState } from 'react';
import { MapPin, WifiOff, Siren } from 'lucide-react';
import { useEmergency } from '../context/EmergencyContext';
import { cn } from './GlassCard';

export function TopBar() {
  const [time, setTime] = useState(new Date());
  const { state } = useEmergency();

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="h-16 border-b border-white/10 bg-bg-page/80 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between px-4 md:px-6">
      <div className="flex items-center gap-4 pl-12 md:pl-0">
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <MapPin size={16} className={cn(state.riderState.gpsActive ? "text-location" : "text-caution")} />
          <span className="hidden sm:inline">GPS {state.riderState.gpsActive ? 'Active' : 'Searching'}</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {state.emergencyCase.active && (
          <div className="flex items-center gap-2 px-3 py-1 bg-critical/20 text-critical rounded-full border border-critical/30 animate-pulse-red text-sm font-bold">
            <Siren size={16} />
            <span className="hidden sm:inline">SOS ACTIVE</span>
          </div>
        )}
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <WifiOff size={16} className="text-slate-600" />
        </div>
        <div className="text-sm font-medium tabular-nums">
          {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
        </div>
      </div>
    </header>
  );
}
