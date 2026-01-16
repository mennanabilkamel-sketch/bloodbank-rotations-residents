import React, { useState } from 'react';
import { Campaign, Resident } from '../types';
import { Save, CheckCircle2, Heart, Calendar, User, Phone, Stethoscope } from 'lucide-react';

interface ResidentCampaignFormProps {
  campaign: Campaign;
  resident?: Resident;
  onSubmit: (hoName: string, hoPhone: string) => void;
}

export const ResidentCampaignForm: React.FC<ResidentCampaignFormProps> = ({ campaign, resident, onSubmit }) => {
  const [hoName, setHoName] = useState(campaign.houseOfficerName || '');
  const [hoPhone, setHoPhone] = useState(campaign.houseOfficerPhone || '');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(hoName, hoPhone);
    setSubmitted(true);
  };

  // Safe date formatter
  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const year = parseInt(parts[0]);
      const month = parseInt(parts[1]) - 1;
      const day = parseInt(parts[2]);
      const date = new Date(year, month, day);
      return date.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
    }
    return dateStr;
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center space-y-4 animate-in zoom-in-95 duration-300">
          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Thank You!</h2>
          <p className="text-slate-600">
            The House Officer details for <span className="font-semibold">{campaign.name}</span> have been successfully saved.
          </p>
          <div className="pt-6">
             <button 
              onClick={() => window.location.href = window.location.pathname}
              className="text-sm text-slate-400 hover:text-primary underline"
            >
              Return to Dashboard (Admin only)
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="bg-gradient-to-br from-primary to-rose-700 p-8 text-white text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white to-transparent pointer-events-none" />
          <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner">
            <Heart className="w-8 h-8 fill-white" />
          </div>
          <h1 className="text-2xl font-bold">Campaign Details</h1>
          <p className="text-rose-100 mt-2">Please submit the House Officer information below.</p>
        </div>

        <div className="p-8 space-y-8">
          <div className="bg-slate-50 rounded-xl p-5 space-y-3 border border-slate-100 shadow-sm">
            <div className="flex items-center gap-3 text-slate-600 text-sm uppercase tracking-wide font-semibold">
              <Calendar className="w-4 h-4 text-primary" />
              <span>{formatDate(campaign.date)}</span>
            </div>
            <div className="font-bold text-xl text-slate-900 leading-tight">
              {campaign.name}
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-600 pt-3 border-t border-slate-200/60">
              <User className="w-4 h-4 text-slate-400" />
              Assigned Resident: <span className="font-semibold text-slate-900">{resident?.name || 'Unknown'}</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-4">
                <div className="relative group">
                  <Stethoscope className="absolute left-3 top-3.5 w-5 h-5 text-slate-400 group-focus-within:text-primary transition-colors" />
                  <input
                    type="text"
                    required
                    value={hoName}
                    onChange={(e) => setHoName(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-white rounded-xl border border-slate-200 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all placeholder:text-slate-400"
                    placeholder="House Officer Name"
                  />
                </div>
                
                <div className="relative group">
                  <Phone className="absolute left-3 top-3.5 w-5 h-5 text-slate-400 group-focus-within:text-primary transition-colors" />
                  <input
                    type="tel"
                    required
                    value={hoPhone}
                    onChange={(e) => setHoPhone(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-white rounded-xl border border-slate-200 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all placeholder:text-slate-400"
                    placeholder="House Officer Phone Number"
                  />
                </div>
            </div>

            <button
              type="submit"
              className="w-full bg-primary text-white font-bold py-3.5 px-6 rounded-xl hover:bg-rose-700 active:scale-[0.98] transition-all shadow-lg shadow-rose-500/25 flex items-center justify-center gap-2"
            >
              <Save className="w-5 h-5" />
              Submit Details
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};