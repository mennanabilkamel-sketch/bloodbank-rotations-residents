import React, { useState, useEffect } from 'react';
import { Resident, Campaign, AppData, Tab } from './types';
import { ResidentManager } from './components/ResidentManager';
import { CampaignTable } from './components/CampaignTable';
import { ResidentCampaignForm } from './components/ResidentCampaignForm';
import { StatsBoard } from './components/StatsBoard';
import { AIAssistant } from './components/AIAssistant';
import { CloudSync } from './components/CloudSync';
import { Users, Calendar, BarChart2, Heart } from 'lucide-react';

const STORAGE_KEY = 'bloodbank_data_v1';

const App: React.FC = () => {
  // Use lazy initialization to ensure data is available on first render
  // This is critical for parsing URL params and finding the campaign immediately
  const [residents, setResidents] = useState<Resident[]>(() => {
    if (typeof window === 'undefined') return [];
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved).residents || [] : [];
  });

  const [campaigns, setCampaigns] = useState<Campaign[]>(() => {
    if (typeof window === 'undefined') return [];
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved).campaigns || [] : [];
  });

  const [nextResidentIndex, setNextResidentIndex] = useState(() => {
    if (typeof window === 'undefined') return 0;
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved).nextResidentIndex || 0 : 0;
  });

  const [activeTab, setActiveTab] = useState<Tab>(Tab.CAMPAIGNS);

  // Check for campaignId in URL (Resident View Mode)
  const queryParams = new URLSearchParams(window.location.search);
  const residentViewCampaignId = queryParams.get('campaignId');
  const residentViewCampaign = campaigns.find(c => c.id === residentViewCampaignId);

  // Save data to localStorage whenever it changes
  useEffect(() => {
    const data: AppData = { residents, campaigns, nextResidentIndex };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [residents, campaigns, nextResidentIndex]);

  const handleAddCampaign = (name: string, date: string) => {
    // Filter active residents only
    const activeResidents = residents.filter(r => (r.status || 'active') === 'active');

    if (activeResidents.length === 0) {
      alert("Please add active residents first! Check if residents are on hold.");
      return;
    }

    // Use modulo in case list size changed (e.g. resident put on hold)
    const safeIndex = nextResidentIndex % activeResidents.length;
    const assignedResident = activeResidents[safeIndex];
    
    const newCampaign: Campaign = {
      id: crypto.randomUUID(),
      name,
      date,
      assignedResidentId: assignedResident.id,
      houseOfficerName: '',
      houseOfficerPhone: '',
      createdAt: Date.now()
    };

    setCampaigns([...campaigns, newCampaign]);
    // Increment index based on active list length
    setNextResidentIndex((prev) => (prev + 1));
  };

  const handleUpdateCampaign = (id: string, updates: Partial<Campaign>) => {
    setCampaigns(campaigns.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  const handleCloudLoad = (data: AppData) => {
    if (confirm('This will overwrite your current local data with the data from the cloud. Are you sure?')) {
      setResidents(data.residents || []);
      setCampaigns(data.campaigns || []);
      setNextResidentIndex(data.nextResidentIndex || 0);
    }
  };

  // If we are in "Resident View Mode" (campaignId is in URL)
  if (residentViewCampaignId) {
    if (residentViewCampaign) {
      const assignedResident = residents.find(r => r.id === residentViewCampaign.assignedResidentId);
      return (
        <ResidentCampaignForm 
          campaign={residentViewCampaign}
          resident={assignedResident}
          onSubmit={(hoName, hoPhone) => handleUpdateCampaign(residentViewCampaignId, { houseOfficerName: hoName, houseOfficerPhone: hoPhone })}
        />
      );
    } else {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center">
          <div className="text-center p-8">
            <h1 className="text-2xl font-bold text-slate-800 mb-2">Campaign Not Found</h1>
            <p className="text-slate-500 mb-6">The link you followed seems to be invalid or the campaign has been removed.</p>
            <button 
              onClick={() => window.location.href = window.location.pathname}
              className="text-primary hover:underline"
            >
              Go to Homepage
            </button>
          </div>
        </div>
      );
    }
  }

  // Normal Admin Dashboard View
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-primary text-white p-2 rounded-lg">
              <Heart className="w-5 h-5 fill-current" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 hidden sm:block">
              BloodBank Rotations
            </h1>
            <h1 className="text-xl font-bold text-slate-900 sm:hidden">
              BBR
            </h1>
          </div>
          
          <nav className="flex space-x-1">
            <button
              onClick={() => setActiveTab(Tab.CAMPAIGNS)}
              className={`px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                activeTab === Tab.CAMPAIGNS ? 'bg-slate-100 text-primary' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span className="hidden sm:inline">Campaigns</span>
            </button>
            <button
              onClick={() => setActiveTab(Tab.RESIDENTS)}
              className={`px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                activeTab === Tab.RESIDENTS ? 'bg-slate-100 text-primary' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Users className="w-4 h-4" />
              <span className="hidden sm:inline">Residents</span>
            </button>
            <button
              onClick={() => setActiveTab(Tab.STATS)}
              className={`px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                activeTab === Tab.STATS ? 'bg-slate-100 text-primary' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <BarChart2 className="w-4 h-4" />
              <span className="hidden sm:inline">Stats</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === Tab.CAMPAIGNS && (
          <CampaignTable
            campaigns={campaigns}
            residents={residents}
            onAddCampaign={handleAddCampaign}
            onUpdateCampaign={handleUpdateCampaign}
            nextResidentIndex={nextResidentIndex}
          />
        )}
        
        {activeTab === Tab.RESIDENTS && (
          <ResidentManager
            residents={residents}
            setResidents={setResidents}
          />
        )}
        
        {activeTab === Tab.STATS && (
          <StatsBoard
            residents={residents}
            campaigns={campaigns}
          />
        )}
      </main>

      {/* Cloud Sync Integration */}
      <CloudSync 
        currentData={{ residents, campaigns, nextResidentIndex }} 
        onLoadData={handleCloudLoad}
      />

      {/* AI Integration */}
      <AIAssistant data={{ residents, campaigns, nextResidentIndex }} />
    </div>
  );
};

export default App;