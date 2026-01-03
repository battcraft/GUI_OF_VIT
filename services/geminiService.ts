
import { GoogleGenAI, Type } from "@google/genai";
import { ElectricalData, AIAnalysisResult } from "../types";

export const analyzeElectricalData = async (data: ElectricalData[]): Promise<AIAnalysisResult> => {
  // Always create a new instance to ensure the most up-to-date API key
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const latestData = data.slice(-20).map(d => ({
    time: new Date(d.timestamp).toLocaleTimeString(),
    V: d.voltage,
    I: d.current,
    P: d.activePower,
    PF: d.powerFactor,
    Temps: d.temperatures
  }));

  const prompt = `
    As an expert Power Systems & Thermal Engineer, analyze this real-time dataset from an AC circuit with a 16-channel temperature matrix (T0-T15).
    
    Current System Data (last 20 readings):
    ${JSON.stringify(latestData, null, 2)}
    
    Tasks:
    1. Correlation: Analyze links between electrical load (Amps/Watts) and thermal signatures across the 16 channels.
    2. Diagnostics: Identify hot-spots, unbalanced loads, or power quality issues (sags, PF inefficiency).
    3. Maintenance: Suggest specific actions based on the signatures detected.
    4. Provide an Efficiency & Health Score (0-100).
    
    Return the analysis in strict JSON format.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview", // Upgraded to Pro for complex engineering reasoning
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 }, // Minimize latency for dashboard updates
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            anomalies: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            efficiencyScore: { type: Type.NUMBER }
          },
          required: ["summary", "anomalies", "recommendations", "efficiencyScore"]
        }
      }
    });

    const jsonStr = response.text?.trim() || '{}';
    return JSON.parse(jsonStr) as AIAnalysisResult;
  } catch (error: any) {
    console.error("Gemini Analysis Error:", error);
    // Graceful fallback for API 500s or timeouts
    return {
      summary: "The AI analysis engine is temporarily unavailable (Status: " + (error?.status || "Error") + "). Manual inspection recommended.",
      anomalies: ["AI Analysis Engine Offline"],
      recommendations: ["Check terminal for local hardware alerts", "Retry analysis in 30 seconds"],
      efficiencyScore: 0
    };
  }
};
