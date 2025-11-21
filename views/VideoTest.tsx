import React, { useState } from 'react';
import { TestCard } from '../components/TestCard';
import { generateVideo } from '../services/geminiService';
import { TestState } from '../types';
import { Video, Clock, Play, Clapperboard } from 'lucide-react';

export const VideoTest: React.FC = () => {
  const [state, setState] = useState<TestState>({
    isLoading: false,
    result: null,
    logs: [],
    error: null,
  });
  const [prompt, setPrompt] = useState("A cyberpunk cat running through a neon alleyway, cinematic lighting, 4k, highly detailed.");

  const addLog = (message: string, type: 'info' | 'success' | 'error' = 'info') => {
    setState(prev => ({
      ...prev,
      logs: [...prev.logs, { timestamp: new Date().toLocaleTimeString(), message, type }]
    }));
  };

  const handleRun = async () => {
    setState(prev => ({ ...prev, isLoading: true, error: null, result: null }));
    addLog("Requesting video generation (Veo 3.1)...");
    addLog("This may take a minute or two. Polling for status...", 'info');

    try {
      const videoUrl = await generateVideo(prompt);
      addLog("Video generation completed!", 'success');
      setState(prev => ({ ...prev, isLoading: false, result: videoUrl }));
    } catch (err: any) {
      addLog(`Error: ${err.message}`, 'error');
      setState(prev => ({ ...prev, isLoading: false, error: err.message }));
    }
  };

  return (
    <TestCard 
      title="Video Generation Diagnostic" 
      description="Validates video generation capabilities using Veo 3.1 model."
      isLoading={state.isLoading}
      logs={state.logs}
      result={state.result}
      error={state.error}
    >
      <div className="space-y-6">
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg flex gap-4 items-center">
          <div className="p-2 bg-amber-100 rounded-full">
             <Clock className="text-amber-600" size={20} />
          </div>
          <div>
             <h4 className="text-amber-800 font-bold text-xs uppercase tracking-wide">Long Running Process</h4>
             <p className="text-xs text-amber-700 leading-tight mt-1">
                Generation typically takes 1-2 minutes. Do not close the tab.
            </p>
          </div>
        </div>

        <div className="relative">
            <label className="text-[10px] uppercase font-bold text-slate-500 mb-2 block">Prompt Engineering</label>
            <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-lg p-4 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:outline-none h-28 resize-none font-mono text-sm shadow-sm placeholder:text-slate-400"
            placeholder="Describe the video scene..."
            />
        </div>

        <button
          onClick={handleRun}
          disabled={state.isLoading || !prompt}
          className="w-full bg-slate-900 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2 shadow-lg shadow-slate-900/10"
        >
          {state.isLoading ? <Video size={18} className="animate-pulse" /> : <Clapperboard size={18} />}
          {state.isLoading ? 'Processing Generation Task...' : 'Render Video'}
        </button>

        {state.result && (
          <div className="mt-6 animate-in fade-in slide-in-from-bottom-4">
             <div className="bg-black rounded-xl border border-emerald-200 shadow-2xl overflow-hidden">
                <video 
                controls 
                src={state.result} 
                className="w-full aspect-video"
                autoPlay
                loop
                />
                <div className="bg-white p-3 flex justify-between items-center border-t border-slate-200">
                    <span className="text-[10px] font-bold text-emerald-600 uppercase">720p @ 24fps</span>
                    <a 
                        href={state.result} 
                        download={`veo-video-${Date.now()}.mp4`}
                        className="px-3 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-xs text-slate-800 flex items-center gap-2 transition-colors border border-slate-200"
                        >
                        Save MP4
                    </a>
                </div>
            </div>
          </div>
        )}
      </div>
    </TestCard>
  );
};