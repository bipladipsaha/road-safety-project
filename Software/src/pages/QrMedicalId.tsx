import { useEffect, useState } from 'react';
import { Shield, Phone, TriangleAlert, Lock } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useEmergency } from '../context/EmergencyContext';
import { GlassCard } from '../components/GlassCard';
import { MOCK_RIDER } from '../data/mockData';

export default function QrMedicalId() {
  const { state } = useEmergency();
  const [profile, setProfile] = useState(MOCK_RIDER);

  useEffect(() => {
    const savedProfile = localStorage.getItem('roadraksha_medical_profile');
    if (savedProfile) {
      setProfile(JSON.parse(savedProfile));
    }
  }, []);

  const qrValue = JSON.stringify({
    id: "RR-2024-027",
    name: profile.name.split(' ')[0], // First name only for privacy
    blood: profile.bloodGroup,
    allergy: profile.allergy,
    contact: profile.emergencyContactPhone
  });

  return (
    <div className="max-w-md mx-auto space-y-6 pt-4 pb-12">
      
      {/* HEADER */}
      <div className="text-center space-y-2">
        <div className="flex justify-center">
          <Shield className="w-12 h-12 text-critical" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">RoadRaksha<br/>Emergency ID</h1>
        <p className="text-sm text-slate-400">Scanned from rider's helmet</p>
      </div>

      {/* QR CODE DISPLAY */}
      <GlassCard className="flex flex-col items-center justify-center p-8 space-y-4">
        <div className="bg-white p-4 rounded-xl">
          <QRCodeSVG value={qrValue} size={200} level="H" />
        </div>
        <p className="text-xs text-slate-400 text-center">This QR is printed on the rider's helmet</p>
        <button className="px-6 py-2 rounded-full border border-white/20 text-sm font-medium hover:bg-white/10 transition-colors">
          Download QR
        </button>
      </GlassCard>

      {/* LIMITED EMERGENCY INFO CARD */}
      <div className="space-y-4">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-6">
          
          <div className="text-center">
            <h2 className="text-4xl font-black uppercase tracking-wider">{profile.name.split(' ')[0]}</h2>
            <p className="text-slate-400 text-sm">Rider ID: RR-2024-027</p>
          </div>

          <div className="text-center py-4 border-y border-white/10">
            <div className="inline-block px-8 py-2 bg-critical text-white text-5xl font-black rounded-2xl shadow-lg border-2 border-red-400 mb-2">
              {profile.bloodGroup}
            </div>
            <p className="text-xs text-slate-400 uppercase tracking-widest">Blood Group — Critical for transfusion</p>
          </div>

          {profile.allergy && profile.allergy.toLowerCase() !== 'none' && (
            <div className="p-4 bg-critical/20 border-2 border-critical text-critical rounded-xl text-center">
              <div className="flex items-center justify-center gap-2 font-bold mb-1">
                <TriangleAlert size={20} />
                ALLERGY: {profile.allergy.toUpperCase()}
              </div>
              <p className="text-sm">Do NOT administer {profile.allergy} or related antibiotics</p>
            </div>
          )}

          <div className="flex flex-col items-center text-center gap-2">
            <div className="w-10 h-10 rounded-full bg-location/20 flex items-center justify-center border border-location/30">
              <Phone size={20} className="text-location" />
            </div>
            <div>
              <p className="font-semibold text-lg">{profile.emergencyContactName}</p>
              <a href={`tel:${profile.emergencyContactPhone.replace(/\D/g, '')}`} className="text-location font-bold text-xl hover:underline">
                {profile.emergencyContactPhone}
              </a>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10">
            {state.emergencyCase.active ? (
              <div className="bg-critical/20 border border-critical text-critical p-3 rounded-lg text-center font-bold animate-pulse-red text-sm">
                SOS ACTIVE — Emergency services alerted
              </div>
            ) : (
              <div className="bg-white/5 border border-white/10 text-slate-400 p-3 rounded-lg text-center font-semibold text-sm">
                No active emergency
              </div>
            )}
          </div>

          <div className="bg-caution/10 border border-caution/30 p-4 rounded-xl text-sm text-slate-300 text-center">
            If this rider is injured, call 112 immediately. Emergency services have been automatically notified. Do not move the rider unless in immediate danger.
          </div>
        </div>

        {/* EMERGENCY ACTION BUTTONS */}
        <div className="space-y-3">
          <a href="tel:112" className="flex items-center justify-center gap-3 w-full py-4 bg-critical hover:bg-red-600 text-white font-black text-lg rounded-xl transition-colors shadow-lg">
            <Phone size={24} />
            Call Emergency — 112
          </a>
          <a href="tel:108" className="flex items-center justify-center w-full py-3 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold rounded-xl transition-colors">
            Call Ambulance — 108
          </a>
        </div>
      </div>

      {/* PRIVACY NOTE */}
      <div className="pt-6 text-center space-y-2 opacity-60">
        <Lock className="w-5 h-5 mx-auto text-slate-500" />
        <p className="text-xs text-slate-400">
          Full medical profile is shared only with verified hospital dashboards during active SOS emergencies.
        </p>
        <p className="text-xs text-slate-500 font-medium">Powered by RoadRaksha — RoadSoS Hackathon</p>
      </div>

    </div>
  );
}
