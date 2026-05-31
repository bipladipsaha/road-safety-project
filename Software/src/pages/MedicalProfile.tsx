import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileHeart, Lock, Building2, Shield, X } from 'lucide-react';
import { GlassCard } from '../components/GlassCard';
import { MOCK_RIDER } from '../data/mockData';

export default function MedicalProfile() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(MOCK_RIDER);
  const [consent, setConsent] = useState(true);
  const [showPreview, setShowPreview] = useState(false);
  const [saved, setSaved] = useState(true);
  const [toastMessage, setToastMessage] = useState('');

  // Load from local storage
  useEffect(() => {
    const savedProfile = localStorage.getItem('roadraksha_medical_profile');
    if (savedProfile) {
      setProfile(JSON.parse(savedProfile));
      setSaved(true);
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
    setSaved(false);
  };

  const calculateCompleteness = () => {
    let score = 0;
    if (profile.name) score += 20;
    if (profile.age) score += 20;
    if (profile.bloodGroup) score += 20;
    if (profile.emergencyContactPhone) score += 20;
    if (profile.allergy) score += 20;
    return score;
  };

  const handleSave = () => {
    if (!consent) {
      setToastMessage('Consent required to save profile');
      setTimeout(() => setToastMessage(''), 3000);
      return;
    }
    localStorage.setItem('roadraksha_medical_profile', JSON.stringify(profile));
    setSaved(true);
    setToastMessage('Profile saved and ready for emergency use');
    setTimeout(() => setToastMessage(''), 3000);
  };

  const completeness = calculateCompleteness();
  const completenessColor = completeness < 40 ? 'bg-critical' : completeness < 80 ? 'bg-caution' : 'bg-safe';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-bg-card border border-white/20 p-4 rounded-xl shadow-2xl animate-in slide-in-from-right">
          <p className={toastMessage.includes('required') ? 'text-critical' : 'text-safe font-semibold'}>{toastMessage}</p>
        </div>
      )}

      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-critical/20 flex items-center justify-center border border-critical/30">
            <FileHeart size={28} className="text-critical" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Emergency Medical Profile</h1>
            <p className="text-slate-400">This information will be shared with hospitals during an SOS emergency.</p>
          </div>
        </div>
        <div className={`px-4 py-2 rounded-full border ${saved ? 'bg-safe/20 border-safe/50 text-safe' : 'bg-warning/20 border-warning/50 text-warning'} font-semibold text-sm`}>
          {saved ? 'Profile Saved' : 'Unsaved Changes'}
        </div>
      </div>

      <GlassCard>
        <div className="mb-6">
          <div className="flex justify-between text-sm mb-2">
            <span>Profile Completeness</span>
            <span className="font-bold">{completeness}%</span>
          </div>
          <div className="w-full bg-white/10 rounded-full h-2">
            <div className={`h-2 rounded-full transition-all ${completenessColor}`} style={{ width: `${completeness}%` }}></div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* SECTION 1 */}
          <div className="space-y-4">
            <h3 className="text-xl font-semibold border-b border-white/10 pb-2">Personal Information</h3>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Full Name *</label>
              <input type="text" name="name" value={profile.name} onChange={handleChange} className="w-full bg-black/30 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-location" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-slate-400 mb-1">Age *</label>
                <input type="number" name="age" value={profile.age} onChange={handleChange} className="w-full bg-black/30 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-location" />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">Blood Group *</label>
                <select name="bloodGroup" value={profile.bloodGroup} onChange={handleChange} className="w-full bg-black/30 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-location appearance-none">
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'].map(bg => (
                    <option key={bg} value={bg} className="bg-bg-page">{bg}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Emergency Contact Name</label>
              <input type="text" name="emergencyContactName" value={profile.emergencyContactName} onChange={handleChange} className="w-full bg-black/30 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-location" />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Emergency Contact Phone *</label>
              <input type="text" name="emergencyContactPhone" value={profile.emergencyContactPhone} onChange={handleChange} className="w-full bg-black/30 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-location" />
              <p className="text-xs text-slate-500 mt-1">This person will be alerted first during SOS</p>
            </div>
          </div>

          {/* SECTION 2 & 3 */}
          <div className="space-y-4">
            <h3 className="text-xl font-semibold border-b border-white/10 pb-2">Medical Information</h3>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Allergies</label>
              <textarea name="allergy" value={profile.allergy} onChange={handleChange} rows={2} className="w-full bg-black/30 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-location"></textarea>
              <p className="text-xs text-slate-500 mt-1">List all known allergies, especially medications</p>
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Existing Diseases</label>
              <textarea name="existingDiseases" value={profile.existingDiseases} onChange={handleChange} rows={2} className="w-full bg-black/30 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-location"></textarea>
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Current Medicines</label>
              <input type="text" name="currentMedicines" value={profile.currentMedicines} onChange={handleChange} className="w-full bg-black/30 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-location" />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Past Surgeries / Injuries</label>
              <input type="text" name="pastSurgeries" value={profile.pastSurgeries} onChange={handleChange} className="w-full bg-black/30 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-location" />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Insurance Details (Optional)</label>
              <input type="text" name="insurance" value={profile.insurance} onChange={handleChange} className="w-full bg-black/30 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-location" placeholder="Provider & Policy Number" />
            </div>
          </div>
        </div>

        {/* CONSENT CHECKBOX */}
        <div className={`mt-8 p-6 rounded-xl border-2 ${consent ? 'border-white/20 bg-white/5' : 'border-warning/50 bg-warning/10'} flex items-start gap-4 cursor-pointer transition-colors`} onClick={() => { setConsent(!consent); setSaved(false); }}>
          <div className={`w-6 h-6 rounded border flex items-center justify-center mt-1 flex-shrink-0 ${consent ? 'bg-safe border-safe text-bg-page' : 'border-white/50 bg-transparent'}`}>
            {consent && <Shield size={16} />}
          </div>
          <div>
            <p className="font-semibold text-white">I allow RoadRaksha to share this emergency medical profile with verified hospitals only during active SOS situations.</p>
            <p className="text-sm text-slate-400 mt-1">Your data remains encrypted on your device until a critical crash is detected.</p>
          </div>
        </div>

        {/* ACTIONS */}
        <div className="mt-8 flex flex-col sm:flex-row gap-4">
          <button onClick={handleSave} className="flex-1 py-4 bg-safe hover:bg-green-600 text-bg-page font-bold rounded-xl transition-colors">
            Save Profile
          </button>
          <button onClick={() => setShowPreview(true)} className="flex-1 py-4 bg-transparent border border-location text-location hover:bg-location/10 font-bold rounded-xl transition-colors">
            Preview Hospital View
          </button>
          <button onClick={() => navigate('/qr-medical-id')} className="flex-1 py-4 bg-transparent border border-accent text-accent hover:bg-accent/10 font-bold rounded-xl transition-colors">
            Generate QR Medical ID
          </button>
        </div>
      </GlassCard>

      {/* INFO CARDS */}
      <div className="grid md:grid-cols-3 gap-4 pt-4">
        <GlassCard variant="panel" className="flex items-center gap-3 text-sm">
          <Lock size={20} className="text-slate-400" />
          <span className="text-slate-300">Shared only during SOS</span>
        </GlassCard>
        <GlassCard variant="panel" className="flex items-center gap-3 text-sm">
          <Building2 size={20} className="text-slate-400" />
          <span className="text-slate-300">Hospital dashboard only</span>
        </GlassCard>
        <GlassCard variant="panel" className="flex items-center gap-3 text-sm">
          <Shield size={20} className="text-slate-400" />
          <span className="text-slate-300">Your consent required</span>
        </GlassCard>
      </div>

      {/* PREVIEW MODAL */}
      {showPreview && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-bg-card w-full max-w-2xl rounded-2xl border border-white/20 overflow-hidden relative shadow-2xl flex flex-col my-auto max-h-[90vh]">
            <div className="p-4 bg-white/5 border-b border-white/10 flex justify-between items-center sticky top-0 backdrop-blur-md">
              <div className="flex items-center gap-2">
                <Lock size={16} className="text-slate-400" />
                <span className="text-sm font-semibold text-slate-300">Hospital Access Only - Preview</span>
              </div>
              <button onClick={() => setShowPreview(false)} className="p-1 hover:bg-white/10 rounded-lg transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 md:p-8 overflow-y-auto space-y-6">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-3xl font-bold">{profile.name}</h2>
                  <p className="text-slate-400">{profile.age} years old</p>
                </div>
                <div className="px-4 py-2 bg-critical text-white text-2xl font-black rounded-xl shadow-lg border border-red-400">
                  {profile.bloodGroup}
                </div>
              </div>

              {profile.allergy && profile.allergy.toLowerCase() !== 'none' && (
                <div className="p-4 bg-critical/20 border-2 border-critical text-critical rounded-xl">
                  <div className="flex items-center gap-2 font-bold mb-1">
                    <Shield size={20} />
                    ALLERGY ALERT
                  </div>
                  <p>{profile.allergy}</p>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-sm text-slate-500 mb-1">Emergency Contact</h4>
                  <p className="font-medium text-lg">{profile.emergencyContactName}</p>
                  <p className="text-slate-300">{profile.emergencyContactPhone}</p>
                </div>
                <div>
                  <h4 className="text-sm text-slate-500 mb-1">Existing Diseases</h4>
                  <p className="font-medium">{profile.existingDiseases || 'None'}</p>
                </div>
                <div>
                  <h4 className="text-sm text-slate-500 mb-1">Current Medicines</h4>
                  <p className="font-medium">{profile.currentMedicines || 'None'}</p>
                </div>
                <div>
                  <h4 className="text-sm text-slate-500 mb-1">Past Surgeries / Injuries</h4>
                  <p className="font-medium">{profile.pastSurgeries || 'None'}</p>
                </div>
              </div>
              
              <div className="pt-4 border-t border-white/10">
                <h4 className="text-sm text-slate-500 mb-1">Insurance</h4>
                <p className="font-medium">{profile.insurance || 'Not provided'}</p>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
