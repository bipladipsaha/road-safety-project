import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import RiderDashboard from './pages/RiderDashboard';
import VoiceAssistant from './pages/VoiceAssistant';
import CrashSimulation from './pages/CrashSimulation';
import EmergencyDashboard from './pages/EmergencyDashboard';
import MapEmergency from './pages/MapEmergency';
import FamilyDashboard from './pages/FamilyDashboard';
import HospitalDashboard from './pages/HospitalDashboard';
import PoliceDashboard from './pages/PoliceDashboard';
import AdminDashboard from './pages/AdminDashboard';
import HelpersAlert from './pages/HelpersAlert';
import MedicalProfile from './pages/MedicalProfile';
import QrMedicalId from './pages/QrMedicalId';
import VehicleRescue from './pages/VehicleRescue';
import Reports from './pages/Reports';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<LandingPage />} />
          <Route path="rider" element={<RiderDashboard />} />
          <Route path="voice-assistant" element={<VoiceAssistant />} />
          <Route path="simulate-crash" element={<CrashSimulation />} />
          <Route path="emergency" element={<EmergencyDashboard />} />
          <Route path="map" element={<MapEmergency />} />
          <Route path="family" element={<FamilyDashboard />} />
          <Route path="hospital" element={<HospitalDashboard />} />
          <Route path="police" element={<PoliceDashboard />} />
          <Route path="admin" element={<AdminDashboard />} />
          <Route path="helpers" element={<HelpersAlert />} />
          <Route path="medical-profile" element={<MedicalProfile />} />
          <Route path="qr-medical-id" element={<QrMedicalId />} />
          <Route path="vehicle-rescue" element={<VehicleRescue />} />
          <Route path="reports" element={<Reports />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
