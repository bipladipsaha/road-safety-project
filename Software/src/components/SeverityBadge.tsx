import { cn } from './GlassCard';
import type { Severity } from '../context/EmergencyContext';

interface SeverityBadgeProps {
  severity: Severity;
  className?: string;
}

export function SeverityBadge({ severity, className }: SeverityBadgeProps) {
  const styles = {
    'None': 'bg-gray-500/20 text-gray-400 border-gray-500/30',
    'Low': 'bg-caution/20 text-caution border-caution/30',
    'Medium': 'bg-warning/20 text-warning border-warning/30',
    'Critical': 'bg-critical/20 text-critical border-critical/30 font-bold',
  };

  return (
    <span className={cn(
      "px-3 py-1 text-xs uppercase tracking-wider rounded-full border inline-block",
      styles[severity],
      className
    )}>
      {severity}
    </span>
  );
}
