export type ModelArchitecture = 'Transformer' | 'CNN' | 'RNN';
export type ViewMode = 'Architecture' | 'GPU';
export type ProcessState = 'Idle' | 'Training' | 'Inference';

export interface ModelParams {
  layers: number;
  hiddenSize: number;
  numHeads?: number; // Transformer only
  kernelSize?: number; // CNN only
}

export interface TelemetryData {
  epoch: number;
  step: number;
  loss: number;
  gpuMemory: number;
  computeUtilization: number;
}
