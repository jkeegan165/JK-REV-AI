
import React, { useState, useEffect, useRef } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import CustomerInsights from './components/CustomerInsights';
import CampaignBuilder from './components/CampaignBuilder';
import DeploymentPlan from './components/DeploymentPlan';
import Showroom from './components/Showroom';
import EmailCampaigns from './components/EmailCampaigns';
import { MOCK_INVENTORY, getVehicleAiPrompt } from './constants';
import { geminiService } from './geminiService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [aiImages, setAiImages] = useState<Record<string, string>>({});
  const [generatingIds, setGeneratingIds] = useState<Set<string>>(new Set());
  const autoGenStarted = useRef(false);

  // Background generation of AI visuals
  useEffect(() => {
    if (!autoGenStarted.current) {
      autoGenStarted.current = true;
      const startAutoGeneration = async () => {
        for (const item of MOCK_INVENTORY) {
          // Check if already generated (might happen if user manually triggers)
          if (!aiImages[item.id]) {
            setGeneratingIds(prev => new Set(prev).add(item.id));
            try {
              const prompt = getVehicleAiPrompt(item);
              const result = await geminiService.generateMarketingVisual(prompt);
              if (result) {
                setAiImages(prev => ({ ...prev, [item.id]: result }));
              }
            } catch (error) {
              console.error(`AI Generation failed for ${item.id}:`, error);
            } finally {
              setGeneratingIds(prev => {
                const next = new Set(prev);
                next.delete(item.id);
                return next;
              });
            }
            // Wait between generations to avoid rate limits
            await new Promise(resolve => setTimeout(resolve, 1000));
          }
        }
      };
      startAutoGeneration();
    }
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'showroom':
        return (
          <Showroom 
            aiImages={aiImages} 
            setAiImages={setAiImages} 
            generatingIds={generatingIds}
            setGeneratingIds={setGeneratingIds}
          />
        );
      case 'insights':
        return <CustomerInsights setActiveTab={setActiveTab} />;
      case 'emails':
        return <EmailCampaigns />;
      case 'creative':
        return <CampaignBuilder />;
      case 'deployment':
        return <DeploymentPlan />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout 
      activeTab={activeTab} 
      setActiveTab={setActiveTab}
      aiProgress={{ current: Object.keys(aiImages).length, total: MOCK_INVENTORY.length }}
    >
      {renderContent()}
    </Layout>
  );
};

export default App;
