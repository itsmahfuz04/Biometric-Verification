export interface AnalysisResult {
  matchStatus: "Confirmed" | "Likely" | "Unlikely" | "No Match";
  confidenceLevel: number;
  technicalReasoning: string;
  matchingPoints: string[];
}

export interface ImageFile {
  file: File;
  previewUrl: string;
  base64: string;
}
