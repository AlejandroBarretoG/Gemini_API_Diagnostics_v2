import React, { useState, useEffect } from 'react';
import { TestType } from './types';
import { TextTest } from './views/TextTest';
import { ImageTest } from './views/ImageTest';
import { AudioTest } from './views/AudioTest';
import { VideoTest } from './views/VideoTest';
import { MultimodalTest } from './views/MultimodalTest';
import { 
  MessageSquare, 
  Image as ImageIcon, 
  Mic, 
  Video as VideoIcon, 
  Layers, 
  Database,
  Key,
  CheckCircle2
} from 'lucide-react';

const TabButton: React.FC<{
  active: boolean;
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
}> = ({ active, label, icon, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-5 py-3 rounded-t-lg border-b-2 text-sm font-medium transition-all duration-200 ${
      active 
        ? 'border-emerald-500 text-emerald-700 bg-emerald-50/50' 
        : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50'
    }`}
  >
    <span className={active ? 'text-emerald-600' : 'text-slate-400'}>{icon}</span>
    <span>{label}</span>
  </button>
);

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TestType>(TestType.TEXT);
  const [apiKey, setApiKey] = useState((window as any).process?.env?.API_KEY || '');

  // Update the process.env polyfill whenever the input changes
  useEffect(() => {
    if (!(window as any).process) {
      (window as any).process = { env: {} };
    }
    (window as any).process.env.API_KEY = apiKey;
  }, [apiKey]);

  const renderView = () => {
    switch (activeTab) {
      case TestType.TEXT: return <TextTest />;
      case TestType.IMAGE: return <ImageTest />;
      case TestType.AUDIO: return <AudioTest />;
      case TestType.VIDEO: return <VideoTest />;
      case TestType.MULTIMODAL: return <MultimodalTest />;
      default: return <TextTest />;
    }
  };

  return (
    <div className="min-h-screen bg-app-bg text-slate-800 font-sans flex flex-col items-center pb-12">
      
      {/* Header Section matching Image Style */}
      <header className="w-full max-w-3xl px-6 pt-12 pb-8 flex flex-col items-center text-center space-y-6">
        
        {/* Icon Circle */}
        <div className="w-20 h-20 bg-orange-50 rounded-full flex items-center justify-center shadow-sm border border-orange-100">
            <Database size={36} className="text-orange-500" />
        </div>

        {/* Titles */}
        <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">
                Gemini API Diagnostics
            </h1>
            <p className="text-slate-500 text-lg max-w-xl mx-auto leading-relaxed">
                Comprehensive diagnostic tool for verifying Google Gemini API connectivity and model capabilities.
            </p>
        </div>

        {/* API Key Input - Integrated elegantly */}
        <div className="w-full max-w-md relative group animate-in fade-in slide-in-from-top-4 duration-700">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Key className="h-4 w-4 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
            </div>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="block w-full pl-11 pr-10 py-3 border border-slate-200 rounded-full leading-5 bg-white text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 sm:text-sm transition-all shadow-sm"
              placeholder="Enter Google API Key (AIza...)"
            />
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                {apiKey ? (
                    <div className="flex items-center gap-2">
                         <span className="text-[10px] text-emerald-600 font-bold uppercase bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">Loaded</span>
                         <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    </div>
                ) : (
                    <div className="w-2 h-2 bg-slate-300 rounded-full mr-2"></div>
                )}
            </div>
        </div>
      </header>

      {/* Tabs Navigation */}
      <div className="w-full max-w-5xl px-4 md:px-6 mb-6">
          <div className="flex flex-wrap justify-center border-b border-slate-200/80">
            <TabButton 
                active={activeTab === TestType.TEXT} 
                label="Text & Search" 
                icon={<MessageSquare size={16} />} 
                onClick={() => setActiveTab(TestType.TEXT)} 
            />
            <TabButton 
                active={activeTab === TestType.IMAGE} 
                label="Image Gen" 
                icon={<ImageIcon size={16} />} 
                onClick={() => setActiveTab(TestType.IMAGE)} 
            />
            <TabButton 
                active={activeTab === TestType.MULTIMODAL} 
                label="Vision Analysis" 
                icon={<Layers size={16} />} 
                onClick={() => setActiveTab(TestType.MULTIMODAL)} 
            />
            <TabButton 
                active={activeTab === TestType.AUDIO} 
                label="Speech" 
                icon={<Mic size={16} />} 
                onClick={() => setActiveTab(TestType.AUDIO)} 
            />
            <TabButton 
                active={activeTab === TestType.VIDEO} 
                label="Video Veo" 
                icon={<VideoIcon size={16} />} 
                onClick={() => setActiveTab(TestType.VIDEO)} 
            />
          </div>
      </div>

      {/* Main Content Area */}
      <main className="w-full max-w-5xl px-4 md:px-6 flex-1">
         {/* Fixed height container to allow internal scrolling of the card */}
         <div className="h-[650px] shadow-xl shadow-slate-200/50 rounded-xl transition-all duration-300">
            {renderView()}
         </div>
      </main>

      <footer className="mt-12 text-center text-slate-400 text-xs font-mono">
        <p>Google Gemini SDK v1.30.0 • Diagnostic Build</p>
      </footer>

    </div>
  );
};

export default App;