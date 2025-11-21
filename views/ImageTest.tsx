import React, { useState } from 'react';
import { TestCard } from '../components/TestCard';
import { generateImage } from '../services/geminiService';
import { TestState } from '../types';
import { Image as ImageIcon, Download, Play, Sparkles } from 'lucide-react';

export const ImageTest: React.FC = () => {
  const [state, setState] = useState<TestState>({
    isLoading: false,
    result: null,
    logs: [],
    error: null,
  });
  const [prompt, setPrompt] = useState("A futuristic city on Mars with neon lights, digital art style, 1:1 aspect ratio.");

  const addLog = (message: string, type: 'info' | 'success' | 'error' = 'info') => {
    setState(prev => ({
      ...prev,
      logs: [...prev.logs, { timestamp: new Date().toLocaleTimeString(), message, type }]
    }));
  };

  const handleRun = async () => {
    setState(prev => ({ ...prev, isLoading: true, error: null, result: null }));
    addLog("Initiating image generation (gemini-2.5-flash-image)...");

    try {
      const base64Image = await generateImage(prompt);
      addLog("Image received successfully.", 'success');
      setState(prev => ({ ...prev, isLoading: false, result: base64Image }));
    } catch (err: any) {
      addLog(`Error: ${err.message}`, 'error');
      setState(prev => ({ ...prev, isLoading: false, error: err.message }));
    }
  };

  return (
    <TestCard 
      title="Image Generation Diagnostic" 
      description="Validates image generation capabilities using Gemini Flash Image model."
      isLoading={state.isLoading}
      logs={state.logs}
      result={state.result}
      error={state.error}
    >
        <div className="flex flex-col h-full">
            <div className="relative mb-6">
                 <div className="absolute top-3 left-3 z-10 pointer-events-none">
                    <Sparkles size={14} className="text-emerald-500" />
                 </div>
                <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-4 py-3 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:outline-none h-24 resize-none font-mono text-sm shadow-sm placeholder:text-slate-400"
                    placeholder="Describe the image you want to generate..."
                />
                <button
                    onClick={handleRun}
                    disabled={state.isLoading || !prompt}
                    className="mt-3 w-full bg-slate-900 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2 shadow-lg shadow-slate-900/10"
                >
                    {state.isLoading ? 'Generating...' : (
                        <>
                        <Play size={16} fill="currentColor" /> Generate Asset
                        </>
                    )}
                </button>
            </div>

            {state.result && (
                <div className="flex-1 flex flex-col items-center justify-center animate-in fade-in zoom-in-95 duration-500 bg-app-message rounded-xl p-4 border border-emerald-100">
                    <div className="relative group rounded-lg overflow-hidden border border-slate-200 shadow-xl max-w-sm w-full">
                        <img 
                            src={state.result} 
                            alt="Generated" 
                            className="w-full h-auto" 
                        />
                        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[1px]">
                            <a 
                            href={state.result} 
                            download={`gemini-gen-${Date.now()}.png`}
                            className="bg-white text-slate-900 px-6 py-2 rounded-full font-bold flex items-center gap-2 transform hover:scale-105 transition-all shadow-xl"
                            >
                            <Download size={16} /> Save Image
                            </a>
                        </div>
                    </div>
                    <div className="w-full max-w-sm mt-3 flex justify-between items-center text-[10px] text-slate-500 uppercase font-bold tracking-wider">
                        <span>1024x1024</span>
                        <span>PNG</span>
                    </div>
                </div>
            )}
        </div>
    </TestCard>
  );
};