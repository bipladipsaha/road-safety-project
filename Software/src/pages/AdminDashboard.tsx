import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, Clock, ShieldAlert, CheckCircle2, Siren, Filter, Download, PlayCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import { useEmergency } from '../context/EmergencyContext';
import { GlassCard } from '../components/GlassCard';
import { SeverityBadge } from '../components/SeverityBadge';
import { MOCK_LOCATION } from '../data/mockData';

const accidentIcon = L.divIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color: #EF4444; width: 16px; height: 16px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 10px #EF4444;"></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8]
});

export default function AdminDashboard() {
  const { state, dispatch } = useEmergency();
  const navigate = useNavigate();
  const ec = state.emergencyCase;

  const [activeTab, setActiveTab] = useState('All');

  // Stats
  const activeCasesCount = ec.active ? 1 : 0;
  const resolvedCasesCount = ec.caseStatus === 'RESOLVED' ? 1 : 0;
  const totalCasesCount = (ec.active || ec.caseStatus === 'RESOLVED' || ec.caseStatus === 'FALSE_ALERT') ? 1 : 0;
  const criticalCount = ec.severity === 'Critical' ? 1 : 0;

  // Chart Data
  const responseTimeData = [
    { name: 'Family', time: 0.05 },
    { name: 'Hospital', time: 4.2 },
    { name: 'Police', time: 3.1 },
    { name: 'Patrol', time: ec.patrolAssigned ? 1.5 : 0 },
    { name: 'Ambulance', time: ec.ambulanceDispatched ? 2.8 : 0 },
  ];

  const getBarColor = (time: number) => {
    if (time === 0) return '#334155'; // empty
    if (time < 3) return '#22C55E'; // green
    if (time < 5) return '#F97316'; // orange
    return '#EF4444'; // red
  };

  const handleTestSOS = () => {
    dispatch({
      type: 'TRIGGER_SOS',
      payload: {
        severity: 'Critical',
        impactLevel: 'HIGH',
        fallDetected: true,
        noMovement: true,
        riderResponse: 'No Response',
      }
    });
  };

  const tabs = ['All', 'Critical', 'Pending', 'Resolved', 'Hospital Alerted', 'Police Alerted'];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      
      {/* HEADER & QUICK ACTIONS */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Activity className="text-accent" /> Control Room Overview
          </h1>
          <p className="text-slate-400">System-wide emergency monitoring and analytics.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleTestSOS}
            disabled={ec.active}
            className="flex items-center gap-2 px-4 py-2 bg-critical/20 hover:bg-critical/30 border border-critical/50 text-critical font-semibold rounded-lg transition-colors disabled:opacity-50"
          >
            <PlayCircle size={18} /> Trigger Test SOS
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold rounded-lg transition-colors">
            <Download size={18} /> Export Data
          </button>
        </div>
      </div>

      {/* STATS ROW */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <GlassCard variant="panel" className="border-t-4 border-t-slate-500">
          <div className="text-xs text-slate-400 mb-1">Total SOS Cases</div>
          <div className="font-black text-3xl">{totalCasesCount + 3}</div> {/* +3 mock historical */}
        </GlassCard>
        <GlassCard variant="panel" className={`border-t-4 ${activeCasesCount > 0 ? 'border-t-critical bg-critical/10' : 'border-t-slate-500'}`}>
          <div className="text-xs text-slate-400 mb-1">Active Cases</div>
          <div className={`font-black text-3xl ${activeCasesCount > 0 ? 'text-critical' : 'text-white'}`}>
            {activeCasesCount}
          </div>
        </GlassCard>
        <GlassCard variant="panel" className="border-t-4 border-t-safe">
          <div className="text-xs text-slate-400 mb-1">Resolved Cases</div>
          <div className="font-black text-3xl text-safe">{resolvedCasesCount + 2}</div>
        </GlassCard>
        <GlassCard variant="panel" className="border-t-4 border-t-location">
          <div className="text-xs text-slate-400 mb-1">Avg Response Time</div>
          <div className="font-black text-3xl text-location">2.4m</div>
        </GlassCard>
        <GlassCard variant="panel" className="border-t-4 border-t-warning">
          <div className="text-xs text-slate-400 mb-1">Critical Cases</div>
          <div className="font-black text-3xl text-warning">{criticalCount + 1}</div>
        </GlassCard>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* CHART & MAP */}
        <div className="lg:col-span-2 space-y-6">
          
          <GlassCard className="h-[350px] p-0 relative overflow-hidden border-2 border-white/10">
            <div className="absolute top-0 left-0 bg-bg-card/80 backdrop-blur-md px-4 py-2 rounded-br-xl z-[400] text-sm font-bold border-b border-r border-white/10">
              Live Case Map & Heatmap
            </div>
            <MapContainer center={[MOCK_LOCATION.lat, MOCK_LOCATION.lng]} zoom={12} className="w-full h-full z-0">
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              {/* Heatmap simulation using low opacity circles */}
              <Circle center={[22.5780, 88.3610]} radius={800} pathOptions={{ color: '#EF4444', fillColor: '#EF4444', fillOpacity: 0.2, stroke: false }} />
              <Circle center={[22.5680, 88.3680]} radius={1200} pathOptions={{ color: '#F97316', fillColor: '#F97316', fillOpacity: 0.2, stroke: false }} />
              <Circle center={[22.5700, 88.3550]} radius={600} pathOptions={{ color: '#EF4444', fillColor: '#EF4444', fillOpacity: 0.3, stroke: false }} />
              
              {ec.active && (
                <Marker position={[ec.latitude, ec.longitude]} icon={accidentIcon}>
                  <Popup>Active Case: {ec.accidentId}</Popup>
                </Marker>
              )}
            </MapContainer>
          </GlassCard>

          <GlassCard className="h-[300px]">
            <h3 className="font-bold text-lg mb-4 text-slate-300">Average Response Times (minutes)</h3>
            <div className="h-full pb-8">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={responseTimeData}>
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val}m`} />
                  <Tooltip 
                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                    contentStyle={{ backgroundColor: '#1A2035', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Bar dataKey="time" radius={[4, 4, 0, 0]}>
                    {responseTimeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={getBarColor(entry.time)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

        </div>

        {/* LOGS PANEL */}
        <div className="lg:col-span-1 h-full">
          <GlassCard className="h-full flex flex-col">
            <h3 className="font-bold text-lg mb-4 text-slate-300 flex items-center gap-2">
              <Clock size={18} /> Live Case Activity Log
            </h3>
            <div className="flex-1 overflow-y-auto pr-2 space-y-3 no-scrollbar max-h-[600px]">
              {[...ec.timeline].reverse().map((log, idx) => (
                <div key={idx} className="bg-white/5 border border-white/5 p-3 rounded-lg text-sm border-l-2 border-l-accent">
                  <div className="text-slate-500 text-xs mb-1 font-mono">{log.time.toLocaleTimeString()}</div>
                  <div className="font-medium text-slate-200">{log.event}</div>
                  {idx === ec.timeline.length - 1 && ec.active && (
                    <div className="text-xs text-critical mt-1 font-semibold flex items-center gap-1">
                      <Siren size={12}/> Initial Alert: {ec.accidentId}
                    </div>
                  )}
                </div>
              ))}
              {ec.timeline.length === 0 && (
                <div className="text-center text-slate-500 py-8">No recent activity logs.</div>
              )}
              {/* Mock Historical Logs */}
              <div className="bg-white/5 border border-white/5 p-3 rounded-lg text-sm border-l-2 border-l-safe opacity-50">
                <div className="text-slate-500 text-xs mb-1 font-mono">13:45:10</div>
                <div className="font-medium text-slate-200">Case ACC-2024-002 Resolved</div>
              </div>
              <div className="bg-white/5 border border-white/5 p-3 rounded-lg text-sm border-l-2 border-l-slate-500 opacity-50">
                <div className="text-slate-500 text-xs mb-1 font-mono">11:55:00</div>
                <div className="font-medium text-slate-200">Help Reached - ACC-2024-003</div>
              </div>
            </div>
          </GlassCard>
        </div>

      </div>

      {/* RECENT ALERTS TABLE */}
      <GlassCard className="p-0 overflow-hidden">
        <div className="p-4 border-b border-white/10 bg-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <ShieldAlert size={18} /> Recent SOS Cases
          </h3>
          <div className="flex gap-2 overflow-x-auto max-w-full no-scrollbar pb-2 sm:pb-0">
            {tabs.map(tab => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${activeTab === tab ? 'bg-white text-black' : 'bg-white/10 text-white hover:bg-white/20'}`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-black/20 text-slate-400 border-b border-white/10">
              <tr>
                <th className="p-4 font-semibold">Case ID</th>
                <th className="p-4 font-semibold">Time</th>
                <th className="p-4 font-semibold">Severity</th>
                <th className="p-4 font-semibold">Rider</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              
              {/* Active Case (if exists) */}
              {(ec.active || ec.caseStatus === 'RESOLVED') && (
                <tr className="hover:bg-white/5 bg-critical/5">
                  <td className="p-4 font-mono font-bold text-slate-200 border-l-2 border-l-critical">
                    {ec.accidentId}
                  </td>
                  <td className="p-4 text-slate-400">{ec.accidentTime?.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</td>
                  <td className="p-4"><SeverityBadge severity={ec.severity} /></td>
                  <td className="p-4 font-medium">{ec.riderName}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${ec.caseStatus === 'RESOLVED' ? 'bg-safe/20 text-safe' : 'bg-critical/20 text-critical animate-pulse-red'}`}>
                      {ec.caseStatus === 'RESOLVED' ? 'Resolved' : 'Active'}
                    </span>
                  </td>
                  <td className="p-4">
                    <button onClick={() => navigate('/emergency')} className="text-location hover:text-blue-400 font-semibold text-xs border border-location/30 px-3 py-1.5 rounded bg-location/10">
                      View Details
                    </button>
                  </td>
                </tr>
              )}

              {/* Mock Historical Cases */}
              <tr className="hover:bg-white/5">
                <td className="p-4 font-mono font-bold text-slate-200 border-l-2 border-l-warning">ACC-2024-002</td>
                <td className="p-4 text-slate-400">13:15</td>
                <td className="p-4"><SeverityBadge severity="Medium" /></td>
                <td className="p-4 font-medium">Rahul Das</td>
                <td className="p-4"><span className="px-2 py-1 rounded text-xs font-bold bg-safe/20 text-safe">Resolved</span></td>
                <td className="p-4"><button className="text-slate-400 hover:text-white font-semibold text-xs border border-white/20 px-3 py-1.5 rounded">View</button></td>
              </tr>
              <tr className="hover:bg-white/5">
                <td className="p-4 font-mono font-bold text-slate-200 border-l-2 border-l-caution">ACC-2024-003</td>
                <td className="p-4 text-slate-400">11:40</td>
                <td className="p-4"><SeverityBadge severity="Low" /></td>
                <td className="p-4 font-medium">Sneha Roy</td>
                <td className="p-4"><span className="px-2 py-1 rounded text-xs font-bold bg-safe/20 text-safe">Resolved</span></td>
                <td className="p-4"><button className="text-slate-400 hover:text-white font-semibold text-xs border border-white/20 px-3 py-1.5 rounded">View</button></td>
              </tr>

            </tbody>
          </table>
        </div>
      </GlassCard>

    </div>
  );
}
