
import { GoogleGenAI } from '@google/genai';

export interface AIResponse {
  text: string;
  error?: string;
}

export class AIService {
  static async generate(prompt: string): Promise<AIResponse> {
    const provider = localStorage.getItem('ai_provider') || 'gemini';
    const userKey = localStorage.getItem('ai_api_key');
    const customModel = localStorage.getItem('ai_model_name');
    
    // Default to system key if provider is Gemini and no user key is provided
    const apiKey = (provider === 'gemini' && !userKey) ? process.env.API_KEY : userKey;

    if (!apiKey && provider !== 'gemini') {
      return { text: '', error: 'Authentication Failed: API Key is missing.' };
    }

    try {
      switch (provider) {
        case 'gemini':
          return await this.callGemini(prompt, apiKey!, customModel || 'gemini-3-flash-preview');
        case 'groq':
          return await this.callOpenAICompatible(prompt, apiKey!, 'https://api.groq.com/openai/v1/chat/completions', customModel || 'llama-3.1-8b-instant');
        case 'openai':
          return await this.callOpenAICompatible(prompt, apiKey!, 'https://api.openai.com/v1/chat/completions', customModel || 'gpt-4o-mini');
        case 'openrouter':
          return await this.callOpenAICompatible(prompt, apiKey!, 'https://openrouter.ai/api/v1/chat/completions', customModel || 'google/gemini-2.0-flash-001');
        default:
          return { text: '', error: 'Protocol Error: Unknown provider.' };
      }
    } catch (err: any) {
      return { text: '', error: err.message || 'Transmission Error: AI service failed to respond.' };
    }
  }

  private static async callGemini(prompt: string, apiKey: string, model: string): Promise<AIResponse> {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });
    return { text: response.text || 'Empty response.' };
  }

  private static async callOpenAICompatible(prompt: string, apiKey: string, url: string, model: string): Promise<AIResponse> {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': window.location.origin,
        'X-Title': 'Agency Management System'
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || `HTTP ${response.status}`);
    }

    const data = await response.json();
    return { text: data.choices[0].message.content };
  }
}
