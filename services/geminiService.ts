import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AnalysisResult } from "../types";

// Initialize the client
// The API key must be provided in the environment variable API_KEY.
const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY environment variable is missing.");
  }
  return new GoogleGenAI({ apiKey });
};

// Prompt for face comparison
const ANALYSIS_SYSTEM_INSTRUCTION = `
Role: You are an expert Facial Recognition and Biometric Analysis Specialist.
Task: Your goal is to compare two or more images to identify if they belong to the same individual.

Operating Guidelines:
1. Facial Feature Extraction: Analyze core facial structures including inter-ocular distance, nasal bridge width, jawline curvature, and the positioning of lips and eyebrows.
2. Consistency Check: Apply 'Strict Facial Consistency' logic. Look past lighting, age differences, facial hair, or accessories (like glasses) to find the underlying bone structure.
3. Verification Logic: 
   - Compare "Image A" (Reference) with "Image B" (Target).
   - Provide a confidence score (0% to 100%).
   - Identify specific matching points (e.g., "The ear shape and philtrum match perfectly").

Constraint: If the faces are too blurry or obscured to make a definitive judgment, output a confidence of 0 and matchStatus "No Match" with reasoning "Inconclusive due to low image quality."
`;

const analysisResponseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    matchStatus: {
      type: Type.STRING,
      enum: ["Confirmed", "Likely", "Unlikely", "No Match"],
      description: "The conclusion of the biometric comparison."
    },
    confidenceLevel: {
      type: Type.NUMBER,
      description: "A number between 0 and 100 representing the percentage of confidence."
    },
    technicalReasoning: {
      type: Type.STRING,
      description: "A brief technical explanation of facial similarities or differences."
    },
    matchingPoints: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of specific facial features that match."
    }
  },
  required: ["matchStatus", "confidenceLevel", "technicalReasoning", "matchingPoints"]
};

export const analyzeBiometrics = async (
  refImageBase64: string,
  targetImageBase64: string
): Promise<AnalysisResult> => {
  const ai = getAiClient();
  
  // Clean base64 strings if they contain prefixes
  const cleanRef = refImageBase64.replace(/^data:image\/\w+;base64,/, "");
  const cleanTarget = targetImageBase64.replace(/^data:image\/\w+;base64,/, "");

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview", // Best for reasoning and VQA tasks
      config: {
        systemInstruction: ANALYSIS_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: analysisResponseSchema,
        temperature: 0.2, // Low temperature for consistent analytical results
      },
      contents: {
        parts: [
          { text: "Reference Image (Image A):" },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: cleanRef
            }
          },
          { text: "Target Image (Image B):" },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: cleanTarget
            }
          },
          { text: "Compare these two images strictly according to your system instructions." }
        ]
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini.");

    const result = JSON.parse(text) as AnalysisResult;
    return result;

  } catch (error) {
    console.error("Biometric Analysis Error:", error);
    throw error;
  }
};

export const editImage = async (
  imageBase64: string,
  prompt: string
): Promise<string> => {
  const ai = getAiClient();
  const cleanImage = imageBase64.replace(/^data:image\/\w+;base64,/, "");

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image", // Specific model requested for editing
      contents: {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: cleanImage
            }
          }
        ]
      },
      config: {
        // No responseMimeType for image gen models usually, they return mixed parts
        // But for Nano Banana / 2.5 Flash Image editing, we just send text+image
      }
    });

    // Extract the image from the response parts
    const parts = response.candidates?.[0]?.content?.parts;
    if (!parts) throw new Error("No content generated");

    // Look for the inlineData part
    const imagePart = parts.find(p => p.inlineData);
    
    if (imagePart && imagePart.inlineData && imagePart.inlineData.data) {
        return `data:image/png;base64,${imagePart.inlineData.data}`;
    }

    throw new Error("No image data found in response. The model might have refused the edit or output only text.");

  } catch (error) {
    console.error("Image Editing Error:", error);
    throw error;
  }
};
