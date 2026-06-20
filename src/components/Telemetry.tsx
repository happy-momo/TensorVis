import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { ProcessState, TelemetryData } from '../types';
import { Activity, Cpu, HardDrive, Zap } from 'lucide-react';

interface TelemetryProps {
  state: ProcessState;
  dataHistory: TelemetryData[];
}

export default function Telemetry({ state, dataHistory }: TelemetryProps) {
  const currentData = dataHistory[dataHistory.length - 1] || { loss: 0, gpuMemory: 0, computeUtilization: 0, epoch: 0, step: 0 };
  
  return (
    <div className="h-64 grid grid-cols-1 lg:grid-cols-4 gap-4 p-4 border-t border-slate-800 bg-slate-900/50 relative z-10">
      
      {/* Overview Stats */}
      <div className="flex flex-col gap-4">
          <div className="bg-slate-800/80 p-4 rounded border border-slate-700 flex items-center justify-between">
             <div className="flex items-center gap-3">
                 <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded"><Activity size={18} /></div>
                 <div>
                    <div className="text-xs text-slate-400 uppercase">State</div>
                    <div className="font-bold text-slate-100">{state}</div>
                 </div>
             </div>
             {state === 'Training' && (
                 <div className="text-right">
                     <div className="text-xs text-slate-400 uppercase">Epoch / Step</div>
                     <div className="font-mono text-sm text-slate-200">{currentData.epoch} / {currentData.step}</div>
                 </div>
             )}
          </div>

          <div className="bg-slate-800/80 p-4 rounded border border-slate-700 flex items-center justify-between">
             <div className="flex items-center gap-3">
                 <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded"><Zap size={18} /></div>
                 <div>
                    <div className="text-xs text-slate-400 uppercase">Current Loss</div>
                    <div className="font-bold text-slate-100 font-mono">
                        {state === 'Idle' && dataHistory.length === 0 ? '---' : currentData.loss.toFixed(4)}
                    </div>
                 </div>
             </div>
          </div>
      </div>

      {/* Loss Chart */}
      <div className="lg:col-span-2 bg-slate-800/80 rounded border border-slate-700 pt-4 pb-2 px-4 flex flex-col">
          <div className="text-xs text-slate-400 uppercase font-bold mb-2 flex justify-between">
              <span>Loss Curve</span>
              {state === 'Training' && <span className="text-emerald-400 animate-pulse">● Live</span>}
          </div>
          <div className="flex-1 min-h-0 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dataHistory} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="step" stroke="#64748b" tick={{ fontSize: 10 }} tickFormatter={(val) => val%50===0?val:''} />
                <YAxis stroke="#64748b" tick={{ fontSize: 10 }} domain={['auto', 'auto']} />
                <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '4px' }} 
                    itemStyle={{ color: '#e2e8f0' }}
                    labelStyle={{ color: '#94a3b8' }}
                />
                <Line type="monotone" dataKey="loss" stroke="#38bdf8" strokeWidth={2} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
      </div>

      {/* Hardware Utilization */}
      <div className="bg-slate-800/80 rounded border border-slate-700 pt-4 pb-2 px-4 flex flex-col">
         <div className="text-xs text-slate-400 uppercase font-bold mb-2">Hardware Utlization</div>
         <div className="flex-1 flex flex-col justify-around">
             <div>
                <div className="flex justify-between text-xs mb-1">
                    <span className="flex items-center gap-1 text-slate-300"><Cpu size={12}/> Compute (SM)</span>
                    <span className="font-mono text-amber-400">{currentData.computeUtilization.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-700">
                    <div className="bg-amber-500 h-2 rounded-full transition-all duration-300 ease-out" style={{ width: `${currentData.computeUtilization}%` }}></div>
                </div>
             </div>

             <div>
                <div className="flex justify-between text-xs mb-1">
                    <span className="flex items-center gap-1 text-slate-300"><HardDrive size={12}/> VRAM Allocation</span>
                    <span className="font-mono text-purple-400">{currentData.gpuMemory.toFixed(1)} GB</span>
                </div>
                <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-700">
                    <div className="bg-purple-500 h-2 rounded-full transition-all duration-300 ease-out" style={{ width: `${(currentData.gpuMemory / 80) * 100}%` }}></div>
                </div>
             </div>
         </div>
      </div>

    </div>
  );
}
