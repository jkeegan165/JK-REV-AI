
import React, { useState } from 'react';
import { geminiService } from '../geminiService';
import { MOCK_INVENTORY } from '../constants';
import { InventoryItem } from '../types';

const EmailCampaigns: React.FC = () => {
  const [segment, setSegment] = useState('Collector');
  const [selectedVehicle, setSelectedVehicle] = useState<InventoryItem | null>(null);
  const [emails, setEmails] = useState<any[]>([]);
  const [selectedEmailIndex, setSelectedEmailIndex] = useState(0);
  const [loading, setLoading] = useState(false);

  const generateCampaign = async () => {
    setLoading(true);
    const vehicleInfo = selectedVehicle 
      ? `${selectedVehicle.year} ${selectedVehicle.label} - ${selectedVehicle.specs}`
      : "Our latest high-performance arrivals";
    
    try {
      const result = await geminiService.generateEmailSequence(segment, vehicleInfo);
      setEmails(result.emails || []);
      setSelectedEmailIndex(0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          📧 AI Email Sequence Generator
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Target Segment</label>
              <select 
                value={segment}
                onChange={(e) => setSegment(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-slate-200 outline-none focus:ring-1 focus:ring-red-600/50"
              >
                <option>Collector</option>
                <option>Racer</option>
                <option>Restorer</option>
                <option>Casual Enthusiast</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Featured Vehicle</label>
              <select 
                onChange={(e) => setSelectedVehicle(MOCK_INVENTORY.find(v => v.id === e.target.value) || null)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-slate-200 outline-none focus:ring-1 focus:ring-red-600/50"
              >
                <option value="">Curated Selection</option>
                {MOCK_INVENTORY.map(v => (
                  <option key={v.id} value={v.id}>{v.year} {v.label}</option>
                ))}
              </select>
            </div>
            <button
              onClick={generateCampaign}
              disabled={loading}
              className="w-full py-4 bg-red-600 hover:bg-red-500 disabled:bg-slate-800 text-white rounded-xl font-bold transition-all shadow-lg shadow-red-900/20"
            >
              {loading ? 'CRAFTING SEQUENCE...' : 'GENERATE 3-PART CAMPAIGN'}
            </button>
          </div>
          
          <div className="bg-slate-950/50 rounded-xl p-4 border border-slate-800">
            <h4 className="text-xs font-bold text-slate-500 uppercase mb-3">Campaign Strategy</h4>
            <div className="space-y-3">
              {[
                { title: 'The Hook', desc: 'Capture attention with heritage and rarity.' },
                { title: 'The Story', desc: 'Dive into the specs and performance history.' },
                { title: 'The Close', desc: 'Drive urgency with market trends.' }
              ].map((step, i) => (
                <div key={i} className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-[10px] font-bold text-red-500">
                    {i+1}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-300">{step.title}</p>
                    <p className="text-[10px] text-slate-500">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {emails.length > 0 && (
        <div className="flex flex-col lg:flex-row gap-6 animate-in slide-in-from-bottom-4">
          {/* Email Selector */}
          <div className="lg:w-1/3 space-y-3">
            {emails.map((email, i) => (
              <button
                key={i}
                onClick={() => setSelectedEmailIndex(i)}
                className={`w-full text-left p-4 rounded-xl border transition-all ${
                  selectedEmailIndex === i 
                    ? 'bg-slate-800 border-red-600/50 ring-1 ring-red-600/20' 
                    : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex justify-between items-start mb-1">
                  <span className="text-[10px] font-bold text-red-500 uppercase tracking-widest">{email.stage}</span>
                  <span className="text-[10px] text-slate-600">Day {i === 0 ? '1' : i === 1 ? '3' : '7'}</span>
                </div>
                <h4 className="font-bold text-slate-200 text-sm truncate">{email.subject}</h4>
              </button>
            ))}
          </div>

          {/* Email Preview */}
          <div className="lg:w-2/3 bg-white rounded-2xl overflow-hidden shadow-2xl flex flex-col min-h-[500px]">
            <div className="bg-slate-100 p-4 border-b border-slate-200">
               <div className="flex items-center gap-2 mb-2">
                 <div className="w-2 h-2 rounded-full bg-red-400"></div>
                 <div className="w-2 h-2 rounded-full bg-amber-400"></div>
                 <div className="w-2 h-2 rounded-full bg-green-400"></div>
               </div>
               <div className="space-y-1">
                 <p className="text-xs text-slate-500 font-medium">From: <span className="text-slate-800">JK-REV-AI Performance Concierge</span></p>
                 <p className="text-xs text-slate-500 font-medium">To: <span className="text-slate-800">High-Value {segment} Prospect</span></p>
                 <p className="text-xs text-slate-500 font-medium">Subject: <span className="text-slate-900 font-bold">{emails[selectedEmailIndex]?.subject}</span></p>
               </div>
            </div>
            <div className="p-8 flex-1 bg-slate-50">
               <div className="max-w-prose mx-auto">
                 <div className="bg-red-600 h-1 w-12 mb-8"></div>
                 <div className="text-slate-800 whitespace-pre-wrap leading-relaxed text-sm font-serif">
                   {emails[selectedEmailIndex]?.body}
                 </div>
                 <div className="mt-12 text-center">
                    <button className="px-8 py-3 bg-red-600 text-white font-bold rounded shadow-lg shadow-red-200 uppercase tracking-widest text-xs hover:bg-red-700 transition-colors">
                      {emails[selectedEmailIndex]?.cta}
                    </button>
                 </div>
               </div>
            </div>
            <div className="bg-slate-100 p-4 flex justify-end gap-3 border-t border-slate-200">
              <button className="text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors">SAVE TO CRM</button>
              <button className="text-xs font-bold text-red-600 hover:text-red-700 transition-colors underline">SEND TEST EMAIL</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmailCampaigns;
