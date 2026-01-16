import { GoogleGenAI } from "@google/genai";
import { AppData } from '../types';

let genAI: GoogleGenAI | null = null;

const getGenAI = (): GoogleGenAI => {
  if (!genAI) {
    genAI = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }
  return genAI;
};

const formatDateForAI = (dateStr: string) => {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    const year = parseInt(parts[0]);
    const month = parseInt(parts[1]) - 1;
    const day = parseInt(parts[2]);
    const date = new Date(year, month, day);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  }
  return dateStr;
};

export const askAssistant = async (question: string, data: AppData): Promise<string> => {
  if (!process.env.API_KEY) {
    return "Please configure your API_KEY to use the AI assistant.";
  }

  const ai = getGenAI();

  // Create a context summary from the app data
  const residentsList = data.residents
    .map(r => `- ${r.name} (Phone: ${r.phoneNumber}) [${r.status || 'active'}]`)
    .join('\n');
  
  const campaignsList = data.campaigns
    .map(c => {
      const resident = data.residents.find(r => r.id === c.assignedResidentId);
      return `- Date: ${formatDateForAI(c.date)}, Campaign: ${c.name}, Assigned Resident: ${resident ? resident.name : 'Unassigned'}, House Officer: ${c.houseOfficerName || 'N/A'}`;
    })
    .join('\n');

  const systemInstruction = `
    You are a smart assistant for a Blood Bank Campaign Manager.
    Your goal is to help the administrator manage the schedule, draft messages to residents, and analyze workload.
    
    Current Residents (in rotation order):
    ${residentsList}

    Current Campaign Schedule:
    ${campaignsList}

    Next resident index in rotation: ${data.nextResidentIndex}

    Strictly use the provided data to answer. If asked to draft a message, make it professional yet friendly.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: question,
      config: {
        systemInstruction,
      }
    });
    
    return response.text || "I couldn't generate a response.";
  } catch (error) {
    console.error("AI Error:", error);
    return "Sorry, I encountered an error while processing your request.";
  }
};