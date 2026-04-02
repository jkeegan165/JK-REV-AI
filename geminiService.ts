
import { GoogleGenAI, Type } from "@google/genai";

export class GeminiService {
  constructor() {}

  private getAI() {
    // Creating a fresh instance to ensure the latest API key is used
    // API key must be obtained exclusively from process.env.API_KEY
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async analyzeCustomerData(customerData: string) {
    const ai = this.getAI();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze this customer profile for a vintage car marketing platform. 
      Identify high-value interests and suggest a marketing strategy: ${customerData}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            suggestedPersona: { type: Type.STRING },
            marketingAngles: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          }
        }
      }
    });
    return JSON.parse(response.text);
  }

  async generateBatchPredictions(batchSummary: string) {
    const ai = this.getAI();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze this aggregate customer segment data (1000 records summary): ${batchSummary}. 
      Predict next quarter's trending categories, likely high-churn segments, and provide a top-tier recommendation for overall inventory focus.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            trendingCategories: { type: Type.ARRAY, items: { type: Type.STRING } },
            churnRiskSegments: { type: Type.ARRAY, items: { type: Type.STRING } },
            inventoryFocus: { type: Type.STRING },
            confidenceScore: { type: Type.NUMBER }
          }
        }
      }
    });
    return JSON.parse(response.text);
  }

  async generateAdCopy(prompt: string) {
    const ai = this.getAI();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate high-performance vintage automotive ad copy based on: ${prompt}. 
      Use tone: Professional, Passionate, Gearhead. Include a subject line and body text.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            subject: { type: Type.STRING },
            body: { type: Type.STRING },
            callToAction: { type: Type.STRING }
          }
        }
      }
    });
    return JSON.parse(response.text);
  }

  async generateEmailSequence(segment: string, vehicleInfo: string) {
    const ai = this.getAI();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Create a 3-part email marketing sequence for a vintage automotive company.
      Target Segment: ${segment}
      Featured Vehicle: ${vehicleInfo}
      Part 1: The Hook (Interest)
      Part 2: The Story (Engagement)
      Part 3: The Closing (Urgency/Sale)
      Return as a structured JSON object.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            emails: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  stage: { type: Type.STRING },
                  subject: { type: Type.STRING },
                  body: { type: Type.STRING },
                  cta: { type: Type.STRING }
                },
                required: ["stage", "subject", "body", "cta"]
              }
            }
          }
        }
      }
    });
    return JSON.parse(response.text);
  }

  async generateMarketingVisual(prompt: string) {
    const ai = this.getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { text: `A professional cinematic marketing photo for a vintage car dealership showing: ${prompt}. Studio lighting, 4k, realistic.` }
        ]
      },
      config: {
        imageConfig: {
          aspectRatio: "16:9"
        }
      }
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  }

  async generateDeploymentPlan() {
    const ai = this.getAI();
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: "Create a detailed deployment plan for a multi-platform marketing system (Web, Mobile, and TV Ad formats) for a vintage car company. Include technical infrastructure needs like GCP services.",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            webDeployment: { type: Type.STRING },
            mobileEngagement: { type: Type.STRING },
            cloudInfrastructure: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            monitoringStrategy: { type: Type.STRING }
          }
        }
      }
    });
    return JSON.parse(response.text);
  }
}

export const geminiService = new GeminiService();
