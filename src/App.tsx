/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './components/Sidebar';
import ModelCanvas from './components/ModelCanvas';
import GPUCanvas from './components/GPUCanvas';
import Telemetry from './components/Telemetry';
import { ModelArchitecture, ModelParams, ProcessState, TelemetryData, ViewMode } from './types';

export default function App() {
  const [architecture, setArchitecture] = useState<ModelArchitecture>('Transformer');
  const [params, setParams] = useState<ModelParams>({ layers: 4, hiddenSize: 64, numHeads: 4, kernelSize: 3 });
  const [state, setState] = useState<ProcessState>('Idle');
  const [viewMode, setViewMode] = useState<ViewMode>('Architecture');
  
  const [telemetry, setTelemetry] = useState<TelemetryData[]>([]);
  const tickRef = useRef<number>(0);

  // Simulation Loop for Telemetry
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    
    if (state === 'Idle') {
        return;
    }

    if (state === 'Training') {
        // Reset telemetry if starting fresh
        if (tickRef.current === 0) setTelemetry([]);

        interval = setInterval(() => {
            tickRef.current += 1;
            
            setTelemetry(prev => {
                const step = tickRef.current * 10;
                const epoch = Math.floor(step / 100) + 1;
                
                // Simulated Loss: Exponential decay + noise
                const baseLoss = 2.5 * Math.exp(-step / 200) + 0.5;
                const noise = (Math.random() - 0.5) * 0.1;
                const currentLoss = Math.max(0.1, baseLoss + noise);

                // Hardware simulation based on architecture size
                const paramComplexity = (params.layers * params.hiddenSize) / 1000;
                const targetGpuMem = Math.min(80, 10 + paramComplexity * 20 + (Math.random()*2));
                const targetCompute = Math.min(100, 40 + paramComplexity * 30 + (Math.random()*15));

                const newData: TelemetryData = {
                    epoch,
                    step,
                    loss: currentLoss,
                    gpuMemory: targetGpuMem,
                    computeUtilization: targetCompute
                };

                const newHistory = [...prev, newData];
                if (newHistory.length > 50) newHistory.shift(); // Keep last 50 points
                return newHistory;
            });
        }, 500); // 2Hz update rate for telemetry
    } else if (state === 'Inference') {
        interval = setInterval(() => {
            tickRef.current += 1;
            setTelemetry(prev => {
                 const step = tickRef.current * 1;
                 const currentData = prev[prev.length-1] || { loss: 0 };
                 
                 const paramComplexity = (params.layers * params.hiddenSize) / 1000;
                 const targetGpuMem = Math.min(80, 5 + paramComplexity * 10 + (Math.random()*1));
                 const targetCompute = Math.min(100, 20 + paramComplexity * 15 + (Math.random()*30)); // Spiky inference compute

                 const newData: TelemetryData = {
                    epoch: 0,
                    step,
                    loss: currentData.loss, // Loss doesn't update in inference
                    gpuMemory: targetGpuMem,
                    computeUtilization: targetCompute
                };
                const newHistory = [...prev, newData];
                if (newHistory.length > 50) newHistory.shift();
                return newHistory;
            });
        }, 200); // Faster updates for inference
    }

    return () => clearInterval(interval);
  }, [state, params]);

  // Reset simulation when architecture or params change heavily
  useEffect(() => {
     if (state !== 'Idle') {
         setState('Idle');
     }
     setTelemetry([]);
     tickRef.current = 0;
  }, [architecture, params.layers]);

  return (
    <div className="flex w-screen h-screen bg-black text-slate-200">
      <Sidebar 
        architecture={architecture} setArchitecture={setArchitecture}
        params={params} setParams={setParams}
        state={state} setState={setState}
        viewMode={viewMode} setViewMode={setViewMode}
      />
      
      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex-1 relative p-4 pb-0 bg-black/90">
            {viewMode === 'Architecture' ? (
                <ModelCanvas architecture={architecture} params={params} state={state} speed={1} />
            ) : (
                <GPUCanvas state={state} speed={1} />
            )}
        </div>
        <Telemetry state={state} dataHistory={telemetry} />
      </div>
    </div>
  );
}
