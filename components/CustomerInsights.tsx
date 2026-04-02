
import React, { useState, useMemo } from 'react';
import { MOCK_CUSTOMERS } from '../constants';
import { geminiService } from '../geminiService';
import { Customer } from '../types';
import { jsPDF } from 'jspdf';

interface CustomerInsightsProps {
  setActiveTab: (tab: string) => void;
}

const CustomerInsights: React.FC<CustomerInsightsProps> = ({ setActiveTab }) => {
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [batchLoading, setBatchLoading] = useState(false);
  const [batchPredictions, setBatchPredictions] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Filtering for large dataset
  const filteredCustomers = useMemo(() => {
    return MOCK_CUSTOMERS.filter(c => 
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      c.email.toLowerCase().includes(searchTerm.toLowerCase())
    ).slice(0, 50); // Show only top 50 in list for performance
  }, [searchTerm]);

  const analyze = async (customer: Customer) => {
    setSelectedCustomer(customer);
    setLoading(true);
    try {
      const result = await geminiService.analyzeCustomerData(JSON.stringify(customer));
      setAnalysis(result);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const runBatchAI = async () => {
    setBatchLoading(true);
    // Summarize segment distribution for AI
    const summary = MOCK_CUSTOMERS.reduce((acc: any, c) => {
      acc[c.segment] = (acc[c.segment] || 0) + 1;
      return acc;
    }, {});
    
    try {
      const result = await geminiService.generateBatchPredictions(JSON.stringify(summary));
      setBatchPredictions(result);
    } catch (err) {
      console.error(err);
    } finally {
      setBatchLoading(false);
    }
  };

  const exportAllToCSV = () => {
    const headers = ['ID', 'Name', 'Email', 'Segment', 'Interests', 'Total Spent', 'Last Purchase'];
    const rows = MOCK_CUSTOMERS.map(c => [
      c.id,
      c.name,
      c.email,
      c.segment,
      c.interests.join('; '),
      c.totalSpent,
      c.lastPurchase
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(e => e.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'JK_REV_AI_Customers_1000.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToPDF = () => {
    if (!selectedCustomer || !analysis) return;
    setExporting(true);
    
    try {
      const doc = new jsPDF();
      const margin = 15;
      let y = margin;

      doc.setFontSize(22);
      doc.setTextColor(220, 38, 38); // Red-600
      doc.text("JK-REV-AI: Customer Insight Report", margin, y);
      y += 15;

      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text(`Customer: ${selectedCustomer.name}`, margin, y);
      y += 8;
      doc.text(`Email: ${selectedCustomer.email}`, margin, y);
      y += 8;
      doc.text(`Segment: ${selectedCustomer.segment}`, margin, y);
      y += 15;

      doc.setFontSize(16);
      doc.setTextColor(220, 38, 38);
      doc.text("Executive Summary", margin, y);
      y += 10;
      doc.setFontSize(11);
      doc.setTextColor(60, 60, 60);
      const summaryLines = doc.splitTextToSize(analysis.summary, 180);
      doc.text(summaryLines, margin, y);
      y += (summaryLines.length * 6) + 10;

      doc.setFontSize(16);
      doc.setTextColor(220, 38, 38);
      doc.text("AI Generated Persona", margin, y);
      y += 10;
      doc.setFontSize(11);
      doc.setTextColor(60, 60, 60);
      doc.text(analysis.suggestedPersona, margin, y);
      y += 15;

      doc.setFontSize(16);
      doc.setTextColor(220, 38, 38);
      doc.text("Strategic Marketing Angles", margin, y);
      y += 10;
      doc.setFontSize(11);
      doc.setTextColor(60, 60, 60);
      analysis.marketingAngles.forEach((angle: string) => {
        const lines = doc.splitTextToSize(`- ${angle}`, 180);
        doc.text(lines, margin, y);
        y += (lines.length * 6) + 2;
      });

      doc.save(`JK_RevAI_Insight_${selectedCustomer.name.replace(/\s+/g, '_')}.pdf`);
    } catch (error) {
      console.error("PDF Export failed:", error);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Top Action Bar */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-slate-900 border border-slate-800 p-4 rounded-xl gap-4">
        <div className="flex items-center gap-3">
          <span className="text-2xl">👥</span>
          <div>
            <h2 className="font-bold text-slate-100">Enterprise Database</h2>
            <p className="text-xs text-slate-500">{MOCK_CUSTOMERS.length} total records loaded</p>
          </div>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <button 
            onClick={runBatchAI}
            disabled={batchLoading}
            className="flex-1 md:flex-none px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2"
          >
            {batchLoading ? 'PROCESSING...' : '⚡ BATCH PREDICTIONS'}
          </button>
          <button 
            onClick={exportAllToCSV}
            className="flex-1 md:flex-none px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2"
          >
            📊 DOWNLOAD CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Customer List (1/3 width) */}
        <div className="space-y-4">
          <div className="relative">
             <input 
               type="text" 
               placeholder="Search 1,000 customers..." 
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 pl-10 pr-4 text-sm text-slate-200 focus:ring-1 focus:ring-red-600 outline-none"
             />
             <span className="absolute left-3 top-2.5 opacity-40">🔍</span>
          </div>
          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
            {filteredCustomers.map((customer) => (
              <button
                key={customer.id}
                onClick={() => analyze(customer)}
                className={`w-full text-left p-3 rounded-lg border transition-all ${
                  selectedCustomer?.id === customer.id
                    ? 'bg-slate-800 border-red-600/50 ring-1 ring-red-600/20'
                    : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div className="truncate pr-2">
                    <h4 className="font-bold text-slate-100 text-sm truncate">{customer.name}</h4>
                    <p className="text-[10px] text-slate-500 truncate">{customer.email}</p>
                  </div>
                  <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded uppercase ${
                    customer.segment === 'Collector' ? 'bg-amber-500/10 text-amber-500' :
                    customer.segment === 'Racer' ? 'bg-red-500/10 text-red-500' :
                    customer.segment === 'Restorer' ? 'bg-blue-500/10 text-blue-500' : 'bg-slate-700 text-slate-300'
                  }`}>
                    {customer.segment}
                  </span>
                </div>
              </button>
            ))}
            {filteredCustomers.length === 0 && (
              <p className="text-center text-slate-600 py-8 text-sm italic">No matches found in database.</p>
            )}
          </div>
        </div>

        {/* Dynamic Detail View (2/3 width) */}
        <div className="lg:col-span-2 space-y-6">
          {batchPredictions && !loading && (
             <div className="bg-gradient-to-br from-purple-900/20 to-slate-900 border border-purple-500/30 rounded-xl p-6 animate-in zoom-in duration-300">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-purple-400 font-bold uppercase tracking-widest text-xs mb-1">AI Aggregate Predictions</h3>
                    <p className="text-xl font-bold text-slate-100">Market Intelligence Pulse</p>
                  </div>
                  <div className="bg-purple-600 text-white text-[10px] font-bold px-2 py-1 rounded">
                    CONFIDENCE: {Math.floor(batchPredictions.confidenceScore * 100)}%
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-[10px] font-bold text-slate-500 uppercase mb-2">Quarterly Trends</h4>
                      <div className="flex flex-wrap gap-2">
                        {batchPredictions.trendingCategories.map((t: string, i: number) => (
                          <span key={i} className="bg-purple-600/10 border border-purple-600/30 text-purple-400 text-[10px] font-bold px-2 py-1 rounded-full italic">
                            #{t}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h4 className="text-[10px] font-bold text-slate-500 uppercase mb-2">Churn Risk Segments</h4>
                      <ul className="space-y-1">
                        {batchPredictions.churnRiskSegments.map((s: string, i: number) => (
                          <li key={i} className="text-xs text-slate-400 flex items-center gap-2">
                            <span className="w-1 h-1 bg-red-500 rounded-full"></span> {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className="bg-slate-950/50 p-4 rounded-lg border border-slate-800">
                    <h4 className="text-[10px] font-bold text-slate-500 uppercase mb-2">Inventory Focus Recommendation</h4>
                    <p className="text-sm text-slate-300 leading-relaxed italic">
                      "{batchPredictions.inventoryFocus}"
                    </p>
                  </div>
                </div>
             </div>
          )}

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 min-h-[400px] relative">
            {!selectedCustomer ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-600 space-y-2">
                <span className="text-5xl opacity-20">🔎</span>
                <p>Select a customer from the database for individual analysis</p>
              </div>
            ) : loading ? (
              <div className="h-full flex flex-col items-center justify-center space-y-4 py-20">
                <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-slate-400 font-medium animate-pulse uppercase tracking-widest text-xs">Parsing Persona Attributes...</p>
              </div>
            ) : analysis ? (
              <div className="space-y-6 animate-in fade-in zoom-in duration-300">
                <div className="flex justify-between items-center pb-4 border-b border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-red-600 flex items-center justify-center text-xl shadow-lg shadow-red-900/40">
                      🤖
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-slate-100">{selectedCustomer.name}</h3>
                      <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Digital Twin Prediction</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-slate-500 uppercase font-bold">Total LTV</p>
                    <p className="text-lg font-bold text-emerald-500">${selectedCustomer.totalSpent.toLocaleString()}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <section className="space-y-4">
                    <div>
                      <h4 className="text-xs font-bold text-red-500 uppercase tracking-widest mb-2">Strategy Summary</h4>
                      <p className="text-slate-300 leading-relaxed text-sm">
                        {analysis.summary}
                      </p>
                    </div>
                    <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700">
                      <h4 className="text-[10px] font-bold text-slate-500 uppercase mb-1">Target Persona</h4>
                      <p className="text-slate-100 font-medium text-sm">{analysis.suggestedPersona}</p>
                    </div>
                  </section>

                  <section className="space-y-4">
                    <div>
                      <h4 className="text-xs font-bold text-red-500 uppercase tracking-widest mb-2">Marketing Angles</h4>
                      <ul className="grid grid-cols-1 gap-2">
                        {analysis.marketingAngles.map((angle: string, i: number) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-slate-400 group">
                            <span className="text-red-500 mt-1 group-hover:translate-x-1 transition-transform">▶</span>
                            {angle}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </section>
                </div>

                <div className="pt-6 flex gap-3 border-t border-slate-800">
                  <button 
                    onClick={() => setActiveTab('emails')}
                    className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-bold transition-all shadow-lg shadow-red-900/20 uppercase tracking-widest"
                  >
                    🚀 Launch Campaign
                  </button>
                  <button 
                    onClick={exportToPDF}
                    disabled={exporting}
                    className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-sm font-bold transition-all disabled:opacity-50 uppercase tracking-widest"
                  >
                    {exporting ? 'EXPORTING...' : '📄 SAVE INSIGHT PDF'}
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerInsights;
