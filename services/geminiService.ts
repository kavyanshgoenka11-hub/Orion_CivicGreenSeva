
import { GoogleGenAI, Type } from "@google/genai";
import { IssueCategory, IssuePriority, AIAnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function analyzeCivicIssue(imageBase64: string, userDescription: string): Promise<AIAnalysisResult> {
  const model = 'gemini-3-flash-preview';
  
  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: 'image/jpeg',
            data: imageBase64.split(',')[1] || imageBase64,
          },
        },
        {
          text: `You are a civic management AI. Analyze this photo and the description: "${userDescription}". 
          Determine if this is a legitimate civic issue (garbage, pothole, leak, etc.).
          Identify the category, suggest a priority/severity, and provide a short summary.
          Detect if it is spam or a duplicate.`
        }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          isValid: { type: Type.BOOLEAN },
          suggestedCategory: { 
            type: Type.STRING, 
            enum: Object.values(IssueCategory) 
          },
          severity: { 
            type: Type.STRING, 
            enum: Object.values(IssuePriority) 
          },
          summary: { type: Type.STRING },
          isSpam: { type: Type.BOOLEAN }
        },
        required: ["isValid", "suggestedCategory", "severity", "summary", "isSpam"]
      }
    }
  });

  try {
    return JSON.parse(response.text.trim());
  } catch (error) {
    console.error("Failed to parse Gemini response", error);
    // Fallback logic
    return {
      isValid: true,
      suggestedCategory: IssueCategory.OTHER,
      severity: IssuePriority.MEDIUM,
      summary: "Analysis failed, manual review needed.",
      isSpam: false
    };
  }
}
