import React, { useState } from 'react';
import { Wand2, Download, RefreshCw, AlertCircle, Image as ImageIcon } from 'lucide-react';
import { ImageUploader } from './ImageUploader';
import { ImageFile } from '../types';
import { editImage } from '../services/geminiService';

export const ImageEditor: React.FC = () => {
  const [sourceImage, setSourceImage] = useState<ImageFile | null>(null);
  const [prompt, setPrompt] = useState("");
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!sourceImage || !prompt.trim()) return;

    setIsGenerating(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const resultBase64 = await editImage(sourceImage.base64, prompt);
      setGeneratedImage(resultBase64);
    } catch (err: any) {
      setError(err.message || "Failed to edit image.");
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadImage = () => {
    if (!generatedImage) return;
    const link = document.createElement("a");
    link.href = generatedImage;
    link.download = `edited-image-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-6 h-full flex flex-col">
       <div className="mb-6">
        <h2 className="text-2xl font-semibold text-white flex items-center gap-2">
          <Wand2 className="text-purple-500" />
          AI Studio Editor
        </h2>
        <p className="text-slate-400 text-sm mt-1">
          Upload an image and use natural language to edit it (e.g., "Add a retro filter", "Remove the background").
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 h-full">
        {/* Input Section */}
        <div className="flex-1 flex flex-col gap-6">
          <ImageUploader 
            label="Source Image" 
            image={sourceImage} 
            onImageChange={setSourceImage}
            disabled={isGenerating}
            className="flex-shrink-0"
          />

          <div className="flex-1 flex flex-col gap-4">
             <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-slate-400 uppercase tracking-wider">
                  Edit Instruction
                </label>
                <div className="relative">
                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Describe how you want to change the image..."
                    className="w-full bg-slate-900/50 border border-slate-700 rounded-xl p-4 text-white placeholder:text-slate-600 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none resize-none h-32"
                    disabled={isGenerating}
                  />
                  <div className="absolute bottom-3 right-3 text-xs text-slate-500">
                    Gemini 2.5 Flash Image
                  </div>
                </div>
             </div>

             <button
              onClick={handleGenerate}
              disabled={!sourceImage || !prompt.trim() || isGenerating}
              className={`
                w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all
                ${!sourceImage || !prompt.trim()
                  ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white shadow-lg shadow-purple-500/25 active:scale-95'
                }
              `}
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Wand2 className="w-5 h-5" />
                  Generate Edit
                </>
              )}
            </button>
            
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-200 p-3 rounded-lg flex items-start gap-2 text-sm">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}
          </div>
        </div>

        {/* Output Section */}
        <div className="flex-1 bg-slate-900/30 border border-slate-700/50 rounded-2xl flex flex-col overflow-hidden min-h-[400px]">
          <div className="p-4 border-b border-slate-800 bg-slate-800/20 flex items-center justify-between">
            <span className="text-sm font-medium text-slate-400 uppercase tracking-wider">Result</span>
            {generatedImage && (
              <button 
                onClick={downloadImage}
                className="flex items-center gap-2 text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors"
              >
                <Download className="w-4 h-4" />
                Download
              </button>
            )}
          </div>
          
          <div className="flex-1 relative flex items-center justify-center bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-slate-800/10">
            {generatedImage ? (
              <img 
                src={generatedImage} 
                alt="Generated result" 
                className="max-w-full max-h-full object-contain p-4 animate-in fade-in zoom-in duration-300"
              />
            ) : (
              <div className="text-center p-8">
                 {isGenerating ? (
                   <div className="flex flex-col items-center gap-4">
                     <div className="relative w-16 h-16">
                       <div className="absolute inset-0 rounded-full border-4 border-slate-700"></div>
                       <div className="absolute inset-0 rounded-full border-4 border-purple-500 border-t-transparent animate-spin"></div>
                     </div>
                     <p className="text-purple-400 font-medium animate-pulse">Creating masterpiece...</p>
                   </div>
                 ) : (
                   <div className="flex flex-col items-center gap-2 text-slate-600">
                     <ImageIcon className="w-12 h-12 opacity-50" />
                     <p>Generated image will appear here</p>
                   </div>
                 )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};