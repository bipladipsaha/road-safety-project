import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: 'default' | 'panel';
  hoverEffect?: boolean;
}

export function GlassCard({
  children,
  className,
  variant = 'default',
  hoverEffect = false,
  ...props
}: GlassCardProps) {
  return (
    <div
      className={cn(
        variant === 'default' ? 'glass-card' : 'glass-panel',
        hoverEffect && 'hover:-translate-y-1 hover:shadow-lg hover:border-white/20',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
