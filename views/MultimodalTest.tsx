import React, { useState, useRef } from 'react';
import { TestCard } from '../components/TestCard';
import { generateMultimodal } from '../services/geminiService';
import { TestState } from '../types';
import { Upload, ImagePlus, Play, Aperture } from 'lucide-react';

export const MultimodalTest: React.FC = () => {
  const [state, setState] = useState<TestState>({
    isLoading: false,
    result: null,
    logs: [],
    error: null,
  });
  const [prompt, setPrompt] = useState("Describe this image in detail and suggest 3 creative tags.");
  const [selectedImage, setSelectedImage] = useState<{base64: string, mimeType: string, preview: string} | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addLog = (message: string, type: 'info' | 'success' | 'error' = 'info') => {
    setState(prev => ({
      ...prev,
      logs: [...prev.logs, { timestamp: new Date().toLocaleTimeString(), message, type }]
    }));
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      setSelectedImage({
        base64: base64String,
        mimeType: file.type,
        preview: reader.result as string
      });
      addLog(`Image loaded: ${file.name} (${file.type})`, 'success');
    };
    reader.readAsDataURL(file);
  };

  const handleRun = async () => {
    if (!selectedImage) return;
    
    setState(prev => ({ ...prev, isLoading: true, error: null, result: null }));
    addLog("Sending multimodal request (Image + Text)...");

    try {
      const text = await generateMultimodal(prompt, selectedImage.base64, selectedImage.mimeType);
      addLog("Analysis complete.", 'success');
      setState(prev => ({ ...prev, isLoading: false, result: text }));
    } catch (err: any) {
      addLog(`Error: ${err.message}`, 'error');
      setState(prev => ({ ...prev, isLoading: false, error: err.message }));
    }
  };

  return (
    <TestCard 
      title="Multimodal Vision Diagnostic" 
      description="Validates vision capabilities by combining image inputs with text prompts."
      isLoading={state.isLoading}
      logs={state.logs}
      result={state.result}
      error={state.error}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
        {/* Upload Area */}
        <div className="lg:col-span-1">
             <div 
                onClick={() => fileInputRef.current?.click()}
                className={`
                h-full min-h-[200px] rounded-xl flex flex-col items-center justify-center p-6 cursor-pointer transition-all relative overflow-hidden border-2 border-dashed
                ${selectedImage ? 'border-emerald-300 bg-emerald-50' : 'border-slate-200 hover:border-emerald-300 hover:bg-slate-50'}
                `}
            >
                <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                className="hidden" 
                accept="image/jpeg, image/png, image/webp"
                />
                
                {selectedImage ? (
                <div className="relative w-full h-full flex items-center justify-center">
                    <img src={selectedImage.preview} alt="Preview" className="max-h-full max-w-full object-contain rounded shadow-lg" />
                    <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-[10px] text-center py-1 backdrop-blur-sm">
                        Change Asset
                    </div>
                </div>
                ) : (
                <div className="text-center">
                    <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3 group-hover:bg-emerald-100 transition-colors">
                        <ImagePlus className="text-slate-400 group-hover:text-emerald-500 transition-colors" size={24} />
                    </div>
                    <span className="text-slate-500 text-sm font-medium block">Upload Image</span>
                    <span className="text-slate-400 text-[10px] mt-1 font-mono uppercase">JPG, PNG, WEBP</span>
                </div>
                )}
            </div>
        </div>

        {/* Inputs & Results */}
        <div className="lg:col-span-2 flex flex-col gap-4">
            <div className="relative flex-1">
                 <label className="text-[10px] uppercase font-bold text-slate-500 mb-2 block">Prompt Context</label>
                <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    className="w-full h-32 bg-white border border-slate-200 rounded-lg p-3 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:outline-none resize-none font-mono text-sm shadow-sm placeholder:text-slate-400"
                    placeholder="Ask something about the image..."
                />
            </div>

            <button
                onClick={handleRun}
                disabled={state.isLoading || !prompt || !selectedImage}
                className="bg-slate-900 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 shadow-lg shadow-slate-900/10"
            >
                {state.isLoading ? <Aperture className="animate-spin" size={18} /> : <Play size={18} fill="currentColor" />}
                {state.isLoading ? 'Analyzing Pixels...' : 'Run Vision Analysis'}
            </button>

            {state.result && (
            <div className="bg-app-message p-4 rounded-lg border border-emerald-100 mt-2 animate-in fade-in slide-in-from-right-4">
                <div className="flex items-center gap-2 mb-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                    <h3 className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Model Output</h3>
                </div>
                <p className="text-slate-700 whitespace-pre-wrap text-sm leading-relaxed font-mono">
                    {state.result}
                </p>
            </div>
            )}
        </div>
      </div>
    </TestCard>
  );
};