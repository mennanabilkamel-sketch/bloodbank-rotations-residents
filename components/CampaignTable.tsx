import React, { useState } from 'react';
import { Campaign, Resident } from '../types';
import { CalendarPlus, Edit2, Save, X, Phone, User, Stethoscope, Link as LinkIcon, Check, MessageSquareShare } from 'lucide-react';

interface CampaignTableProps {
  campaigns: Campaign[];
  residents: Resident[];
  onAddCampaign: (name: string, date: string) => void;
  onUpdateCampaign: (id: string, updates: Partial<Campaign>) => void;
  nextResidentIndex: number;
}

export const CampaignTable: React.FC<CampaignTableProps> = ({ 
  campaigns, 
  residents, 
  onAddCampaign, 
  onUpdateCampaign,
  nextResidentIndex
}) => {
  const [newCampaignName, setNewCampaignName] = useState('');
  const [newCampaignDate, setNewCampaignDate] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ hoName: '', hoPhone: '' });
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeResidents = residents.filter(r => (r.status || 'active') === 'active');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCampaignName && newCampaignDate) {
      onAddCampaign(newCampaignName, newCampaignDate);
      setNewCampaignName('');
      setNewCampaignDate('');
    }
  };

  const startEdit = (c: Campaign) => {
    setEditingId(c.id);
    setEditForm({ hoName: c.houseOfficerName, hoPhone: c.houseOfficerPhone });
  };

  const saveEdit = () => {
    if (editingId) {
      onUpdateCampaign(editingId, {
        houseOfficerName: editForm.hoName,
        houseOfficerPhone: editForm.hoPhone
      });
      setEditingId(null);
    }
  };

  // Helper to format date with weekday safely avoiding timezone issues
  const formatDateWithDay = (dateStr: string) => {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const year = parseInt(parts[0]);
      const month = parseInt(parts[1]) - 1;
      const day = parseInt(parts[2]);
      const date = new Date(year, month, day);
      return date.toLocaleDateString('en-US', { 
        weekday: 'short', // e.g. Mon
        year: 'numeric', 
        month: 'short', // e.g. Oct
        day: 'numeric' 
      });
    }
    return dateStr;
  };

  const copyMessage = (campaign: Campaign) => {
    const url = `${window.location.origin}${window.location.pathname}?campaignId=${campaign.id}`;
    const formattedDate = formatDateWithDay(campaign.date);
    
    // Construct the notification message
    const message = `📢 *New Campaign Assignment*\n\n` +
      `You have been assigned to the following blood donation campaign:\n` +
      `🏥 *Campaign:* ${campaign.name}\n` +
      `📅 *Date:* ${formattedDate}\n\n` +
      `Please confirm receipt and provide the House Officer's name and phone number using the link below as soon as possible:\n` +
      `🔗 ${url}`;

    navigator.clipboard.writeText(message).then(() => {
      setCopiedId(campaign.id);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  const getResident = (id: string | null) => residents.find(r => r.id === id);
  
  const getNextResidentName = () => {
    if (activeResidents.length === 0) return 'No active residents';
    // Use modulo to handle index if list size changed
    const index = nextResidentIndex % activeResidents.length;
    return activeResidents[index]?.name || 'Unknown';
  };

  // Sort campaigns by date descending (newest first)
  const sortedCampaigns = [...campaigns].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
          <CalendarPlus className="w-5 h-5 text-primary" />
          Schedule New Campaign
        </h2>
        
        <form onSubmit={handleAdd} className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <label className="block text-sm font-medium text-slate-700 mb-1">Campaign Name</label>
            <input
              type="text"
              required
              value={newCampaignName}
              onChange={(e) => setNewCampaignName(e.target.value)}
              placeholder="e.g. Downtown Blood Drive"
              className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <div className="flex-1 w-full">
            <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
            <input
              type="date"
              required
              value={newCampaignDate}
              onChange={(e) => setNewCampaignDate(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <div className="w-full md:w-auto">
             <div className="text-xs text-slate-500 mb-2">Next up: <span className="font-semibold text-primary">{getNextResidentName()}</span></div>
            <button
              type="submit"
              disabled={activeResidents.length === 0}
              className="w-full md:w-auto bg-primary text-white font-medium py-2 px-6 rounded-lg hover:bg-rose-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Assign & Add
            </button>
          </div>
        </form>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-sm uppercase tracking-wider">
                <th className="p-4 font-semibold">Date</th>
                <th className="p-4 font-semibold">Campaign</th>
                <th className="p-4 font-semibold">Assigned Resident</th>
                <th className="p-4 font-semibold">House Officer</th>
                <th className="p-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedCampaigns.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-400">
                    No campaigns scheduled yet.
                  </td>
                </tr>
              ) : (
                sortedCampaigns.map((campaign) => {
                  const resident = getResident(campaign.assignedResidentId);
                  const isEditing = editingId === campaign.id;

                  return (
                    <tr key={campaign.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-4 text-slate-800 font-medium whitespace-nowrap">
                        {formatDateWithDay(campaign.date)}
                      </td>
                      <td className="p-4 text-slate-800">
                        {campaign.name}
                      </td>
                      <td className="p-4">
                        {resident ? (
                          <div className="flex flex-col">
                            <span className="font-medium text-slate-900 flex items-center gap-1.5">
                              <User className="w-3.5 h-3.5 text-primary" /> {resident.name}
                              {resident.status === 'on_hold' && (
                                <span className="text-[10px] bg-slate-200 text-slate-600 px-1.5 rounded-full">On Hold</span>
                              )}
                            </span>
                            <span className="text-xs text-slate-500 flex items-center gap-1.5">
                              <Phone className="w-3 h-3" /> {resident.phoneNumber}
                            </span>
                          </div>
                        ) : (
                          <span className="text-red-500 text-sm">Unassigned</span>
                        )}
                      </td>
                      <td className="p-4">
                        {isEditing ? (
                          <div className="space-y-2">
                            <input
                              type="text"
                              placeholder="HO Name"
                              value={editForm.hoName}
                              onChange={(e) => setEditForm(prev => ({...prev, hoName: e.target.value}))}
                              className="w-full px-2 py-1 text-sm border rounded"
                            />
                            <input
                              type="text"
                              placeholder="HO Phone"
                              value={editForm.hoPhone}
                              onChange={(e) => setEditForm(prev => ({...prev, hoPhone: e.target.value}))}
                              className="w-full px-2 py-1 text-sm border rounded"
                            />
                          </div>
                        ) : (
                           campaign.houseOfficerName ? (
                            <div className="flex flex-col">
                              <span className="font-medium text-slate-900 flex items-center gap-1.5">
                                <Stethoscope className="w-3.5 h-3.5 text-blue-600" /> {campaign.houseOfficerName}
                              </span>
                              <span className="text-xs text-slate-500 flex items-center gap-1.5">
                                <Phone className="w-3 h-3" /> {campaign.houseOfficerPhone}
                              </span>
                            </div>
                           ) : (
                             <div className="flex items-center gap-2">
                               <span className="text-slate-400 italic text-sm">Pending...</span>
                               <button 
                                 onClick={() => copyMessage(campaign)}
                                 className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded-full hover:bg-blue-100 flex items-center gap-1"
                               >
                                 <MessageSquareShare className="w-3 h-3" /> Send Msg
                               </button>
                             </div>
                           )
                        )}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          {isEditing ? (
                            <div className="flex gap-2">
                              <button onClick={saveEdit} className="p-1.5 bg-green-100 text-green-700 rounded hover:bg-green-200">
                                <Save className="w-4 h-4" />
                              </button>
                              <button onClick={() => setEditingId(null)} className="p-1.5 bg-red-100 text-red-700 rounded hover:bg-red-200">
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <>
                              <button 
                                onClick={() => startEdit(campaign)}
                                className="p-1.5 text-slate-400 hover:text-primary hover:bg-slate-100 rounded transition-colors"
                                title="Edit Manually"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              
                              <button
                                onClick={() => copyMessage(campaign)}
                                className={`p-1.5 rounded transition-colors flex items-center gap-1 text-sm ${
                                  copiedId === campaign.id 
                                    ? 'bg-green-100 text-green-700' 
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                                title="Copy Notification Message"
                              >
                                {copiedId === campaign.id ? (
                                  <>
                                    <Check className="w-4 h-4" /> Copied
                                  </>
                                ) : (
                                  <>
                                    <MessageSquareShare className="w-4 h-4" /> Msg
                                  </>
                                )}
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};