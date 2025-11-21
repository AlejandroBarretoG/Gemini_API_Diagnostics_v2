import React, { useState } from 'react';
import { TestCard } from '../components/TestCard';
import { generateSpeech } from '../services/geminiService';
import { playPcmData } from '../services/audioUtils';
import { TestState } from '../types';
import { Mic, Play, Volume2, AudioLines } from 'lucide-react';

const VOICES = ['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr'];

export const AudioTest: React.FC = () => {
  const [state, setState] = useState<TestState>({
    isLoading: false,
    result: null,
    logs: [],
    error: null,
  });
  const [prompt, setPrompt] = useState("Greetings! I am Gemini, your AI assistant. This is a test of my speech capabilities.");
  const [voice, setVoice] = useState("Kore");
  const [isPlaying, setIsPlaying] = useState(false);

  const addLog = (message: string, type: 'info' | 'success' | 'error' = 'info') => {
    setState(prev => ({
      ...prev,
      logs: [...prev.logs, { timestamp: new Date().toLocaleTimeString(), message, type }]
    }));
  };

  const handleRun = async () => {
    setState(prev => ({ ...prev, isLoading: true, error: null, result: null }));
    addLog(`Generating speech with voice: ${voice}...`);

    try {
      const base64Audio = await generateSpeech(prompt, voice);
      addLog("Audio generated successfully.", 'success');
      setState(prev => ({ ...prev, isLoading: false, result: base64Audio }));
      
      // Auto play on success
      handlePlay(base64Audio);
    } catch (err: any) {
      addLog(`Error: ${err.message}`, 'error');
      setState(prev => ({ ...prev, isLoading: false, error: err.message }));
    }
  };

  const handlePlay = async (base64Data: string) => {
    if (isPlaying) return;
    setIsPlaying(true);
    addLog("Playing audio...", 'info');
    try {
      const source = await playPcmData(base64Data);
      source.onended = () => setIsPlaying(false);
    } catch (e: any) {
      addLog(`Playback error: ${e.message}`, 'error');
      setIsPlaying(false);
    }
  };

  return (
    <TestCard 
      title="Speech Synthesis Diagnostic" 
      description="Validates TTS capabilities using Gemini TTS Preview models."
      isLoading={state.isLoading}
      logs={state.logs}
      result={state.result}
      error={state.error}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
         {/* Left Column: Input */}
         <div className="lg:col-span-2 space-y-4">
            <div className="bg-white border border-slate-200 rounded-xl p-1 shadow-sm">
                <div className="px-3 py-2 border-b border-slate-100 flex items-center gap-2 bg-slate-50/50">
                    <Mic size={12} className="text-slate-400" />
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Script Input</span>
                </div>
                <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="w-full bg-transparent border-none p-3 text-slate-800 focus:ring-0 outline-none h-32 resize-none font-mono text-sm"
                />
            </div>
            <button
                onClick={handleRun}
                disabled={state.isLoading || !prompt}
                className="w-full bg-slate-900 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 shadow-lg shadow-slate-900/10"
            >
                {state.isLoading ? <AudioLines size={18} className="animate-pulse" /> : <Play size={18} fill="currentColor" />}
                {state.isLoading ? 'Synthesizing...' : 'Generate Audio'}
            </button>
         </div>

         {/* Right Column: Controls & Status */}
         <div className="lg:col-span-1 flex flex-col gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                <label className="block text-[10px] font-bold text-slate-400 mb-3 uppercase tracking-wider">Voice Profile</label>
                <div className="grid grid-cols-1 gap-2">
                    {VOICES.map(v => (
                    <button
                        key={v}
                        onClick={() => setVoice(v)}
                        className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-medium transition-all border flex items-center justify-between group ${
                        voice === v 
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700' 
                        : 'bg-white border-slate-100 text-slate-500 hover:bg-slate-50 hover:border-slate-200'
                        }`}
                    >
                        {v}
                        <div className={`w-2 h-2 rounded-full ${voice === v ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]' : 'bg-slate-200'}`}></div>
                    </button>
                    ))}
                </div>
            </div>

            {state.result && (
                <div className="mt-auto animate-in fade-in slide-in-from-bottom-2">
                     <button
                        onClick={() => handlePlay(state.result)}
                        disabled={isPlaying}
                        className={`w-full h-16 rounded-xl border flex items-center justify-center gap-3 transition-all ${
                            isPlaying 
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700 shadow-lg shadow-emerald-500/10' 
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                        >
                        {isPlaying ? <Volume2 size={24} className="animate-pulse text-emerald-500" /> : <Play size={24} />}
                        <span className="font-bold">{isPlaying ? 'Playing...' : 'Replay'}</span>
                    </button>
                </div>
            )}
         </div>
      </div>
    </TestCard>
  );
};