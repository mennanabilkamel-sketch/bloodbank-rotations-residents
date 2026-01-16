import React, { useState, useEffect } from 'react';
import { Cloud, Lock, Unlock, RefreshCw, FilePlus, Save, Download, AlertCircle, X, Check } from 'lucide-react';
import { AppData } from '../types';
import * as GoogleSheets from '../services/googleSheets';

interface CloudSyncProps {
  currentData: AppData;
  onLoadData: (data: AppData) => void;
}

export const CloudSync: React.FC<CloudSyncProps> = ({ currentData, onLoadData }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [spreadsheetId, setSpreadsheetId] = useState(() => localStorage.getItem('bloodbank_sheet_id') || '');
  const [status, setStatus] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [clientId, setClientId] = useState(process.env.GOOGLE_CLIENT_ID || '');
  const [apiKey, setApiKey] = useState(process.env.GOOGLE_API_KEY || '');
  const [showConfig, setShowConfig] = useState(!process.env.GOOGLE_CLIENT_ID);

  // Initialize GAPI
  const initClient = async () => {
    if (!clientId) {
      setStatus('Please enter a Client ID to start.');
      return;
    }
    
    setIsLoading(true);
    try {
      await GoogleSheets.initGapi(clientId, apiKey);
      setStatus('Google API initialized.');
      // Check if already signed in
      const token = window.gapi.client.getToken();
      setIsAuthenticated(!!token);
    } catch (err: any) {
      console.error(err);
      setStatus(`Initialization failed: ${err.message || JSON.stringify(err)}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignIn = async () => {
    try {
      await GoogleSheets.handleAuthClick();
      setIsAuthenticated(true);
      setStatus('Signed in successfully.');
    } catch (err: any) {
      setStatus('Sign in failed.');
    }
  };

  const handleSignOut = () => {
    GoogleSheets.handleSignOut();
    setIsAuthenticated(false);
    setStatus('Signed out.');
  };

  const handleCreateSheet = async () => {
    if (!isAuthenticated) return;
    setIsLoading(true);
    setStatus('Creating new spreadsheet...');
    try {
      const id = await GoogleSheets.createSpreadsheet(`BloodBank_DB_${new Date().toISOString().split('T')[0]}`);
      setSpreadsheetId(id);
      localStorage.setItem('bloodbank_sheet_id', id);
      setStatus('Spreadsheet created! ID saved.');
      // Initial save
      await GoogleSheets.saveToSheet(id, currentData);
      setStatus('Initial data saved to new sheet.');
    } catch (err: any) {
      setStatus(`Creation failed: ${err.result?.error?.message || 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!spreadsheetId) {
      setStatus('No Spreadsheet ID provided.');
      return;
    }
    setIsLoading(true);
    try {
      await GoogleSheets.saveToSheet(spreadsheetId, currentData);
      setStatus(`Data saved successfully at ${new Date().toLocaleTimeString()}`);
      localStorage.setItem('bloodbank_sheet_id', spreadsheetId);
    } catch (err: any) {
      setStatus(`Save failed: ${err.result?.error?.message || 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoad = async () => {
    if (!spreadsheetId) {
      setStatus('No Spreadsheet ID provided.');
      return;
    }
    setIsLoading(true);
    try {
      const data = await GoogleSheets.loadFromSheet(spreadsheetId);
      if (data) {
        onLoadData(data);
        localStorage.setItem('bloodbank_sheet_id', spreadsheetId);
        setStatus(`Data loaded successfully at ${new Date().toLocaleTimeString()}`);
      } else {
        setStatus('Sheet is empty or has invalid data.');
      }
    } catch (err: any) {
      setStatus(`Load failed: ${err.message || 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Auto-init if client ID is present in env
  useEffect(() => {
    if (process.env.GOOGLE_CLIENT_ID) {
      initClient();
    }
  }, []);

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 left-6 bg-white text-slate-600 p-4 rounded-full shadow-lg border border-slate-200 hover:text-blue-600 hover:scale-105 transition-all z-50 flex items-center gap-2 group"
        title="Cloud Sync"
      >
        <Cloud className="w-6 h-6" />
        <span className="w-0 overflow-hidden group-hover:w-auto group-hover:pr-2 transition-all duration-300 font-medium whitespace-nowrap">Cloud Sync</span>
      </button>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="bg-slate-900 text-white p-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Cloud className="w-5 h-5 text-blue-400" />
            <h2 className="font-bold text-lg">Google Sheets Sync</h2>
          </div>
          <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Status Bar */}
          <div className={`p-3 rounded-lg text-sm flex items-start gap-2 ${status.includes('fail') ? 'bg-red-50 text-red-700' : 'bg-slate-50 text-slate-700'}`}>
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span className="break-all">{status || 'Ready to sync.'}</span>
          </div>

          {/* Config Section (Collapsible) */}
          <div className="space-y-2">
             <div className="flex justify-between items-center">
               <label className="text-xs font-bold text-slate-500 uppercase">Configuration</label>
               <button onClick={() => setShowConfig(!showConfig)} className="text-xs text-blue-600 hover:underline">
                 {showConfig ? 'Hide' : 'Edit Credentials'}
               </button>
             </div>
             
             {showConfig && (
               <div className="bg-slate-50 p-4 rounded-lg space-y-3 border border-slate-200">
                  <div className="text-xs text-slate-500 mb-2">
                    To use sync, you need a Google Cloud Project with <strong>Google Sheets API</strong> enabled.
                    Enter your Client ID (OAuth 2.0) here.
                  </div>
                  <input
                    type="text"
                    placeholder="OAuth 2.0 Client ID"
                    value={clientId}
                    onChange={(e) => setClientId(e.target.value)}
                    className="w-full text-xs p-2 border rounded"
                  />
                  <input
                    type="text"
                    placeholder="API Key (Optional)"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    className="w-full text-xs p-2 border rounded"
                  />
                  <button 
                    onClick={initClient} 
                    disabled={isLoading}
                    className="w-full bg-slate-800 text-white py-1.5 rounded text-xs font-medium hover:bg-slate-700"
                  >
                    Initialize / Update
                  </button>
               </div>
             )}
          </div>

          {/* Auth Section */}
          <div className="flex justify-between items-center py-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${isAuthenticated ? 'bg-green-500' : 'bg-red-400'}`} />
              <span className="font-medium text-slate-700">{isAuthenticated ? 'Authenticated' : 'Not Connected'}</span>
            </div>
            {isAuthenticated ? (
              <button onClick={handleSignOut} className="text-sm text-red-500 hover:underline flex items-center gap-1">
                <Lock className="w-3 h-3" /> Sign Out
              </button>
            ) : (
              <button 
                onClick={handleSignIn} 
                disabled={isLoading}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                <Unlock className="w-4 h-4" /> Sign In with Google
              </button>
            )}
          </div>

          {/* Sync Actions */}
          <div className={`space-y-4 ${!isAuthenticated ? 'opacity-50 pointer-events-none' : ''}`}>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Spreadsheet ID</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={spreadsheetId}
                  onChange={(e) => setSpreadsheetId(e.target.value)}
                  placeholder="Paste ID from URL (e.g. 1BxiM...)"
                  className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
                <button 
                  onClick={handleCreateSheet}
                  disabled={isLoading}
                  className="bg-slate-100 text-slate-700 px-3 py-2 rounded-lg hover:bg-slate-200 border border-slate-200 text-sm font-medium flex items-center gap-1"
                  title="Create New Sheet"
                >
                  <FilePlus className="w-4 h-4" /> New
                </button>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Share this ID with other users to access the same data.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <button
                onClick={handleSave}
                disabled={isLoading || !spreadsheetId}
                className="flex flex-col items-center justify-center p-4 bg-blue-50 text-blue-700 rounded-xl hover:bg-blue-100 transition-colors border border-blue-100"
              >
                <Save className="w-6 h-6 mb-2" />
                <span className="font-bold text-sm">Save to Cloud</span>
                <span className="text-xs opacity-75">Overwrites Sheet</span>
              </button>

              <button
                onClick={handleLoad}
                disabled={isLoading || !spreadsheetId}
                className="flex flex-col items-center justify-center p-4 bg-emerald-50 text-emerald-700 rounded-xl hover:bg-emerald-100 transition-colors border border-emerald-100"
              >
                <Download className="w-6 h-6 mb-2" />
                <span className="font-bold text-sm">Load from Cloud</span>
                <span className="text-xs opacity-75">Overwrites App</span>
              </button>
            </div>
            
            {/* Autosave Hint */}
            <div className="text-center text-xs text-slate-400 pt-2">
              Tip: Always save after making major changes.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};