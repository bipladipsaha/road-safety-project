import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  ShieldAlert, Home, User, Volume2, AlertTriangle, 
  Siren, Map, Users, Building2, Shield, Activity, 
  HandHelping, FileHeart, QrCode, Truck, FileText, Menu, X
} from 'lucide-react';
import { useEmergency } from '../context/EmergencyContext';
import { cn } from './GlassCard';

export function Sidebar() {
  const [isOpen, setIsOpen] = React.useState(false);
  const { state } = useEmergency();

  const links = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/rider', label: 'Rider Safety', icon: User },
    { to: '/voice-assistant', label: 'Voice Assistant', icon: Volume2 },
    { to: '/simulate-crash', label: 'Crash Simulation', icon: AlertTriangle },
    { to: '/emergency', label: 'Emergency Dashboard', icon: Siren, highlight: state.emergencyCase.active },
    { to: '/map', label: 'Map', icon: Map },
    { to: '/family', label: 'Family Dashboard', icon: Users },
    { to: '/hospital', label: 'Hospital Dashboard', icon: Building2 },
    { to: '/police', label: 'Police Dashboard', icon: Shield },
    { to: '/admin', label: 'Admin Dashboard', icon: Activity },
    { to: '/helpers', label: 'Helper Vehicles', icon: HandHelping },
    { to: '/medical-profile', label: 'Medical Profile', icon: FileHeart },
    { to: '/qr-medical-id', label: 'QR Medical ID', icon: QrCode },
    { to: '/vehicle-rescue', label: 'Vehicle Rescue', icon: Truck },
    { to: '/reports', label: 'Reports', icon: FileText },
  ];

  return (
    <>
      {/* Mobile toggle */}
      <button 
        className="md:hidden fixed top-4 left-4 z-50 p-2 bg-bg-sidebar rounded-md border border-white/10"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-40 w-64 bg-bg-sidebar border-r border-white/10 transform transition-transform duration-300 ease-in-out md:translate-x-0 overflow-y-auto no-scrollbar",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex items-center gap-3 p-6 border-b border-white/10">
          <ShieldAlert className={cn("text-critical", state.emergencyCase.active && "animate-pulse-red")} size={32} />
          <span className="font-bold text-xl tracking-tight">RoadRaksha</span>
        </div>

        <nav className="p-4 flex flex-col gap-1">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) => cn(
                  "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-sm font-medium",
                  isActive 
                    ? "bg-white/10 text-white" 
                    : "text-slate-400 hover:text-white hover:bg-white/5",
                  link.highlight && "text-critical hover:text-critical font-bold relative"
                )}
              >
                <Icon size={18} />
                {link.label}
                {link.highlight && (
                  <span className="absolute right-3 w-2 h-2 rounded-full bg-critical animate-pulse-red"></span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
