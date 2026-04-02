
import React, { useState, useEffect } from 'react';
import { geminiService } from '../geminiService';
import { MOCK_INVENTORY, getInventoryImage } from '../constants';
import { InventoryItem } from '../types';

const loadingMessages = [
  "Firing up the V8 engines...",
  "Polishing the chrome highlights...",
  "Calibrating the AI lens...",
  "Composing cinematic shots...",
  "Almost at the finish line...",
  "Drafting performance specs..."
];

const CampaignBuilder: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [selectedInventory, setSelectedInventory] = useState<string>('');
  const [copy, setCopy] = useState<any>(null);
  const [aiImage, setAiImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMsgIdx, setLoadingMsgIdx] = useState(0);

  // Get the currently selected vehicle object
  const selectedVehicle = MOCK_INVENTORY.find(v => v.id === selectedInventory);
  
  // Get the inventory image for the selected vehicle
  const inventoryImage = selectedVehicle ? getInventoryImage(selectedVehicle.label, selectedVehicle.id, selectedVehicle.year) : null;

  useEffect(() => {
    let interval: any;
    if (loading) {
      interval = setInterval(() => {
        setLoadingMsgIdx((prev) => (prev + 1) % loadingMessages.length);
      }, 3500);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const generate = async () => {
    setLoading(true);
    setCopy(null);
    setAiImage(null);

    try {
      const finalPrompt = selectedVehicle 
        ? `Campaign for vehicle: ${selectedVehicle.label} (${selectedVehicle.year}). Specs: ${selectedVehicle.specs}. Extra context: ${prompt}`
        : prompt;

      // We still offer AI visual generation for specific ad formats, but the inventory image is our primary asset.
      const [copyResult, imageResult] = await Promise.all([
        geminiService.generateAdCopy(finalPrompt),
        geminiService.generateMarketingVisual(finalPrompt)
      ]);
      setCopy(copyResult);
      setAiImage(imageResult);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const downloadAsset = async (url: string, filename: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename.replace(/\s+/g, '_') + '.jpg';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error("Download failed:", error);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold flex items-center gap-2">
            🪄 AI Content Generator
          </h3>
          {selectedVehicle && (
            <div className="px-3 py-1 bg-red-600/10 text-red-500 border border-red-600/20 rounded text-[10px] font-bold uppercase tracking-widest">
              Vehicle Linked: {selectedVehicle.id}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Link to Inventory</label>
              <select 
                value={selectedInventory}
                onChange={(e) => {
                  setSelectedInventory(e.target.value);
                  setAiImage(null); // Reset AI image when inventory changes
                }}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-slate-200 outline-none focus:ring-1 focus:ring-red-600/50"
              >
                <option value="">No specific vehicle</option>
                {MOCK_INVENTORY.map(v => (
                  <option key={v.id} value={v.id}>{v.year} {v.label} (#{v.id.split('-')[1]})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Campaign Goal</label>
              <input 
                type="text" 
                placeholder="e.g. Vintage Speed Week Promo"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-slate-200 outline-none focus:ring-1 focus:ring-red-600/50"
              />
            </div>
          </div>

          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Additional requirements (e.g., focus on racing heritage, limited time offer...)"
            className="w-full h-24 bg-slate-950 border border-slate-800 rounded-xl p-4 text-slate-200 focus:ring-2 focus:ring-red-600/50 outline-none transition-all"
          />
          <button
            onClick={generate}
            disabled={loading}
            className="w-full py-4 bg-gradient-to-r from-red-600 to-red-800 hover:from-red-500 hover:to-red-700 disabled:opacity-50 text-white rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-2 shadow-lg shadow-red-900/40"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                {loadingMessages[loadingMsgIdx]}
              </>
            ) : (
              'GENERATE CAMPAIGN ASSETS'
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Copy Section */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col min-h-[400px]">
          <div className="bg-slate-800 p-3 border-b border-slate-700 flex justify-between items-center">
            <span className="text-xs font-bold text-slate-400 uppercase">Ad Content & Copy</span>
          </div>
          <div className="p-6 space-y-4 flex-1">
            {copy ? (
              <div className="animate-in slide-in-from-left-4 duration-500 space-y-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Subject Line</label>
                  <div className="text-slate-100 font-bold text-lg">{copy.subject}</div>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Body Text</label>
                  <div className="text-slate-300 text-sm whitespace-pre-wrap leading-relaxed">{copy.body}</div>
                </div>
                <button className="w-full py-2 bg-red-600/20 text-red-500 border border-red-600/30 rounded font-bold text-sm uppercase">
                  {copy.callToAction || 'LEARN MORE'}
                </button>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-600 text-center space-y-2 py-20">
                <span className="text-4xl opacity-20">📝</span>
                <p className="text-sm">Configure your campaign and click Generate to see AI-optimized copy.</p>
              </div>
            )}
          </div>
        </div>

        {/* Visual Asset Section */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col min-h-[400px]">
          <div className="bg-slate-800 p-3 border-b border-slate-700 flex justify-between items-center">
            <span className="text-xs font-bold text-slate-400 uppercase">
              {aiImage ? 'AI Creative Visual' : 'Source Inventory Asset'}
            </span>
            {inventoryImage && (
              <button 
                onClick={() => downloadAsset(aiImage || inventoryImage, `JK_RevAI_Asset_${selectedInventory}`)}
                className="text-[10px] font-bold text-emerald-500 hover:text-emerald-400 transition-colors uppercase flex items-center gap-1"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download
              </button>
            )}
          </div>
          <div className="p-0 flex-1 flex items-center justify-center bg-black relative group">
            {aiImage ? (
              <img src={aiImage} alt="AI Generated Marketing" className="max-h-full w-full object-cover animate-in fade-in duration-700" />
            ) : inventoryImage ? (
              <>
                <img src={inventoryImage} alt="Inventory Vehicle" className="max-h-full w-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-60"></div>
                <div className="absolute bottom-4 left-4 right-4">
                  <p className="text-[10px] font-bold text-red-500 uppercase tracking-widest">Inventory Linked</p>
                  <p className="text-sm font-bold text-white">{selectedVehicle?.year} {selectedVehicle?.label}</p>
                </div>
              </>
            ) : (
              <div className="text-slate-700 text-center p-8 space-y-2">
                <span className="text-4xl block mb-2 opacity-20">🖼️</span>
                <p className="text-sm">Select a vehicle from inventory to preview its high-res marketing asset.</p>
              </div>
            )}
            
            {aiImage && (
              <button 
                onClick={() => setAiImage(null)}
                className="absolute top-4 right-4 bg-slate-900/80 backdrop-blur-md text-slate-400 p-2 rounded-lg hover:text-white border border-slate-700 transition-all opacity-0 group-hover:opacity-100"
                title="Return to Inventory Original"
              >
                <span className="text-xs font-bold uppercase tracking-tighter">View Original</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CampaignBuilder;
