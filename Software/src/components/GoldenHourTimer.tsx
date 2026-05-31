import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { useEmergency } from '../context/EmergencyContext';

interface GoldenHourTimerProps {
  className?: string;
}

export function GoldenHourTimer({ className }: GoldenHourTimerProps) {
  const { state } = useEmergency();
  const [timeLeft, setTimeLeft] = useState(3600); // 60 minutes in seconds

  useEffect(() => {
    if (!state.emergencyCase.active || !state.emergencyCase.goldenHourStart) {
      setTimeLeft(3600);
      return;
    }

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const start = state.emergencyCase.goldenHourStart!.getTime();
      const elapsed = Math.floor((now - start) / 1000);
      
      const newTimeLeft = Math.max(0, 3600 - elapsed);
      setTimeLeft(newTimeLeft);
      
      if (newTimeLeft === 0) {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [state.emergencyCase.active, state.emergencyCase.goldenHourStart]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  let colorClass = 'text-safe';
  let pulseClass = '';
  
  if (timeLeft <= 600) { // < 10 mins
    colorClass = 'text-critical';
    pulseClass = 'animate-pulse-red';
  } else if (timeLeft <= 1200) { // < 20 mins
    colorClass = 'text-critical';
  } else if (timeLeft <= 2400) { // < 40 mins
    colorClass = 'text-warning';
  }

  return (
    <div className={`flex flex-col items-center justify-center p-6 rounded-2xl border-2 ${colorClass.replace('text-', 'border-')}/30 bg-white/5 ${pulseClass} ${className}`}>
      <div className="flex items-center gap-2 mb-2">
        <Clock className={colorClass} size={24} />
        <span className="text-sm font-semibold text-slate-300">Golden Hour Remaining</span>
      </div>
      <div className={`text-6xl font-black tabular-nums tracking-tighter ${colorClass}`}>
        {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
      </div>
      {timeLeft <= 600 && (
        <div className="mt-2 text-critical font-bold uppercase tracking-wider text-sm animate-pulse">
          CRITICAL WINDOW
        </div>
      )}
    </div>
  );
}
