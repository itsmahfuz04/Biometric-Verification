import React, { useState } from 'react';
import { ArrowRight, AlertCircle, CheckCircle2, Search, XCircle, BrainCircuit } from 'lucide-react';
import { ImageUploader } from './ImageUploader';
import { ImageFile, AnalysisResult } from '../types';
import { analyzeBiometrics } from '../services/geminiService';

export const FaceCompare: React.FC = () => {
  const [refImage, setRefImage] = useState<ImageFile | null>(null);
  const [targetImage, setTargetImage] = useState<ImageFile | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!refImage || !targetImage) return;

    setIsAnalyzing(true);
    setError(null);
    setResult(null);

    try {
      const data = await analyzeBiometrics(refImage.base64, targetImage.base64);
      setResult(data);
    } catch (err: any) {
      setError(err.message || "An error occurred during analysis.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Confirmed': return 'text-green-400 border-green-500/30 bg-green-500/10';
      case 'Likely': return 'text-blue-400 border-blue-500/30 bg-blue-500/10';
      case 'Unlikely': return 'text-orange-400 border-orange-500/30 bg-orange-500/10';
      case 'No Match': return 'text-red-400 border-red-500/30 bg-red-500/10';
      default: return 'text-slate-400 border-slate-500/30';
    }
  };

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-white flex items-center gap-2">
          <BrainCircuit className="text-blue-500" />
          Biometric Verification
        </h2>
        <p className="text-slate-400 text-sm mt-1">
          Upload a reference ID or photo and a target image to verify identity using strict bone structure analysis.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        <ImageUploader 
          label="Reference Image (A)" 
          image={refImage} 
          onImageChange={setRefImage} 
          disabled={isAnalyzing}
        />
        <ImageUploader 
          label="Target Image (B)" 
          image={targetImage} 
          onImageChange={setTargetImage}
          disabled={isAnalyzing}
        />
      </div>

      <div className="flex justify-center mb-8">
        <button
          onClick={handleAnalyze}
          disabled={!refImage || !targetImage || isAnalyzing}
          className={`
            relative group px-8 py-4 rounded-xl font-bold text-lg flex items-center gap-3 transition-all
            ${!refImage || !targetImage 
              ? 'bg-slate-700 text-slate-500 cursor-not-allowed' 
              : 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white shadow-lg shadow-blue-500/25 active:scale-95'
            }
          `}
        >
          {isAnalyzing ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Analyzing Biometrics...
            </>
          ) : (
            <>
              Run Analysis
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-200 p-4 rounded-xl mb-6 flex items-center gap-3">
          <AlertCircle className="w-6 h-6 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {result && (
        <div className="animate-fade-in bg-slate-900/50 border border-slate-700 rounded-xl p-6 md:p-8 space-y-6">
          <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between border-b border-slate-800 pb-6">
            <div>
              <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wide mb-1">Match Status</h3>
              <div className={`text-3xl font-bold px-4 py-2 rounded-lg border inline-block ${getStatusColor(result.matchStatus)}`}>
                {result.matchStatus}
              </div>
            </div>
            
            <div className="flex items-center gap-4">
               <div>
                  <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wide mb-1 text-right">Confidence</h3>
                  <div className="text-3xl font-bold text-white text-right">
                    {result.confidenceLevel}%
                  </div>
               </div>
               <div className="w-16 h-16 rounded-full border-4 border-slate-700 flex items-center justify-center relative">
                  <div 
                    className="absolute inset-0 rounded-full border-4 border-blue-500"
                    style={{ clipPath: `inset(${100 - result.confidenceLevel}% 0 0 0)` }}
                  />
                  <Search className="w-6 h-6 text-slate-500" />
               </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h4 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                <Activity className="w-5 h-5 text-purple-400" />
                Technical Reasoning
              </h4>
              <p className="text-slate-300 leading-relaxed text-sm bg-slate-800/50 p-4 rounded-lg border border-slate-700/50">
                {result.technicalReasoning}
              </p>
            </div>

            <div>
              <h4 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-400" />
                Key Features
              </h4>
              <ul className="space-y-2">
                {result.matchingPoints.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm text-slate-300">
                    <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 shrink-0" />
                    {point}
                  </li>
                ))}
                {result.matchingPoints.length === 0 && (
                  <li className="text-slate-500 italic text-sm">No specific matching features identified.</li>
                )}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

function Activity(props: any) {
  return (
    <svg 
      {...props} 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    >
      <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
    </svg>
  );
}