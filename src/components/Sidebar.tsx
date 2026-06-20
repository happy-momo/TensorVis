import React from 'react';
import { ModelArchitecture, ModelParams, ProcessState, ViewMode } from '../types';
import { Box, Layers, Play, Square, Settings2, Sliders, Cpu, ActivitySquare } from 'lucide-react';
import { cn } from '../lib/utils';

interface SidebarProps {
  architecture: ModelArchitecture;
  setArchitecture: (a: ModelArchitecture) => void;
  params: ModelParams;
  setParams: (p: ModelParams) => void;
  state: ProcessState;
  setState: (s: ProcessState) => void;
  viewMode: ViewMode;
  setViewMode: (v: ViewMode) => void;
}

export default function Sidebar({
  architecture, setArchitecture,
  params, setParams,
  state, setState,
  viewMode, setViewMode
}: SidebarProps) {

  const updateParam = (key: keyof ModelParams, value: number) => {
    setParams({ ...params, [key]: value });
  };

  const isBusy = state !== 'Idle';

  return (
    <div className="w-80 bg-slate-900 border-r border-slate-800 flex flex-col h-full absolute lg:relative z-20 shadow-2xl">
      <div className="p-4 border-b border-slate-800 flex items-center gap-3">
        <div className="w-8 h-8 rounded bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Box size={18} className="text-white" />
        </div>
        <h1 className="font-bold text-slate-100 uppercase tracking-wide">Neural Vision</h1>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
        
        {/* View Mode */}
        <div className="space-y-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2"><ActivitySquare size={14} /> Display Mode</span>
            <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800">
                {(['Architecture', 'GPU'] as ViewMode[]).map((mode) => (
                    <button
                        key={mode}
                        onClick={() => setViewMode(mode)}
                        className={cn(
                            "flex-1 py-1.5 text-sm font-medium rounded transition-colors",
                            viewMode === mode ? "bg-slate-800 text-slate-100 shadow" : "text-slate-400 hover:text-slate-200"
                        )}
                    >
                        {mode}
                    </button>
                ))}
            </div>
        </div>

        {/* Model Selection */}
        <div className="space-y-3 pt-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2"><Layers size={14} /> Architecture</span>
            <div className="grid grid-cols-1 gap-2">
                {(['Transformer', 'CNN', 'RNN'] as ModelArchitecture[]).map((type) => (
                    <button
                        key={type}
                        disabled={isBusy}
                        onClick={() => setArchitecture(type)}
                        className={cn(
                            "px-3 py-2 text-sm font-medium border rounded transition-all text-left flex justify-between items-center group",
                            architecture === type 
                                ? "bg-indigo-500/10 border-indigo-500/50 text-indigo-300" 
                                : "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200 disabled:opacity-50 disabled:cursor-not-allowed"
                        )}
                    >
                        {type}
                        {architecture === type && <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_#6366f1]"></div>}
                    </button>
                ))}
            </div>
        </div>

        {/* Hyperparameters */}
        <div className="space-y-4 pt-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2"><Settings2 size={14} /> Hyperparameters</span>
            
            <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-300">
                    <span>Layers (Depth)</span>
                    <span className="font-mono text-indigo-400">{params.layers}</span>
                </div>
                <input 
                    type="range" min="1" max={12} step="1" 
                    value={params.layers} 
                    disabled={isBusy}
                    onChange={(e) => updateParam('layers', parseInt(e.target.value))}
                    className="w-full accent-indigo-500 disabled:opacity-50" 
                />
            </div>

            <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-300">
                    <span>Hidden Size</span>
                    <span className="font-mono text-indigo-400">{params.hiddenSize}</span>
                </div>
                <input 
                    type="range" min="16" max={256} step="16" 
                    value={params.hiddenSize} 
                    disabled={isBusy}
                    onChange={(e) => updateParam('hiddenSize', parseInt(e.target.value))}
                    className="w-full accent-indigo-500 disabled:opacity-50" 
                />
            </div>

            {architecture === 'Transformer' && (
                <div className="space-y-1">
                    <div className="flex justify-between text-xs text-slate-300">
                        <span>Attention Heads</span>
                        <span className="font-mono text-indigo-400">{params.numHeads}</span>
                    </div>
                    <input 
                        type="range" min="1" max={16} step="1" 
                        value={params.numHeads || 4} 
                        disabled={isBusy}
                        onChange={(e) => updateParam('numHeads', parseInt(e.target.value))}
                        className="w-full accent-indigo-500 disabled:opacity-50" 
                    />
                </div>
            )}
        </div>

      </div>

      {/* Execution Controls */}
      <div className="p-4 border-t border-slate-800 bg-slate-950 space-y-3">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2"><Cpu size={14} /> Execution</span>
          
          <div className="grid grid-cols-2 gap-2">
            <button
                onClick={() => setState(state === 'Training' ? 'Idle' : 'Training')}
                className={cn(
                    "flex flex-col items-center justify-center p-3 rounded border transition-all",
                    state === 'Training' 
                        ? "bg-red-500/10 border-red-500/50 text-red-500 hover:bg-red-500/20"
                        : "bg-emerald-500/10 border-emerald-500/50 text-emerald-500 hover:bg-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed",
                    state === 'Inference' ? "opacity-50 cursor-not-allowed grayscale" : ""
                )}
                disabled={state === 'Inference'}
            >
                {state === 'Training' ? <Square fill="currentColor" size={20} className="mb-1" /> : <Play fill="currentColor" size={20} className="mb-1" />}
                <span className="text-xs font-bold uppercase">{state === 'Training' ? 'Stop' : 'Train Model'}</span>
            </button>
            <button
                onClick={() => setState(state === 'Inference' ? 'Idle' : 'Inference')}
                className={cn(
                    "flex flex-col items-center justify-center p-3 rounded border transition-all",
                    state === 'Inference' 
                        ? "bg-slate-600 border-slate-500 text-slate-100"
                        : "bg-blue-500/10 border-blue-500/30 text-blue-400 hover:bg-blue-500/20 hover:border-blue-500/50 disabled:opacity-50 disabled:cursor-not-allowed",
                    state === 'Training' ? "opacity-50 cursor-not-allowed grayscale" : ""
                )}
                disabled={state === 'Training'}
            >
                {state === 'Inference' ? <Square fill="currentColor" size={20} className="mb-1" /> : <Play size={20} className="mb-1 ml-1" />}
                <span className="text-xs font-bold uppercase">{state === 'Inference' ? 'Stop' : 'Inference'}</span>
            </button>
          </div>
      </div>
    </div>
  );
}
