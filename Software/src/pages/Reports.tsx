import { FileText, Download, Printer, Shield, CheckCircle2, Siren, FileHeart, Clock } from 'lucide-react';
import { useEmergency } from '../context/EmergencyContext';
import { GlassCard } from '../components/GlassCard';

export default function Reports() {
  const { state } = useEmergency();
  const ec = state.emergencyCase;

  if (ec.caseStatus !== 'RESOLVED') {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-4">
          <FileText className="w-16 h-16 text-slate-600 mx-auto" />
          <h2 className="text-2xl font-bold text-slate-400">Post-Incident Report</h2>
          <p className="text-slate-500">Reports are generated automatically after a case is marked as RESOLVED.</p>
        </div>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(ec, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href",     dataStr);
    downloadAnchorNode.setAttribute("download", `${ec.accidentId}_Report.json`);
    document.body.appendChild(downloadAnchorNode); // required for firefox
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      
      {/* HEADER ACTIONS (Hidden when printing) */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden mb-8">
        <div>
          <h1 className="text-3xl font-bold">Case Report Generated</h1>
          <p className="text-slate-400">Comprehensive log for insurance and legal purposes.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handlePrint}
            className="flex items-center gap-2 px-6 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg font-semibold transition-colors"
          >
            <Printer size={18} /> Print PDF
          </button>
          <button 
            onClick={handleDownloadJSON}
            className="flex items-center gap-2 px-6 py-2.5 bg-accent hover:bg-blue-600 text-white rounded-lg font-semibold transition-colors shadow-lg"
          >
            <Download size={18} /> Export JSON
          </button>
        </div>
      </div>

      {/* REPORT DOCUMENT */}
      <div className="bg-white text-black p-8 md:p-12 rounded-xl shadow-2xl print:shadow-none print:p-0">
        
        {/* Report Header */}
        <div className="flex justify-between items-start border-b-2 border-slate-200 pb-6 mb-8">
          <div className="flex items-center gap-3 text-critical">
            <Shield size={40} />
            <div>
              <h2 className="text-2xl font-black tracking-tight uppercase">RoadRaksha</h2>
              <p className="text-sm font-semibold tracking-widest text-slate-500">OFFICIAL INCIDENT REPORT</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-slate-500 font-bold mb-1">CASE ID</div>
            <div className="text-2xl font-mono font-bold">{ec.accidentId}</div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-12 mb-12">
          {/* Left Col */}
          <div className="space-y-6">
            
            <div>
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3 border-b border-slate-200 pb-1">Incident Overview</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-slate-500">Date & Time</div>
                  <div className="font-bold">{ec.accidentTime?.toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-slate-500">Status</div>
                  <div className="font-bold text-safe flex items-center gap-1"><CheckCircle2 size={14}/> RESOLVED</div>
                </div>
                <div className="col-span-2">
                  <div className="text-slate-500">Location Coordinates</div>
                  <div className="font-mono font-bold bg-slate-100 p-2 rounded inline-block mt-1">
                    {ec.latitude}, {ec.longitude}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3 border-b border-slate-200 pb-1">Telemetry Data (Pre-Crash)</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-slate-500">Crash Severity</div>
                  <div className="font-bold text-critical">{ec.severity}</div>
                </div>
                <div>
                  <div className="text-slate-500">Impact Level</div>
                  <div className="font-bold">{ec.impactLevel}</div>
                </div>
                <div>
                  <div className="text-slate-500">Fall Detected</div>
                  <div className="font-bold">{ec.fallDetected ? 'Yes (Tilt > 60°)' : 'No'}</div>
                </div>
                <div>
                  <div className="text-slate-500">Post-Crash Movement</div>
                  <div className="font-bold">{ec.noMovement ? 'None Detected' : 'Detected'}</div>
                </div>
                <div className="col-span-2">
                  <div className="text-slate-500">Rider Response to Prompt</div>
                  <div className="font-bold">{ec.riderResponse}</div>
                </div>
              </div>
            </div>

          </div>

          {/* Right Col */}
          <div className="space-y-6">
            
            <div>
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3 border-b border-slate-200 pb-1">Subject Information</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="col-span-2">
                  <div className="text-slate-500">Rider Name</div>
                  <div className="font-bold text-lg">{ec.riderName}</div>
                </div>
                <div>
                  <div className="text-slate-500">Vehicle Type</div>
                  <div className="font-bold">Two-Wheeler</div>
                </div>
                <div>
                  <div className="text-slate-500">Safety System</div>
                  <div className="font-bold">Helmet Connected</div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3 border-b border-slate-200 pb-1">Response Summary</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between items-center p-2 bg-slate-50 rounded">
                  <span className="flex items-center gap-2"><Siren size={16} className="text-slate-400"/> Family Alert</span>
                  <span className="font-bold text-safe">Successful</span>
                </div>
                <div className="flex justify-between items-center p-2 bg-slate-50 rounded">
                  <span className="flex items-center gap-2"><FileHeart size={16} className="text-slate-400"/> Med Profile Shared</span>
                  <span className="font-bold text-safe">Successful</span>
                </div>
                <div className="flex justify-between items-center p-2 bg-slate-50 rounded">
                  <span className="flex items-center gap-2"><Clock size={16} className="text-slate-400"/> Golden Hour Timer</span>
                  <span className="font-bold text-slate-600">Stopped at Resolution</span>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Timeline */}
        <div>
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-200 pb-1">Full System Activity Log</h3>
          <div className="bg-slate-50 p-6 rounded-lg border border-slate-200">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="text-slate-500 border-b border-slate-200">
                  <th className="pb-2 font-semibold">Timestamp</th>
                  <th className="pb-2 font-semibold">Event Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {ec.timeline.map((log, i) => (
                  <tr key={i}>
                    <td className="py-3 font-mono text-xs w-1/3">{log.time.toLocaleString()}</td>
                    <td className="py-3 font-semibold">{log.event}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer Signature */}
        <div className="mt-16 pt-8 border-t-2 border-slate-200 flex justify-between items-end">
          <div className="text-xs text-slate-400 max-w-sm">
            This document is auto-generated by the RoadRaksha system. Telemetry data is derived from helmet sensor arrays.
          </div>
          <div className="text-center">
            <div className="w-48 border-b border-slate-400 mb-2"></div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">System Authenticated</div>
          </div>
        </div>

      </div>
    </div>
  );
}
