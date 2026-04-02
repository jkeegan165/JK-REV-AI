
import React, { useState } from 'react';
import { MOCK_INVENTORY, getInventoryImage, getVehicleAiPrompt } from '../constants';
import { geminiService } from '../geminiService';
import { InventoryItem } from '../types';
import JSZip from 'jszip';

interface ShowroomProps {
  aiImages: Record<string, string>;
  setAiImages: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  generatingIds: Set<string>;
  setGeneratingIds: React.Dispatch<React.SetStateAction<Set<string>>>;
}

const Showroom: React.FC<ShowroomProps> = ({ aiImages, setAiImages, generatingIds, setGeneratingIds }) => {
  const [filter, setFilter] = useState('All');
  const [isExporting, setIsExporting] = useState(false);
  
  // Define broader categories for the UI filters
  const categories = ['All', 'High Performance', 'Muscle Car', 'Hot Rod'];

  const filteredItems = filter === 'All' 
    ? MOCK_INVENTORY 
    : MOCK_INVENTORY.filter(item => {
        const label = item.label.toLowerCase();
        if (filter === 'Muscle Car') return label.includes('muscle') || label.includes('mustang') || label.includes('charger') || label.includes('gto') || label.includes('cuda') || label.includes('camaro') || label.includes('firebird') || label.includes('chevelle') || label.includes('nova') || label.includes('torino') || label.includes('barracuda') || label.includes('daytona') || label.includes('road runner') || label.includes('442') || label.includes('grand national') || label.includes('super bee') || label.includes('amx');
        if (filter === 'Hot Rod') return label.includes('rod') || label.includes('coupe') || label.includes('roadster') || label.includes('gasser') || label.includes('sled') || label.includes('pickup') || label.includes('racer') || label.includes('lakester') || label.includes('dragster') || label.includes('wagon');
        if (filter === 'High Performance') return label.includes('cobra') || label.includes('gt40') || label.includes('stingray') || label.includes('le mans') || label.includes('ferrari') || label.includes('e-type') || label.includes('911') || label.includes('testarossa') || label.includes('countach') || label.includes('pantera') || label.includes('db5') || label.includes('stratos');
        return false;
      });

  const generateAiImage = async (item: InventoryItem) => {
    if (generatingIds.has(item.id)) return;
    
    setGeneratingIds(prev => new Set(prev).add(item.id));
    try {
      const prompt = getVehicleAiPrompt(item);
      const result = await geminiService.generateMarketingVisual(prompt);
      if (result) {
        setAiImages(prev => ({ ...prev, [item.id]: result }));
      }
    } catch (error) {
      console.error("AI Generation failed:", error);
    } finally {
      setGeneratingIds(prev => {
        const next = new Set(prev);
        next.delete(item.id);
        return next;
      });
    }
  };

  const [isBatchGenerating, setIsBatchGenerating] = useState(false);
  const [batchProgress, setBatchProgress] = useState(0);
  
  const generateAllVisible = async () => {
    const missingCount = filteredItems.filter(item => !aiImages[item.id]).length;
    if (missingCount === 0) {
      alert("All visible vehicles already have AI visuals generated.");
      return;
    }

    const confirm = window.confirm(`This will manually trigger AI visuals for ${missingCount} vehicles. Continue?`);
    if (!confirm) return;

    setIsBatchGenerating(true);
    let completed = 0;
    
    for (const item of filteredItems) {
      if (!aiImages[item.id]) {
        await generateAiImage(item);
        completed++;
        setBatchProgress(Math.round((completed / missingCount) * 100));
        // Small delay to avoid aggressive rate limiting
        await new Promise(resolve => setTimeout(resolve, 600));
      }
    }
    
    setIsBatchGenerating(false);
    setBatchProgress(0);
  };

  const downloadAsset = async (url: string, filename: string) => {
    try {
      const response = await fetch(url, { mode: 'cors' }).catch(() => fetch(url, { mode: 'no-cors' }));
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename.replace(/\s+/g, '_') + '.png';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error("Download failed:", error);
      alert("Could not download this specific asset due to browser security restrictions. Try using 'Generate AI Visual' first, then download.");
    }
  };

  const downloadZip = async () => {
    setIsExporting(true);
    try {
      const zip = new JSZip();
      const folder = zip.folder("JK_RevAI_Assets");
      
      const promises = MOCK_INVENTORY.map(async (item) => {
        const url = aiImages[item.id] || getInventoryImage(item.label, item.id, item.year);
        
        try {
          // For data URLs (AI images), fetch works fine. 
          // For Unsplash, we try to fetch but catch errors to prevent whole ZIP failure.
          const response = await fetch(url);
          if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
          const blob = await response.blob();
          folder?.file(item.filename, blob);
        } catch (e) {
          console.warn(`Skipping asset ${item.id} in ZIP due to fetch error:`, e);
          // We don't throw here so other images can still be added to the ZIP
        }
      });

      await Promise.all(promises);
      const content = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(content);
      const link = document.createElement('a');
      link.href = url;
      link.download = "JK_RevAI_Inventory_Assets.zip";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("ZIP creation failed:", error);
      alert("There was an error generating the ZIP. Some high-res assets might be blocked by browser security.");
    } finally {
      setIsExporting(false);
    }
  };

  const exportCSV = () => {
    const headers = ['ID', 'Year', 'Vehicle', 'Price', 'Filename', 'ImageURL'];
    const rows = MOCK_INVENTORY.map(item => [
      item.id,
      item.year,
      `"${item.label}"`,
      item.price,
      item.filename,
      aiImages[item.id] || getInventoryImage(item.label, item.id, item.year)
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(e => e.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'JK_REV_AI_Inventory_Sync.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-12">
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 sticky top-16 z-20 bg-slate-950/90 backdrop-blur-md py-4">
        <div className="flex flex-wrap gap-2">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all border ${
                filter === cat 
                  ? 'bg-red-600 border-red-500 text-white shadow-lg shadow-red-900/20' 
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              {cat.toUpperCase()}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button 
            onClick={generateAllVisible}
            disabled={isBatchGenerating}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all uppercase tracking-wider flex items-center gap-2 shadow-lg ${
              isBatchGenerating 
                ? 'bg-indigo-800 text-indigo-300 cursor-not-allowed' 
                : 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-indigo-900/20 animate-pulse-subtle'
            }`}
          >
            {isBatchGenerating ? (
              <>
                <div className="w-3 h-3 border-2 border-indigo-300 border-t-transparent rounded-full animate-spin"></div>
                GENERATING ({batchProgress}%)
              </>
            ) : (
              '✨ Generate All AI Visuals'
            )}
          </button>
          <button 
            onClick={downloadZip}
            disabled={isExporting}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all uppercase tracking-wider flex items-center gap-2 ${
              isExporting 
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                : 'bg-red-600 text-white hover:bg-red-500 shadow-lg shadow-red-900/20'
            }`}
          >
            {isExporting ? (
              <>
                <div className="w-3 h-3 border-2 border-slate-500 border-t-transparent rounded-full animate-spin"></div>
                ZIPPING...
              </>
            ) : (
              '📦 Download ZIP'
            )}
          </button>
          <button 
            onClick={exportCSV}
            className="px-3 py-1.5 bg-emerald-600/10 text-emerald-500 border border-emerald-600/20 rounded-lg text-[10px] font-bold hover:bg-emerald-600 hover:text-white transition-all uppercase tracking-wider"
          >
            📊 Export CSV
          </button>
          <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest bg-slate-900/50 px-3 py-1.5 rounded border border-slate-800">
            {filteredItems.length} Assets
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
        {filteredItems.map((item) => (
          <div 
            key={item.id} 
            className="group bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:border-red-600/50 transition-all duration-300 transform hover:-translate-y-1 shadow-xl hover:shadow-red-900/20"
          >
            <div className="aspect-square relative overflow-hidden bg-slate-800">
              <img 
                src={aiImages[item.id] || getInventoryImage(item.label, item.id, item.year)} 
                alt={`${item.year} ${item.label}`}
                className={`w-full h-full object-cover transition-all duration-700 ${generatingIds.has(item.id) ? 'blur-sm opacity-50' : 'group-hover:scale-105'}`}
                loading="lazy"
              />
              
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-80 group-hover:opacity-60 transition-opacity"></div>
              
              <div className="absolute top-3 left-3 flex flex-col gap-1 z-10">
                <span className="bg-slate-950/80 backdrop-blur-md px-2 py-0.5 rounded text-[10px] font-bold text-white border border-slate-700">
                  {item.year}
                </span>
                <span className="bg-red-600 px-2 py-0.5 rounded text-[9px] font-bold text-white shadow-lg tracking-tighter">
                  {item.id}
                </span>
                {aiImages[item.id] && (
                  <span className="bg-indigo-600 px-2 py-0.5 rounded text-[8px] font-bold text-white shadow-lg uppercase tracking-tighter">
                    AI Visual
                  </span>
                )}
              </div>

              <div className="absolute top-3 right-3 flex flex-col gap-2 z-20 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
                <button 
                  onClick={() => downloadAsset(aiImages[item.id] || getInventoryImage(item.label, item.id, item.year), item.label)}
                  className="p-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-white shadow-lg"
                  title="Download Asset"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                </button>
                <button 
                  onClick={() => generateAiImage(item)}
                  disabled={generatingIds.has(item.id)}
                  className={`p-2 rounded-lg text-white shadow-lg transition-all ${generatingIds.has(item.id) ? 'bg-slate-700 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-50'}`}
                  title="Generate AI Visual"
                >
                  {generatingIds.has(item.id) ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <span className="text-xs">✨</span>
                  )}
                </button>
              </div>

              <div className="absolute bottom-0 inset-x-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-500 bg-slate-900/90 backdrop-blur-sm border-t border-slate-700">
                 <p className="text-[10px] text-slate-300 font-medium leading-relaxed italic">
                   {item.specs}
                 </p>
              </div>
            </div>

            <div className="p-4 bg-slate-900 relative">
              <div className="flex justify-between items-start mb-2">
                <div className="max-w-[65%]">
                  <p className="text-[9px] font-bold text-red-500 uppercase tracking-widest mb-0.5 truncate">{item.label}</p>
                  <h4 className="text-sm font-bold text-slate-100 truncate group-hover:text-red-400 transition-colors">
                    {item.year} Edition
                  </h4>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-slate-500 font-bold uppercase leading-none mb-1">VAL.</p>
                  <p className="text-sm font-bold text-emerald-500">${item.price.toLocaleString()}</p>
                </div>
              </div>
              
              <div className="flex gap-2 mt-4">
                <button className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-bold rounded-lg transition-colors border border-slate-700 uppercase tracking-widest">
                  HISTORY
                </button>
                <button className="flex-1 py-2 bg-red-600 hover:bg-red-500 text-white text-[10px] font-bold rounded-lg transition-colors shadow-lg shadow-red-900/20 uppercase tracking-widest">
                  ACQUIRE
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredItems.length === 0 && (
        <div className="py-24 text-center border-2 border-dashed border-slate-800 rounded-3xl bg-slate-900/50">
          <div className="text-6xl mb-4 grayscale opacity-20">🏎️</div>
          <p className="text-slate-500 font-bold font-oswald text-xl uppercase tracking-widest">Garage is Empty</p>
          <button 
            onClick={() => setFilter('All')}
            className="mt-6 px-6 py-2 bg-red-600/10 text-red-500 border border-red-600/20 rounded-full font-bold text-xs hover:bg-red-600 hover:text-white transition-all"
          >
            RESET ALL FILTERS
          </button>
        </div>
      )}
    </div>
  );
};

export default Showroom;
