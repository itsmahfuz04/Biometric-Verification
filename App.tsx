import React, { useState } from 'react';
import { ScanFace, Image as ImageIcon, Sparkles, Activity } from 'lucide-react';
import { FaceCompare } from './components/FaceCompare';
import { ImageEditor } from './components/ImageEditor';

type Tab = 'compare' | 'editor';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('compare');

  return (
    <div className="min-h-screen flex flex-col bg-slate-900 text-slate-100">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <ScanFace className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              BioMetric<span className="text-slate-100">&</span>Studio
            </h1>
          </div>
          
          <nav className="flex gap-1 bg-slate-800 p-1 rounded-full">
            <button
              onClick={() => setActiveTab('compare')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                activeTab === 'compare'
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
              }`}
            >
              <Activity className="w-4 h-4" />
              Verification
            </button>
            <button
              onClick={() => setActiveTab('editor')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                activeTab === 'editor'
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              AI Editor
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl mx-auto w-full p-4 md:p-6 lg:p-8">
        <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-1 min-h-[600px] shadow-2xl overflow-hidden">
           {activeTab === 'compare' ? <FaceCompare /> : <ImageEditor />}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-6 mt-auto">
        <div className="max-w-5xl mx-auto px-4 text-center text-slate-500 text-sm">
          <p>Powered by Google Gemini 3 Flash & Gemini 2.5 Flash Image</p>
        </div>
      </footer>
    </div>
  );
};

export default App;