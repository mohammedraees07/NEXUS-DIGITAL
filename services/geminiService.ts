import { getSession } from "./mockBackend";

const API_URL = 'http://localhost:5000/api/ai';

const getAuthHeaders = () => {
  const session = getSession();
  return {
    'Content-Type': 'application/json',
    ...(session ? { 'Authorization': `Bearer ${session.token}` } : {})
  };
};

export const generateMarketingContent = async (
  type: 'blog' | 'caption' | 'email',
  topic: string,
  tone: string
): Promise<string> => {
  try {
    const res = await fetch(`${API_URL}/generate-content`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ type, topic, tone })
    });
    
    const data = await res.json();
    return data.result;
  } catch (error) {
    console.error("AI Error:", error);
    return "Error connecting to AI service.";
  }
};

export const analyzeSEO = async (content: string): Promise<string> => {
  try {
    const res = await fetch(`${API_URL}/seo-analyze`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ content })
    });
    const data = await res.json();
    return data.result;
  } catch (error) {
    return "Error performing SEO analysis.";
  }
};

export const generateAdVariations = async (productName: string, audience: string): Promise<string> => {
  // Using generic generation endpoint for this demo
  return generateMarketingContent('caption', `Ad for ${productName} targeting ${audience}`, 'persuasive');
};

export const chatWithBot = async (history: {role: 'user' | 'model', text: string}[], newMessage: string): Promise<string> => {
  try {
    const res = await fetch(`${API_URL}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }, // Public endpoint?
      body: JSON.stringify({ 
        history, 
        message: newMessage,
        systemContext: "You are 'NexusBot', a helpful digital marketing assistant."
      })
    });
    const data = await res.json();
    return data.result;
  } catch (error) {
    return "Sorry, I am having trouble connecting right now.";
  }
};

export const customerSupportAgent = async (history: {role: 'user' | 'model', text: string}[], newMessage: string): Promise<string> => {
  const systemContext = `
  You are 'Nexus Support', the customer support AI for Nexus Digital.
  Founder & Owner: Mohammed Raees.
  Pricing Plans: Starter ($49), Pro ($149), Agency ($499).
  Tone: Friendly, professional.
  `;

  try {
    const res = await fetch(`${API_URL}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        history, 
        message: newMessage,
        systemContext
      })
    });
    const data = await res.json();
    return data.result;
  } catch (error) {
    return "Support system offline.";
  }
};