
import React, { useState, useEffect } from 'react';
import { geminiService } from '../geminiService';

const DeploymentPlan: React.FC = () => {
  const [plan, setPlan] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    fetchPlan();
  }, []);

  const fetchPlan = async () => {
    setLoading(true);
    try {
      const result = await geminiService.generateDeploymentPlan();
      setPlan(result);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { title: 'Cloud Infrastructure', icon: '☁️' },
    { title: 'Data Processing', icon: '⚡' },
    { title: 'AI Model Edge', icon: '🧠' },
    { title: 'Global Delivery', icon: '🌎' },
  ];

  if (loading) return (
    <div className="h-96 flex flex-col items-center justify-center space-y-4">
      <div className="w-16 h-1 bg-slate-800 rounded-full overflow-hidden">
        <div className="h-full bg-red-600 animate-progress w-full"></div>
      </div>
      <p className="text-slate-500 font-oswald animate-pulse">GENERATING CLOUD BLUEPRINT...</p>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 relative overflow-hidden">
        {/* Decorative element */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/5 blur-[100px] rounded-full -mr-32 -mt-32"></div>

        <div className="flex flex-col md:flex-row gap-8 items-start">
          <div className="md:w-1/3 space-y-6">
            <h3 className="text-2xl font-bold font-oswald text-slate-200">System Architecture</h3>
            <div className="space-y-4">
              {steps.map((step, i) => (
                <button
                  key={i}
                  onClick={() => setActiveStep(i)}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-all ${
                    activeStep === i ? 'bg-red-600 border-red-500 shadow-lg shadow-red-900/30' : 'bg-slate-800 border-slate-700 opacity-60'
                  }`}
                >
                  <span className="text-2xl">{step.icon}</span>
                  <span className="font-bold uppercase tracking-wider text-sm">{step.title}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="md:w-2/3 space-y-6">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 min-h-[300px]">
              {activeStep === 0 && (
                <div className="space-y-4 animate-in slide-in-from-right-4">
                  <h4 className="text-red-500 font-bold uppercase text-xs">Infrastructure Components</h4>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {plan?.cloudInfrastructure.map((item: string, i: number) => (
                      <div key={i} className="flex items-center gap-3 p-3 bg-slate-900 border border-slate-800 rounded-lg">
                        <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                        <span className="text-xs text-slate-300 font-medium">{item}</span>
                      </div>
                    ))}
                  </ul>
                  <p className="text-sm text-slate-400 mt-4 leading-relaxed">
                    Utilizing Google Cloud Platform for primary hosting. AI models are served via Vertex AI endpoints for minimal latency.
                  </p>
                </div>
              )}
              {activeStep === 1 && (
                <div className="space-y-4 animate-in slide-in-from-right-4">
                  <h4 className="text-red-500 font-bold uppercase text-xs">Web Deployment Strategy</h4>
                  <div className="p-4 bg-slate-900 border border-slate-800 rounded-lg">
                     <p className="text-sm text-slate-300 leading-relaxed italic">
                       "{plan?.webDeployment}"
                     </p>
                  </div>
                </div>
              )}
              {activeStep === 2 && (
                <div className="space-y-4 animate-in slide-in-from-right-4">
                  <h4 className="text-red-500 font-bold uppercase text-xs">Mobile Engagement Hub</h4>
                   <div className="p-4 bg-slate-900 border border-slate-800 rounded-lg">
                     <p className="text-sm text-slate-300 leading-relaxed italic">
                       "{plan?.mobileEngagement}"
                     </p>
                  </div>
                </div>
              )}
              {activeStep === 3 && (
                <div className="space-y-4 animate-in slide-in-from-right-4">
                  <h4 className="text-red-500 font-bold uppercase text-xs">Monitoring & Scalability</h4>
                   <div className="p-4 bg-slate-900 border border-slate-800 rounded-lg">
                     <p className="text-sm text-slate-300 leading-relaxed italic">
                       "{plan?.monitoringStrategy}"
                     </p>
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-4">
               <button className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-bold text-sm uppercase flex items-center justify-center gap-2">
                 📄 DOWNLOAD PDF PLAN
               </button>
               <button className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-bold text-sm uppercase flex items-center justify-center gap-2">
                 📽️ EXPORT VIDEO PITCH
               </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeploymentPlan;
