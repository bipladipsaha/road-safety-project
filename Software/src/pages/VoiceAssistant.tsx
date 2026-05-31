import React, { useState, useEffect, useRef } from 'react';
import { Volume2, Play, Square, MapPin, Navigation, Car, AlertTriangle, Zap, Goal } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { GlassCard } from '../components/GlassCard';
import { useEmergency } from '../context/EmergencyContext';

// Icons
const riderIcon = L.divIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color: #3B82F6; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 15px #3B82F6;"></div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

const destIcon = L.divIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color: #10B981; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white;"></div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

// A small component to auto-pan the map to the rider
function MapPanner({ position }: { position: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.panTo(position, { animate: true, duration: 1 });
  }, [position, map]);
  return null;
}

// Mock route in Kolkata (simplified)
const MOCK_ROUTE = [
  { lat: 22.5726, lng: 88.3639, text: "Route started. Continue straight for 500 meters.", speed: 40 },
  { lat: 22.5735, lng: 88.3639, text: null, speed: 40 },
  { lat: 22.5745, lng: 88.3639, text: "Speed limit is 40 kilometres per hour.", speed: 40 },
  { lat: 22.5755, lng: 88.3639, text: null, speed: 40 },
  { lat: 22.5765, lng: 88.3639, text: "In 200 meters, turn left onto Park Street.", speed: 40 },
  { lat: 22.5765, lng: 88.3630, text: null, speed: 30 },
  { lat: 22.5765, lng: 88.3620, text: "Heavy traffic ahead. Ride carefully.", speed: 20 },
  { lat: 22.5765, lng: 88.3610, text: null, speed: 20 },
  { lat: 22.5765, lng: 88.3600, text: "You are overspeeding. Please slow down.", speed: 55, isWarning: true },
  { lat: 22.5765, lng: 88.3590, text: null, speed: 40 },
  { lat: 22.5755, lng: 88.3590, text: "Accident-prone zone ahead. Reduce speed.", speed: 30, isWarning: true },
  { lat: 22.5745, lng: 88.3590, text: null, speed: 30 },
  { lat: 22.5735, lng: 88.3590, text: "You have reached your destination.", speed: 0 },
];

export default function VoiceAssistant() {
  const { state, dispatch } = useEmergency();
  
  const [isSimulating, setIsSimulating] = useState(false);
  const [routeIndex, setRouteIndex] = useState(0);
  const [currentSpeech, setCurrentSpeech] = useState<string | null>(null);
  
  const currentPosition = MOCK_ROUTE[routeIndex];
  const polylinePositions: [number, number][] = MOCK_ROUTE.map(p => [p.lat, p.lng]);

  const speak = (text: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    
    utterance.onstart = () => setCurrentSpeech(text);
    utterance.onend = () => setCurrentSpeech(null);

    window.speechSynthesis.speak(utterance);
  };

  const startSimulation = () => {
    if (state.riderState.ignitionStatus !== 'UNLOCKED') {
      alert("Ignition is locked! Please unlock it from the Rider Dashboard first.");
      return;
    }
    
    setIsSimulating(true);
    setRouteIndex(0);
    dispatch({ type: 'UPDATE_RIDER_STATE', payload: { rideActive: true } });
    
    // Speak first instruction immediately
    if (MOCK_ROUTE[0].text) {
      speak(MOCK_ROUTE[0].text);
    }
  };

  const stopSimulation = () => {
    setIsSimulating(false);
    window.speechSynthesis.cancel();
    setCurrentSpeech(null);
    dispatch({ type: 'UPDATE_RIDER_STATE', payload: { rideActive: false } });
  };

  // Handle automatic movement
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    
    if (isSimulating && routeIndex < MOCK_ROUTE.length - 1) {
      timer = setTimeout(() => {
        const nextIndex = routeIndex + 1;
        setRouteIndex(nextIndex);
        
        const nextPoint = MOCK_ROUTE[nextIndex];
        if (nextPoint.text) {
          speak(nextPoint.text);
        }
        
        if (nextIndex === MOCK_ROUTE.length - 1) {
          // Reached destination
          setIsSimulating(false);
          dispatch({ type: 'UPDATE_RIDER_STATE', payload: { rideActive: false } });
        }
      }, 3000); // Move every 3 seconds
    }

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [isSimulating, routeIndex]);

  // Clean up speech synthesis on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-6 flex flex-col h-[calc(100vh-6rem)] relative">
      
      {/* HEADER & CONTROLS */}
      <GlassCard className="flex flex-col md:flex-row items-center justify-between gap-4 z-10 shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-location/20 flex items-center justify-center border border-location/30">
            <Volume2 size={24} className="text-location" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Voice Assistant Navigation</h1>
            <p className="text-slate-400 text-sm">Simulated Google Maps-like voice guidance</p>
          </div>
        </div>

        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="flex-1 md:w-64 bg-black/40 border border-white/10 rounded-lg p-2 flex items-center gap-2">
            <MapPin size={16} className="text-location" />
            <div className="text-sm">
              <div className="text-xs text-slate-500">Destination</div>
              <div className="font-semibold truncate">Park Street, Kolkata</div>
            </div>
          </div>
          
          {!isSimulating ? (
            <button 
              onClick={startSimulation}
              className="px-6 py-3 bg-safe hover:bg-green-600 text-bg-page font-bold rounded-xl flex items-center gap-2 transition-all shadow-lg shrink-0"
            >
              <Play size={18} /> Start Ride
            </button>
          ) : (
            <button 
              onClick={stopSimulation}
              className="px-6 py-3 bg-critical/20 border border-critical/50 hover:bg-critical/30 text-critical font-bold rounded-xl flex items-center gap-2 transition-all shrink-0"
            >
              <Square size={18} /> Stop
            </button>
          )}
        </div>
      </GlassCard>

      {/* MAP CONTAINER */}
      <div className="flex-1 relative rounded-2xl overflow-hidden border-2 border-white/10 z-0 shadow-xl">
        <MapContainer 
          center={[MOCK_ROUTE[0].lat, MOCK_ROUTE[0].lng]} 
          zoom={16} 
          className="w-full h-full"
          zoomControl={false}
        >
          <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
          
          {/* Route line */}
          <Polyline positions={polylinePositions} pathOptions={{ color: '#3B82F6', weight: 6, opacity: 0.6 }} />
          
          {/* Destination Marker */}
          <Marker position={[MOCK_ROUTE[MOCK_ROUTE.length - 1].lat, MOCK_ROUTE[MOCK_ROUTE.length - 1].lng]} icon={destIcon}>
            <Popup>Destination: Park Street</Popup>
          </Marker>

          {/* Simulated Rider Marker */}
          <Marker position={[currentPosition.lat, currentPosition.lng]} icon={riderIcon}>
            <Popup>Current Location</Popup>
          </Marker>

          {/* Auto-pan map to rider */}
          {isSimulating && <MapPanner position={[currentPosition.lat, currentPosition.lng]} />}
        </MapContainer>

        {/* OVERLAY HUD (Top Left) */}
        <div className="absolute top-4 left-4 z-[400] flex flex-col gap-2 pointer-events-none">
          <div className={`p-4 rounded-xl backdrop-blur-md border border-white/20 shadow-2xl flex items-center gap-4 ${currentPosition.speed > 40 ? 'bg-critical/80' : 'bg-black/60'}`}>
            <div className="text-center">
              <div className="text-3xl font-black tabular-nums">{currentPosition.speed}</div>
              <div className="text-[10px] uppercase font-bold text-white/70">KM/H</div>
            </div>
            <div className="w-px h-10 bg-white/20"></div>
            <div className="text-center">
              <div className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center font-bold text-sm bg-white text-black">
                40
              </div>
              <div className="text-[10px] uppercase font-bold text-white/70 mt-1">LIMIT</div>
            </div>
          </div>
        </div>

        {/* OVERLAY HUD (Bottom Voice Visualizer) */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-[400] w-full max-w-xl px-4 pointer-events-none">
          <div className={`p-4 rounded-2xl backdrop-blur-xl border flex items-center gap-4 shadow-2xl transition-all duration-300
            ${currentSpeech 
              ? currentPosition.isWarning ? 'bg-critical/90 border-critical/50' : 'bg-location/90 border-location/50' 
              : 'bg-black/70 border-white/10 opacity-70'}`}
          >
            <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${currentSpeech ? 'bg-white/20 animate-pulse' : 'bg-white/10'}`}>
              <Volume2 size={24} className="text-white" />
            </div>
            <div className="flex-1">
              <div className="text-xs uppercase font-bold text-white/70 mb-1 tracking-wider">
                RoadRaksha Assistant
              </div>
              <div className="font-semibold text-lg text-white leading-tight">
                {currentSpeech ? currentSpeech : (isSimulating ? 'Navigating...' : 'Ready to navigate')}
              </div>
            </div>
            {currentSpeech && (
              <div className="flex items-end gap-1 h-6 shrink-0 opacity-80">
                <div className="w-1.5 bg-white rounded-full animate-[bounce_1s_infinite]" style={{ height: '100%' }}></div>
                <div className="w-1.5 bg-white rounded-full animate-[bounce_1s_infinite_0.2s]" style={{ height: '60%' }}></div>
                <div className="w-1.5 bg-white rounded-full animate-[bounce_1s_infinite_0.4s]" style={{ height: '80%' }}></div>
                <div className="w-1.5 bg-white rounded-full animate-[bounce_1s_infinite_0.6s]" style={{ height: '40%' }}></div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
