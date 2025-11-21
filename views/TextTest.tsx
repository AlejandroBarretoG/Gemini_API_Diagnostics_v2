import React, { useState } from 'react';
import { TestCard } from '../components/TestCard';
import { generateText, searchGrounding } from '../services/geminiService';
import { TestState } from '../types';
import { Search, Type, Play, Copy } from 'lucide-react';

export const TextTest: React.FC = () => {
  const [state, setState] = useState<TestState>({
    isLoading: false,
    result: null,
    logs: [],
    error: null,
  });
  const [prompt, setPrompt] = useState("Explain quantum computing to a 5 year old.");
  const [mode, setMode] = useState<'standard' | 'grounding'>('standard');

  const addLog = (message: string, type: 'info' | 'success' | 'error' = 'info') => {
    setState(prev => ({
      ...prev,
      logs: [...prev.logs, { timestamp: new Date().toLocaleTimeString(), message, type }]
    }));
  };

  const handleRun = async () => {
    setState(prev => ({ ...prev, isLoading: true, error: null, result: null }));
    addLog(`Starting ${mode} text generation...`);

    try {
      let result;
      if (mode === 'standard') {
        result = await generateText(prompt);
        addLog("Text generated successfully.", 'success');
      } else {
        addLog("Performing search grounded generation...");
        const groundingRes = await searchGrounding(prompt);
        result = groundingRes;
        addLog(`Found ${groundingRes.chunks.length} grounding sources.`, 'success');
      }
      setState(prev => ({ ...prev, isLoading: false, result }));
    } catch (err: any) {
      addLog(`Error: ${err.message}`, 'error');
      setState(prev => ({ ...prev, isLoading: false, error: err.message }));
    }
  };

  return (
    <TestCard 
      title="Text Intelligence Diagnostic" 
      description="Validates standard text generation and Google Search grounding capabilities."
      isLoading={state.isLoading}
      logs={state.logs}
      result={state.result}
      error={state.error}
    >
        <div className="grid gap-4">
            <div className="flex gap-2">
                <button 
                    onClick={() => setMode('standard')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 border ${
                    mode === 'standard' 
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700 shadow-sm' 
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                >
                    <Type size={16} /> Standard
                </button>
                <button 
                    onClick={() => setMode('grounding')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 border ${
                    mode === 'grounding' 
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700 shadow-sm' 
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                >
                    <Search size={16} /> Grounding
                </button>
            </div>

            <div className="relative">
                <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-4 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:outline-none h-32 resize-none font-mono text-sm shadow-sm placeholder:text-slate-400"
                    placeholder="Enter your prompt here..."
                />
                <div className="absolute bottom-3 right-3">
                    <button
                        onClick={handleRun}
                        disabled={state.isLoading || !prompt}
                        className="bg-slate-900 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-1.5 rounded-md font-medium transition-all text-sm flex items-center gap-2 shadow-md"
                    >
                        {state.isLoading ? 'Processing...' : (
                            <>
                            <Play size={14} fill="currentColor" /> Execute
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Output Section using the requested "highlighted message" color */}
            {state.result && (
                <div className="mt-2 animate-in fade-in slide-in-from-bottom-2 duration-500">
                    <div className="bg-app-message rounded-lg border border-emerald-100 overflow-hidden shadow-sm">
                        <div className="px-4 py-2 border-b border-emerald-100 bg-emerald-500/5 flex justify-between items-center">
                            <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Response Output</span>
                            <Copy size={12} className="text-emerald-600 cursor-pointer hover:text-emerald-800" />
                        </div>
                        <div className="p-4 prose prose-sm max-w-none">
                            <p className="whitespace-pre-wrap text-slate-700 leading-relaxed font-medium">
                                {mode === 'standard' ? state.result : state.result.text}
                            </p>
                            
                            {mode === 'grounding' && state.result.chunks && state.result.chunks.length > 0 && (
                                <div className="mt-6 pt-4 border-t border-emerald-200/50 border-dashed">
                                <h4 className="text-[10px] font-bold text-slate-500 mb-3 uppercase flex items-center gap-2">
                                    <Search size={10} /> Citations & Sources
                                </h4>
                                <div className="grid grid-cols-1 gap-2">
                                    {state.result.chunks.map((chunk: any, idx: number) => (
                                    chunk.web ? (
                                        <a key={idx} href={chunk.web.uri} target="_blank" rel="noreferrer" className="block group">
                                            <div className="bg-white border border-emerald-100 rounded px-3 py-2 flex items-center justify-between hover:border-emerald-300 hover:shadow-sm transition-all">
                                                <span className="text-xs text-emerald-700 truncate pr-4 group-hover:underline">{chunk.web.title}</span>
                                                <span className="text-[10px] text-slate-400 font-mono">SOURCE</span>
                                            </div>
                                        </a>
                                    ) : null
                                    ))}
                                </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    </TestCard>
  );
};