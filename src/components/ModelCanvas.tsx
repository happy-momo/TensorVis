import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Line, Text, Edges, Box, Instances, Instance } from '@react-three/drei';
import * as THREE from 'three';
import { ModelArchitecture, ModelParams, ProcessState } from '../types';

interface ModelCanvasProps {
  architecture: ModelArchitecture;
  params: ModelParams;
  state: ProcessState;
  speed: number;
}

const CameraResetter = ({ trigger, defaultPos, defaultTarget }: any) => {
    const { camera, controls } = useThree();
    useEffect(() => {
        if (trigger > 0) {
            camera.position.set(...defaultPos);
            if (controls) {
                (controls as any).target.set(...defaultTarget);
                (controls as any).update();
            }
        }
    }, [trigger, camera, controls, defaultPos, defaultTarget]);
    return null;
};

// -------------------------------------------------------------------------------- //
// ----------------------------- CORE VISUAL COMPONENTS --------------------------- //
// -------------------------------------------------------------------------------- //

// Precision Data Route using Dashed Lines (Perfect Alignment, High FPS)
const DataRoute = ({ start, end, color="#ffffff", isProcessing, speed=3, isGradient=false }: any) => {
    const lineRef = useRef<any>(null);
    useFrame((_, delta) => {
        if (isProcessing && lineRef.current?.material) {
            lineRef.current.material.dashOffset -= delta * speed * (isGradient ? -1 : 1);
        }
    });
    return (
        <group>
            {/* Background static line trace */}
            <Line points={[start, end]} color={color} opacity={0.15} transparent lineWidth={1} />
            {/* High speed flowing data dashed line */}
            <Line 
                ref={lineRef} 
                points={[start, end]} 
                color={isGradient ? "#f43f5e" : color} 
                dashed dashSize={1.5} gapSize={1.5} 
                lineWidth={isProcessing ? 3 : 0} 
                transparent opacity={isProcessing ? 0.9 : 0} 
            />
        </group>
    );
};

// Optimized Matrix Cells using InstancedMesh
const MatrixCells = ({ rows, cols, size, active, color, isWeight, cellOpacities }: any) => {
    const cellSize = size / Math.max(rows, cols);
    const offsetX = -(cols * cellSize) / 2 + (cellSize / 2);
    const offsetY = (rows * cellSize) / 2 - (cellSize / 2);

    const baseColor = useMemo(() => new THREE.Color(color), [color]);
    const instancesRef = useRef<any[]>([]);

    useFrame(({ clock }) => {
        if (!active) return;
        const time = clock.elapsedTime * 3;
        for (let i = 0; i < rows * cols; i++) {
            if (!instancesRef.current[i]) continue;
            const r = Math.floor(i / cols);
            const c = i % cols;
            const intensity = Math.max(0, Math.sin(time - (r+c)*0.5));
            const multiplier = 0.5 + intensity * (isWeight ? 0.8 : 1.5);
            instancesRef.current[i].color.copy(baseColor).multiplyScalar(multiplier * (isWeight ? cellOpacities[i] : 1));
        }
    });

    return (
        <Instances limit={rows * cols}>
            <planeGeometry args={[cellSize * 0.85, cellSize * 0.85]} />
            <meshBasicMaterial transparent opacity={0.85} toneMapped={false} color={color} depthWrite={false} />
            {Array.from({ length: rows * cols }).map((_, i) => {
                const r = Math.floor(i / cols);
                const c = i % cols;
                return (
                    <Instance 
                        key={i} 
                        ref={(el) => (instancesRef.current[i] = el)} 
                        position={[offsetX + c * cellSize, offsetY - r * cellSize, 0]} 
                    />
                );
            })}
        </Instances>
    );
};

// Precisely Aligned Matrix Visualizer centered at `position`
const MatrixVisualizer = ({ position, rows, cols, size, active, color, label, isWeight=false }: any) => {
    const cellSize = size / Math.max(rows, cols);
    const cellOpacities = useMemo(() => Array.from({length: rows*cols}, () => Math.random() * 0.7 + 0.3), [rows, cols]);

    return (
        <group position={position}>
            {label && (
                <Text position={[0, (rows * cellSize) / 2 + 0.8, 0]} fontSize={0.7} color={isWeight ? "#fcd34d" : "white"} outlineWidth={0.03} outlineColor="#000">
                    {label}
                </Text>
            )}
            <Box args={[cols * cellSize + 0.2, rows * cellSize + 0.2, 0.05]} position={[0, 0, -0.05]}>
                <meshBasicMaterial color="#0f172a" />
                <Edges color={isWeight ? "#78350f" : "#334155"} />
            </Box>
            <MatrixCells rows={rows} cols={cols} size={size} active={active} color={color} isWeight={isWeight} cellOpacities={cellOpacities} />
        </group>
    );
};

// -------------------------------------------------------------------------------- //
// ------------------------------ TRANSFORMER ------------------------------------- //
// -------------------------------------------------------------------------------- //

const TransformerVisualizer = ({ params, state }: { params: ModelParams, state: ProcessState }) => {
  const { layers } = params;
  const isProcessing = state !== 'Idle';
  // Extremely large spacing to prevent ANY overlap between Encoder-Decoder blocks and their matrices
  const SPACING = 110; 
  const nodes = [];

  for (let i = 0; i < layers; i++) {
    const y = i * SPACING;
    const isFirst = i === 0;
    const isLast = i === layers - 1;

    // --- ENCODER BLOCK (LEFT COLUMN X = -25) ---
    const encX = -25;
    
    // Group boundaries text
    nodes.push(
        <Text key={`enc-title-${i}`} position={[encX - 10, y + 42, -0.5]} fontSize={1.5} color="#94a3b8" anchorX="left" outlineWidth={0.05} outlineColor="#000">
            Encoder Block {i+1}
        </Text>
    );

    // Initial Encoder Input (or Output from previous)
    nodes.push(<MatrixVisualizer key={`eX-${i}`} position={[encX, y, 0]} rows={8} cols={4} size={6} active={isProcessing} color="#38bdf8" label={isFirst ? "Encoder Input (Tokens)" : "X_enc"} />);

    // Self-Attention Weights W_q, W_k, W_v
    nodes.push(<MatrixVisualizer key={`eWq-${i}`} position={[encX - 10, y + 10, 0]} rows={4} cols={4} size={4} active={isProcessing} color="#facc15" label="W_q" isWeight />);
    nodes.push(<MatrixVisualizer key={`eWk-${i}`} position={[encX, y + 10, 0]} rows={4} cols={4} size={4} active={isProcessing} color="#facc15" label="W_k" isWeight />);
    nodes.push(<MatrixVisualizer key={`eWv-${i}`} position={[encX + 10, y + 10, 0]} rows={4} cols={4} size={4} active={isProcessing} color="#facc15" label="W_v" isWeight />);

    // Q, K, V Projections
    nodes.push(<MatrixVisualizer key={`eQ-${i}`} position={[encX - 10, y + 20, 0]} rows={8} cols={4} size={6} active={isProcessing} color="#ec4899" label="Q = X·W_q" />);
    nodes.push(<MatrixVisualizer key={`eK-${i}`} position={[encX, y + 20, 0]} rows={8} cols={4} size={6} active={isProcessing} color="#a855f7" label="K = X·W_k" />);
    nodes.push(<MatrixVisualizer key={`eV-${i}`} position={[encX + 10, y + 20, 0]} rows={8} cols={4} size={6} active={isProcessing} color="#3b82f6" label="V = X·W_v" />);

    // Flows to Q,K,V
    nodes.push(<DataRoute key={`r-eQx-${i}`} start={[encX, y+3, 0]} end={[encX-10, y+17, 0]} color="#ec4899" isProcessing={isProcessing} />);
    nodes.push(<DataRoute key={`r-eKx-${i}`} start={[encX, y+3, 0]} end={[encX, y+17, 0]} color="#a855f7" isProcessing={isProcessing} />);
    nodes.push(<DataRoute key={`r-eVx-${i}`} start={[encX, y+3, 0]} end={[encX+10, y+17, 0]} color="#3b82f6" isProcessing={isProcessing} />);

    // Self Attention Scores & Output
    nodes.push(<MatrixVisualizer key={`eScore-${i}`} position={[encX - 5, y + 30, 0]} rows={8} cols={8} size={8} active={isProcessing} color="#ef4444" label="Softmax(Q·K^T)" />);
    nodes.push(<MatrixVisualizer key={`eAttn-${i}`} position={[encX, y + 42, 0]} rows={8} cols={4} size={6} active={isProcessing} color="#2dd4bf" label="Self-Attn Output" />);
    nodes.push(<DataRoute key={`r-eScore-${i}`} start={[encX-10, y+23, 0]} end={[encX-5, y+26, 0]} color="#ec4899" isProcessing={isProcessing} />); // Q to Score
    nodes.push(<DataRoute key={`r-eScore2-${i}`} start={[encX, y+23, 0]} end={[encX-5, y+26, 0]} color="#a855f7" isProcessing={isProcessing} />);   // K to Score
    nodes.push(<DataRoute key={`r-eAttn1-${i}`} start={[encX-5, y+34, 0]} end={[encX, y+39, 0]} color="#ef4444" isProcessing={isProcessing} />); // Score to Attn
    nodes.push(<DataRoute key={`r-eAttn2-${i}`} start={[encX+10, y+23, 0]} end={[encX, y+39, 0]} color="#3b82f6" isProcessing={isProcessing} />);  // V to Attn

    // Encoder Feed Forward Network & Final Output
    nodes.push(<MatrixVisualizer key={`eW1-${i}`} position={[encX - 8, y + 52, 0]} rows={4} cols={8} size={6} active={isProcessing} color="#facc15" label="FFN W1" isWeight />);
    nodes.push(<MatrixVisualizer key={`eOut-${i}`} position={[encX, y + 62, 0]} rows={8} cols={4} size={6} active={isProcessing} color="#38bdf8" label="Encoder Block Out" />);
    nodes.push(<DataRoute key={`r-eOut1-${i}`} start={[encX, y+45, 0]} end={[encX, y+59, 0]} color="#2dd4bf" isProcessing={isProcessing} />);
    nodes.push(<DataRoute key={`r-eOut2-${i}`} start={[encX-8, y+52, 0]} end={[encX, y+59, 0]} color="#facc15" isProcessing={isProcessing} />);

    // Inter-layer connection Encoder -> Encoder
    if (!isLast) {
        nodes.push(<DataRoute key={`r-eToE-${i}`} start={[encX, y+65, 0]} end={[encX, y+SPACING-3, 0]} color="#38bdf8" isProcessing={isProcessing} speed={4} />);
    }


    // --- DECODER BLOCK (RIGHT COLUMN X = 25) ---
    const decX = 25;

    nodes.push(
        <Text key={`dec-title-${i}`} position={[decX + 15, y + 42, -0.5]} fontSize={1.5} color="#94a3b8" anchorX="right" outlineWidth={0.05} outlineColor="#000">
            Decoder Block {i+1}
        </Text>
    );

    // Initial Decoder Input
    nodes.push(<MatrixVisualizer key={`dX-${i}`} position={[decX, y, 0]} rows={8} cols={4} size={6} active={isProcessing} color="#3b82f6" label={isFirst ? "Target Shifted Input" : "X_dec"} />);

    // MASKED Self-Attention (simplified representation)
    nodes.push(<MatrixVisualizer key={`dMW-${i}`} position={[decX - 8, y + 10, 0]} rows={4} cols={4} size={4} active={isProcessing} color="#facc15" label="Masked W_q,k,v" isWeight />);
    nodes.push(<MatrixVisualizer key={`dMAttn-${i}`} position={[decX, y + 18, 0]} rows={8} cols={4} size={6} active={isProcessing} color="#c084fc" label="Masked Self-Attn Out" />);
    nodes.push(<DataRoute key={`r-dMAttn-${i}`} start={[decX, y+3, 0]} end={[decX, y+15, 0]} color="#3b82f6" isProcessing={isProcessing} />);

    // CROSS ATTENTION (CRITICAL LINK: Decoder Q interacts with Encoder K, V)
    nodes.push(<MatrixVisualizer key={`dCWq-${i}`} position={[decX - 10, y + 26, 0]} rows={4} cols={4} size={4} active={isProcessing} color="#facc15" label="Cross W_q" isWeight />);
    nodes.push(<MatrixVisualizer key={`dCQ-${i}`} position={[decX - 10, y + 36, 0]} rows={8} cols={4} size={6} active={isProcessing} color="#ec4899" label="Q_dec = X_dec·W_q" />);
    nodes.push(<DataRoute key={`r-dCQ-${i}`} start={[decX, y+21, 0]} end={[decX-10, y+33, 0]} color="#c084fc" isProcessing={isProcessing} />); // Masked Attn Out -> Cross Q

    nodes.push(<MatrixVisualizer key={`dCWk-${i}`} position={[decX, y + 26, 0]} rows={4} cols={4} size={4} active={isProcessing} color="#facc15" label="Cross W_k" isWeight />);
    nodes.push(<MatrixVisualizer key={`dCWv-${i}`} position={[decX + 10, y + 26, 0]} rows={4} cols={4} size={4} active={isProcessing} color="#facc15" label="Cross W_v" isWeight />);
    
    nodes.push(<MatrixVisualizer key={`dCK-${i}`} position={[decX, y + 36, 0]} rows={8} cols={4} size={6} active={isProcessing} color="#a855f7" label="K_enc = EncOut·W_k" />);
    nodes.push(<MatrixVisualizer key={`dCV-${i}`} position={[decX + 10, y + 36, 0]} rows={8} cols={4} size={6} active={isProcessing} color="#3b82f6" label="V_enc = EncOut·W_v" />);

    // CROSS-ATTENTION BRIDGES: From Encoder Output to Decoder's K and V matrices
    // Using EncOut of the CURRENT layer (standard Transformer uses final EncOut, but layer-to-layer visual is cleaner here or we just draw it)
    const encOutY = y + 62;
    nodes.push(<DataRoute key={`r-CrossK-${i}`} start={[encX + 3, encOutY, 0]} end={[decX, y+33, 0]} color="#38bdf8" isProcessing={isProcessing} speed={4} />);
    nodes.push(<DataRoute key={`r-CrossV-${i}`} start={[encX + 3, encOutY, 0]} end={[decX+10, y+33, 0]} color="#38bdf8" isProcessing={isProcessing} speed={4} />);

    // Cross Attention Scores & Output
    nodes.push(<MatrixVisualizer key={`dCScore-${i}`} position={[decX - 5, y + 46, 0]} rows={8} cols={8} size={8} active={isProcessing} color="#ef4444" label="Cross-Attn Scores" />);
    nodes.push(<MatrixVisualizer key={`dCAttn-${i}`} position={[decX, y + 58, 0]} rows={8} cols={4} size={6} active={isProcessing} color="#2dd4bf" label="Cross-Attn Output" />);
    nodes.push(<DataRoute key={`r-dCScore1-${i}`} start={[decX-10, y+39, 0]} end={[decX-5, y+42, 0]} color="#ec4899" isProcessing={isProcessing} />);
    nodes.push(<DataRoute key={`r-dCScore2-${i}`} start={[decX, y+39, 0]} end={[decX-5, y+42, 0]} color="#a855f7" isProcessing={isProcessing} />);
    nodes.push(<DataRoute key={`r-dCAttn1-${i}`} start={[decX-5, y+50, 0]} end={[decX, y+55, 0]} color="#ef4444" isProcessing={isProcessing} />);
    nodes.push(<DataRoute key={`r-dCAttn2-${i}`} start={[decX+10, y+39, 0]} end={[decX, y+55, 0]} color="#3b82f6" isProcessing={isProcessing} />);

    // Decoder Feed Forward & Final Output
    nodes.push(<MatrixVisualizer key={`dOut-${i}`} position={[decX, y + 70, 0]} rows={8} cols={4} size={6} active={isProcessing} color="#3b82f6" label={isLast ? "Decoder Final Logits" : "Decoder Block Out"} />);
    nodes.push(<DataRoute key={`r-dOut-${i}`} start={[decX, y+61, 0]} end={[decX, y+67, 0]} color="#2dd4bf" isProcessing={isProcessing} />);

    // Inter-layer connection Decoder -> Decoder
    if (!isLast) {
        nodes.push(<DataRoute key={`r-dToD-${i}`} start={[decX, y+73, 0]} end={[decX, y+SPACING-3, 0]} color="#3b82f6" isProcessing={isProcessing} speed={4} />);
    }

    // Gradient backward flow example on Decoder Out to Cross Attn Out
    if (state === 'Training') {
        nodes.push(<DataRoute key={`grad-${i}`} start={[decX, y + 70, 0]} end={[decX, y + 58, 0]} color="#f43f5e" isProcessing={true} isGradient speed={3} />);
    }
  }

  return <group position={[0, -SPACING * (layers-1) / 2, 0]}>{nodes}</group>;
};

// -------------------------------------------------------------------------------- //
// ---------------------------------- CNN ----------------------------------------- //
// -------------------------------------------------------------------------------- //

// Dynamic CNN Layer simulating the exact mathematical convolution operation
const DynamicCNNLayer = ({ zIn, zOut, inDims, outDims, kernelSize, active, colorIn="#3b82f6", colorOut="#00bfa5", label }: any) => {
    const sliderRef = useRef<THREE.Group>(null);
    const highlightRef = useRef<THREE.Group>(null);
    const cellScale = 1.0;

    useFrame(({ clock }) => {
        if (!active || !sliderRef.current || !highlightRef.current) { 
            if(sliderRef.current) sliderRef.current.visible = false;
            if(highlightRef.current) highlightRef.current.visible = false;
            return; 
        }
        sliderRef.current.visible = true;
        highlightRef.current.visible = true;

        const t = clock.elapsedTime * 6; // Convolution sliding speed
        const totalSteps = outDims * outDims;
        const step = Math.floor(t % totalSteps);
        const r = Math.floor(step / outDims);
        const c = step % outDims;

        // Position on input (top-left aligned tracking)
        const inStartX = -(inDims * cellScale) / 2 + (kernelSize * cellScale) / 2;
        const inStartY = (inDims * cellScale) / 2 - (kernelSize * cellScale) / 2;
        sliderRef.current.position.set(inStartX + c*cellScale, inStartY - r*cellScale, zIn);

        // Position on output
        const outStartX = -(outDims * cellScale) / 2 + cellScale / 2;
        const outStartY = (outDims * cellScale) / 2 - cellScale / 2;
        highlightRef.current.position.set(outStartX + c*cellScale, outStartY - r*cellScale, zOut);
    });

    return (
        <group>
           <MatrixVisualizer position={[0,0,zIn]} rows={inDims} cols={inDims} size={inDims*cellScale} active={active} color={colorIn} label={label || "Input"} />
           <MatrixVisualizer position={[0,0,zOut]} rows={outDims} cols={outDims} size={outDims*cellScale} active={active} color={colorOut} label="Feature Map Output" />

           {/* Sliding Kernel Filter Box */}
           <group ref={sliderRef}>
               <Box args={[kernelSize*cellScale + 0.1, kernelSize*cellScale + 0.1, 0.4]} position={[0,0,0.2]}>
                   <meshStandardMaterial color="#facc15" transparent opacity={0.6} emissive="#facc15" emissiveIntensity={0.5} />
                   <Edges color="white" />
               </Box>
           </group>

           {/* Output Highlight Cell */}
           <group ref={highlightRef}>
               <Box args={[cellScale + 0.1, cellScale + 0.1, 0.4]} position={[0,0,0.2]}>
                   <meshStandardMaterial color="#ef4444" transparent opacity={0.8} emissive="#ef4444" emissiveIntensity={1} />
               </Box>
           </group>

           {/* Main Data Link connecting Image to Feature Map */}
           <DataRoute start={[0,0,zIn+0.2]} end={[0,0,zOut-0.2]} color={colorOut} isProcessing={active} speed={5} />
        </group>
    );
};

const CNNVisualizer = ({ params, state }: { params: ModelParams, state: ProcessState }) => {
    const { layers } = params;
    const isProcessing = state !== 'Idle';
    const layerSpacing = 30;
    const nodes = [];

    // RGB Input Image (z = 0, -2, -4)
    nodes.push(<MatrixVisualizer key="in-r" position={[-10, 0, 0]} rows={10} cols={10} size={10} active={isProcessing} color="#ef4444" label="Input Red" />);
    nodes.push(<MatrixVisualizer key="in-g" position={[0, 0, 0]} rows={10} cols={10} size={10} active={isProcessing} color="#22c55e" label="Input Green" />);
    nodes.push(<MatrixVisualizer key="in-b" position={[10, 0, 0]} rows={10} cols={10} size={10} active={isProcessing} color="#3b82f6" label="Input Blue" />);
    
    nodes.push(<DataRoute key={`r-rgb`} start={[0,0,-0.5]} end={[0, 0, -layerSpacing+0.5]} color="#facc15" isProcessing={isProcessing} speed={6} />);

    for (let i=0; i<layers; i++) {
        const zIn = -(i) * layerSpacing - (i === 0 ? layerSpacing : 0);
        const zOut = zIn - layerSpacing;
        const dims = Math.max(3, 10 - (i+1)*2); // Image shrinks
        
        nodes.push(
            <DynamicCNNLayer 
                key={`cnn-${i}`} 
                zIn={zIn} zOut={zOut} 
                inDims={dims+2} outDims={dims} 
                kernelSize={3} 
                active={isProcessing} 
                layerIdx={i}
                colorIn={i === 0 ? "#8b5cf6" : "#00bfa5"}
                label={i === 0 ? "Conv Layer 1 Input" : `Conv Layer ${i+1} Input`}
            />
        );

        if (state === 'Training') {
             // Backward gradient flow perfectly aligned
             nodes.push(<DataRoute key={`grad-${i}`} start={[0, 0, zOut]} end={[0, 0, zIn]} color="#f43f5e" isProcessing={true} isGradient speed={4} />);
        }
    }

    return <group position={[0,0,layerSpacing*layers/2]}>{nodes}</group>;
};

// -------------------------------------------------------------------------------- //
// ---------------------------------- RNN ----------------------------------------- //
// -------------------------------------------------------------------------------- //

const RNNVisualizer = ({ params, state }: { params: ModelParams, state: ProcessState }) => {
    const { layers: sequenceLength } = params;
    const isProcessing = state !== 'Idle';
    const xSpacing = 22;
    const nodes = [];

    const tokens = ["Predict", "Time", "Series", "Language", "Sequence", "Modeling"];

    for (let t=0; t<Math.min(sequenceLength, tokens.length); t++) {
        const x = t * xSpacing - (sequenceLength * xSpacing)/2;
        
        nodes.push(<Text key={`t-${t}`} position={[x, -12, 0]} fontSize={2} color="#cbd5e1" outlineWidth={0.08} outlineColor="#000">Time Step t={t}</Text>);

        nodes.push(<MatrixVisualizer key={`x-${t}`} position={[x, -8, 0]} rows={1} cols={6} size={6} active={isProcessing} color="#38bdf8" label={`x(t) = "${tokens[t]}"`} />);
        
        nodes.push(<MatrixVisualizer key={`wx-${t}`} position={[x - 5, -2, 0]} rows={4} cols={6} size={5} active={isProcessing} color="#facc15" label="W_x" isWeight />);
        if (t > 0) {
            nodes.push(<MatrixVisualizer key={`wh-${t}`} position={[x + 5, -2, 0]} rows={4} cols={4} size={5} active={isProcessing} color="#facc15" label="W_h" isWeight />);
            nodes.push(<DataRoute key={`rt-wh-${t}`} start={[x+5, -4.5, 0]} end={[x+2, -4.5, 0]} color="#facc15" isProcessing={isProcessing} speed={3} />); 
        }

        nodes.push(<MatrixVisualizer key={`h-${t}`} position={[x, 5, 0]} rows={1} cols={4} size={5} active={isProcessing} color="#ec4899" label="Cell State h(t)" />);
        
        nodes.push(<MatrixVisualizer key={`wy-${t}`} position={[x, 11, 0]} rows={4} cols={4} size={5} active={isProcessing} color="#facc15" label="W_y" isWeight />);
        nodes.push(<MatrixVisualizer key={`y-${t}`} position={[x, 17, 0]} rows={1} cols={4} size={5} active={isProcessing} color="#2dd4bf" label="Output y(t) (Logits)" />);

        // Vertical computations routes
        nodes.push(<DataRoute key={`rt-x-${t}`} start={[x, -6.5, 0]} end={[x, 3.5, 0]} color="#38bdf8" isProcessing={isProcessing} speed={4}/>);
        nodes.push(<DataRoute key={`rt-wx-${t}`} start={[x-5, 0.5, 0]} end={[x-2, 3.5, 0]} color="#facc15" isProcessing={isProcessing} speed={4}/>);
        
        nodes.push(<DataRoute key={`rt-h-wy-${t}`} start={[x, 6.5, 0]} end={[x, 8.5, 0]} color="#ec4899" isProcessing={isProcessing} speed={4}/>);
        nodes.push(<DataRoute key={`rt-wy-y-${t}`} start={[x, 13.5, 0]} end={[x, 15.5, 0]} color="#facc15" isProcessing={isProcessing} speed={4}/>);

        // Horizontal Time Dependency Flow (h(t-1) -> h(t))
        if (t < sequenceLength - 1) {
            nodes.push(<DataRoute key={`rt-time-${t}`} start={[x+2.5, 5, 0]} end={[x+xSpacing-2.5, 5, 0]} color="#ec4899" isProcessing={isProcessing} speed={3}/>);
            
            // Backpropagation Through Time (BPTT) error flow
            if (state === 'Training') {
                nodes.push(<DataRoute key={`grad-time-${t}`} start={[x+xSpacing-2.5, 3.5, 0]} end={[x+2.5, 3.5, 0]} color="#f43f5e" isProcessing={true} isGradient speed={2.5} />);
            }
        }
    }
    return <group>{nodes}</group>;
};

export default function ModelCanvas({ architecture, params, state, speed }: ModelCanvasProps) {
  const [resetKey, setResetKey] = useState(0);

  return (
    <div className="w-full h-full bg-slate-950 rounded-xl overflow-hidden relative border border-slate-800 shadow-2xl">
      <button 
          onClick={() => setResetKey(k => k + 1)}
          className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-md font-mono text-xs border border-slate-600 shadow-xl transition-colors cursor-pointer"
      >
          [ Reset View ]
      </button>
      <div className="absolute bottom-4 right-4 z-10 px-3 py-2 bg-slate-900/80 backdrop-blur rounded-lg border border-slate-700 font-mono text-[10px] text-slate-400 pointer-events-none flex gap-3 shadow-lg">
        <span><b className="text-slate-300">Left-Click:</b> Rotate</span>
        <span><b className="text-slate-300">Right-Click:</b> Pan</span>
        <span><b className="text-slate-300">Scroll:</b> Zoom</span>
      </div>
      <div className="absolute top-4 left-4 z-10 p-4 bg-slate-900/90 backdrop-blur rounded-lg border border-slate-700 font-mono text-sm text-slate-300 pointer-events-none w-80">
        <h3 className="text-emerald-400 font-bold mb-2 uppercase tracking-tight">{architecture} True Architecture</h3>
        <p className="mb-3 text-slate-400 border-b border-slate-800 pb-2 leading-tight">Explicit Matrix Dimensions & Real-time Graph Execution Flows</p>
        <div className="space-y-2">
            <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-[#facc15] shadow-[0_0_8px_#facc15]"></span> Layer Learned Weights
            </div>
            <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-[#38bdf8] shadow-[0_0_8px_#38bdf8]"></span> Forward Activations Data
            </div>
            {state === 'Training' && (
                <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-sm bg-[#f43f5e] shadow-[0_0_8px_#f43f5e]"></span> Backpropagation Gradients
                </div>
            )}
            {architecture === 'Transformer' && (
                 <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded bg-[#ec4899] shadow-[0_0_8px_#ec4899]"></span> Query / Key / Value Proj.
                </div>
            )}
        </div>
      </div>
      <Canvas camera={{ position: [0, 40, 110], fov: 50 }}>
        <CameraResetter trigger={resetKey} defaultPos={[0, 40, 110]} defaultTarget={[0, 40, 0]} />
        <fog attach="fog" args={['#020617', 80, 400]} />
        <ambientLight intensity={1.0} />
        <pointLight position={[30, 50, 30]} intensity={2.0} />
        <pointLight position={[-30, -20, -30]} intensity={1.0} />
        
        {architecture === 'Transformer' && <TransformerVisualizer params={params} state={state} />}
        {architecture === 'CNN' && <CNNVisualizer params={params} state={state} />}
        {architecture === 'RNN' && <RNNVisualizer params={params} state={state} />}
        
        <OrbitControls 
            makeDefault 
            enableDamping 
            dampingFactor={0.05} 
            maxDistance={400} 
            minDistance={10} 
            target={[0, 40, 0]} 
            enablePan={true}
            enableZoom={true}
            panSpeed={2.0}
            zoomSpeed={1.5}
            rotateSpeed={0.8}
            screenSpacePanning={true}
        />
      </Canvas>
    </div>
  );
}
