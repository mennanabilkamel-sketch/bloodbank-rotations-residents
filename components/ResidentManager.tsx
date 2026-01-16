import React, { useState } from 'react';
import { Resident, ResidentStatus } from '../types';
import { Plus, Trash2, User, Phone, ArrowUp, ArrowDown, PauseCircle, PlayCircle, Archive } from 'lucide-react';

interface ResidentManagerProps {
  residents: Resident[];
  setResidents: React.Dispatch<React.SetStateAction<Resident[]>>;
}

export const ResidentManager: React.FC<ResidentManagerProps> = ({ residents, setResidents }) => {
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');

  const addResident = () => {
    if (!newName.trim()) return;
    const newResident: Resident = {
      id: crypto.randomUUID(),
      name: newName,
      phoneNumber: newPhone,
      orderIndex: residents.length,
      status: 'active'
    };
    setResidents([...residents, newResident]);
    setNewName('');
    setNewPhone('');
  };

  const removeResident = (id: string) => {
    if (confirm('Are you sure you want to delete this resident permanently?')) {
      setResidents(residents.filter(r => r.id !== id));
    }
  };

  const toggleStatus = (id: string, currentStatus: ResidentStatus = 'active') => {
    const newStatus = currentStatus === 'active' ? 'on_hold' : 'active';
    setResidents(residents.map(r => 
      r.id === id ? { ...r, status: newStatus } : r
    ));
  };

  const moveResident = (index: number, direction: 'up' | 'down', listType: 'active') => {
    // We only reorder within the active list, but we need to reflect that in the main array
    const activeResidents = residents.filter(r => (r.status || 'active') === 'active');
    
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === activeResidents.length - 1) return;

    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    
    const residentA = activeResidents[index];
    const residentB = activeResidents[targetIndex];

    // Find real indices in the main array
    const realIndexA = residents.findIndex(r => r.id === residentA.id);
    const realIndexB = residents.findIndex(r => r.id === residentB.id);

    const newResidents = [...residents];
    // Swap
    newResidents[realIndexA] = residents[realIndexB];
    newResidents[realIndexB] = residents[realIndexA];

    setResidents(newResidents);
  };

  const activeResidents = residents.filter(r => (r.status || 'active') === 'active');
  const onHoldResidents = residents.filter(r => r.status === 'on_hold');

  return (
    <div className="space-y-8">
      {/* Add New Resident Section */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
          <User className="w-5 h-5 text-primary" />
          Add Resident
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <User className="absolute left-3 top-2.5 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Resident Name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <div className="relative">
            <Phone className="absolute left-3 top-2.5 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Phone Number"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <button
            onClick={addResident}
            disabled={!newName}
            className="bg-primary text-white font-medium py-2 px-4 rounded-lg hover:bg-rose-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="w-5 h-5" />
            Add to Pool
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Rotation List */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <PlayCircle className="w-5 h-5 text-green-600" />
                Active Rotation Queue
              </h2>
              <p className="text-slate-500 text-sm mt-1">
                Strict order assignment. Use arrows to reorder.
              </p>
            </div>
            <span className="bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-full">
              {activeResidents.length} Active
            </span>
          </div>

          <div className="space-y-3">
            {activeResidents.length === 0 ? (
              <div className="text-center py-12 text-slate-400 bg-slate-50 rounded-lg border-2 border-dashed border-slate-200">
                No active residents. Add some or restore from hold.
              </div>
            ) : (
              activeResidents.map((resident, index) => (
                <div key={resident.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 bg-white rounded-lg border border-slate-200 hover:border-primary/30 hover:shadow-sm transition-all gap-3">
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-sm shadow-rose-200">
                      {index + 1}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800">{resident.name}</h3>
                      <p className="text-sm text-slate-500 flex items-center gap-1">
                        <Phone className="w-3 h-3" /> {resident.phoneNumber || 'No phone'}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <div className="flex bg-slate-100 rounded-lg p-1 mr-2">
                      <button
                        onClick={() => moveResident(index, 'up', 'active')}
                        disabled={index === 0}
                        className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-white rounded-md disabled:opacity-30 disabled:hover:bg-transparent transition-all"
                        title="Move Up"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => moveResident(index, 'down', 'active')}
                        disabled={index === activeResidents.length - 1}
                        className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-white rounded-md disabled:opacity-30 disabled:hover:bg-transparent transition-all"
                        title="Move Down"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                    </div>

                    <button
                      onClick={() => toggleStatus(resident.id, resident.status)}
                      className="p-2 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors border border-transparent hover:border-amber-200"
                      title="Put On Hold (Remove from rotation)"
                    >
                      <PauseCircle className="w-5 h-5" />
                    </button>
                    
                    <button
                      onClick={() => removeResident(resident.id)}
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="Remove Permanently"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* On Hold List */}
        <div className="bg-slate-50 rounded-xl border border-slate-200 p-6 h-fit">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-slate-700 flex items-center gap-2">
              <Archive className="w-5 h-5 text-slate-500" />
              On Hold List
            </h2>
             <span className="bg-slate-200 text-slate-600 text-xs font-bold px-2 py-1 rounded-full">
              {onHoldResidents.length}
            </span>
          </div>

          <div className="space-y-3">
            {onHoldResidents.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-4">
                No residents on hold.
              </p>
            ) : (
              onHoldResidents.map((resident) => (
                <div key={resident.id} className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm opacity-75 hover:opacity-100 transition-opacity">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <button 
                        onClick={() => toggleStatus(resident.id, 'on_hold')}
                        className="font-semibold text-slate-700 hover:text-primary transition-colors text-left hover:underline decoration-dashed underline-offset-4"
                        title="Click name to Restore"
                      >
                        {resident.name}
                      </button>
                       <p className="text-xs text-slate-500 mt-0.5">{resident.phoneNumber}</p>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={() => toggleStatus(resident.id, 'on_hold')}
                      className="flex-1 bg-green-50 text-green-700 text-xs font-medium py-1.5 px-2 rounded hover:bg-green-100 transition-colors flex items-center justify-center gap-1.5"
                    >
                      <PlayCircle className="w-3.5 h-3.5" /> Restore
                    </button>
                    <button
                      onClick={() => removeResident(resident.id)}
                      className="bg-slate-100 text-slate-500 p-1.5 rounded hover:bg-red-50 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};