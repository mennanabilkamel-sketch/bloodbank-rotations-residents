import { AppData } from '../types';

// Declare global types for Google APIs
declare global {
  interface Window {
    gapi: any;
    google: any;
  }
}

const SCOPES = 'https://www.googleapis.com/auth/spreadsheets';
const DISCOVERY_DOC = 'https://sheets.googleapis.com/$discovery/rest?version=v4';

// Use environment variables or fallback to empty (user must provide if empty)
// Note: For Sheets API via GAPI client, we mainly need Client ID for OAuth.
const CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
const API_KEY = process.env.GOOGLE_API_KEY || ''; 

let tokenClient: any;
let gapiInited = false;
let gisInited = false;

export const initGapi = (clientId: string, apiKey: string) => {
  return new Promise<void>((resolve, reject) => {
    if (gapiInited && gisInited) {
      resolve();
      return;
    }

    const checkGapi = setInterval(() => {
      if (window.gapi && window.google) {
        clearInterval(checkGapi);
        initializeGapiClient(clientId, apiKey).then(() => {
           gapiInited = true;
           initializeGisClient(clientId).then(() => {
             gisInited = true;
             resolve();
           }).catch(reject);
        }).catch(reject);
      }
    }, 100);
  });
};

async function initializeGapiClient(clientId: string, apiKey: string) {
  await window.gapi.client.init({
    apiKey: apiKey,
    discoveryDocs: [DISCOVERY_DOC],
  });
}

async function initializeGisClient(clientId: string) {
  tokenClient = window.google.accounts.oauth2.initTokenClient({
    client_id: clientId,
    scope: SCOPES,
    callback: '', // defined at request time
  });
}

export const handleAuthClick = () => {
  return new Promise<void>((resolve, reject) => {
    tokenClient.callback = async (resp: any) => {
      if (resp.error) {
        reject(resp);
      }
      resolve();
    };

    if (window.gapi.client.getToken() === null) {
      tokenClient.requestAccessToken({ prompt: 'consent' });
    } else {
      tokenClient.requestAccessToken({ prompt: '' });
    }
  });
};

export const handleSignOut = () => {
  const token = window.gapi.client.getToken();
  if (token !== null) {
    window.google.accounts.oauth2.revoke(token.access_token);
    window.gapi.client.setToken('');
  }
};

/**
 * Creates a new spreadsheet and returns the ID
 */
export const createSpreadsheet = async (title: string): Promise<string> => {
  const response = await window.gapi.client.sheets.spreadsheets.create({
    resource: {
      properties: {
        title,
      },
      sheets: [
        { properties: { title: 'System_Data_DoNotTouch' } },
        { properties: { title: 'Human_Readable_Report' } }
      ]
    },
  });
  return response.result.spreadsheetId;
};

/**
 * Saves AppData to the spreadsheet.
 * 1. Saves raw JSON to 'System_Data_DoNotTouch' for perfect restoration.
 * 2. Saves human readable rows to 'Human_Readable_Report' for viewing.
 */
export const saveToSheet = async (spreadsheetId: string, data: AppData) => {
  const jsonString = JSON.stringify(data);

  // 1. Save JSON Blob
  await window.gapi.client.sheets.spreadsheets.values.update({
    spreadsheetId,
    range: 'System_Data_DoNotTouch!A1',
    valueInputOption: 'RAW',
    resource: {
      values: [[jsonString]]
    },
  });

  // 2. Prepare Human Readable Data
  // Headers
  const headers = ['Date', 'Campaign Name', 'Assigned Resident', 'House Officer', 'HO Phone', 'Status'];
  const rows = data.campaigns.map(c => {
    const resident = data.residents.find(r => r.id === c.assignedResidentId);
    return [
      c.date,
      c.name,
      resident ? resident.name : 'Unassigned',
      c.houseOfficerName,
      c.houseOfficerPhone,
      'Active'
    ];
  });

  const allValues = [headers, ...rows];

  await window.gapi.client.sheets.spreadsheets.values.update({
    spreadsheetId,
    range: 'Human_Readable_Report!A1',
    valueInputOption: 'USER_ENTERED',
    resource: {
      values: allValues
    },
  });
};

/**
 * Loads AppData from the spreadsheet JSON blob.
 */
export const loadFromSheet = async (spreadsheetId: string): Promise<AppData | null> => {
  try {
    const response = await window.gapi.client.sheets.spreadsheets.values.get({
      spreadsheetId,
      range: 'System_Data_DoNotTouch!A1',
    });

    const rows = response.result.values;
    if (!rows || rows.length === 0 || !rows[0][0]) {
      return null;
    }

    const jsonString = rows[0][0];
    return JSON.parse(jsonString) as AppData;
  } catch (e) {
    console.error("Error parsing data from sheet", e);
    throw new Error("Could not load data. The sheet might be empty or corrupted.");
  }
};
