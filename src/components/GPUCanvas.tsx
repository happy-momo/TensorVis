import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Box, Text, Edges, Line, Instances, Instance } from '@react-three/drei';
import * as THREE from 'three';
import { ProcessState } from '../types';

interface GPUCanvasProps {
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


// Highly optimized Data Stream using dashed lines instead of particles
const GPUFlowLine = ({ start, end, active, color="#00e676", speed=5 }: any) => {
    const lineRef = useRef<any>(null);
    useFrame((_, delta) => {
        if (active && lineRef.current?.material) {
            lineRef.current.material.dashOffset -= delta * speed;
        }
    });

    return (
        <Line 
            ref={lineRef} 
            points={[start, end]} 
            color={color} 
            dashed 
            dashSize={0.4} 
            gapSize={0.4} 
            lineWidth={3} 
            transparent 
            opacity={active ? 1 : 0.05} 
        />
    );
};

// Represents all Streaming Multiprocessors (SMs) / GPU Compute Cluster segment using optimized InstancedMesh
const SMMatrices = ({ active }: { active: boolean }) => {
    const smPositions = useMemo(() => {
        const pos = [];
        // Left GPCs
        for (let i = 0; i < 32; i++) {
             const x = -3.8 + (i % 4) * 1.1;
             const z = Math.floor(i / 4) * 1.0 - 3.5;
             pos.push([x, 0.15, z]);
        }
        // Right GPCs
        for (let i = 0; i < 32; i++) {
             const x = 1.6 + (i % 4) * 1.1;
             const z = Math.floor(i / 4) * 1.0 - 3.5;
             pos.push([x, 0.15, z]);
        }
        return pos;
    }, []);

    const l1Refs = useRef<any[]>([]);
    const aluRefs = useRef<any[]>([]);
    const l1Base = useMemo(() => new THREE.Color("#3b82f6"), []);
    const aluBase = useMemo(() => new THREE.Color("#f97316"), []);

    useFrame(({ clock }) => {
        if (!active) return;
        const time = clock.elapsedTime * 15;
        for (let i = 0; i < 64; i++) {
            const pos = smPositions[i];
            const t = time + pos[0]*5 + pos[2]*5;
            
            const l1Intensity = Math.abs(Math.sin(t)) * 0.8 + 0.2;
            const aluIntensity = Math.abs(Math.cos(t*1.5)) * 1.5 + 0.2;
            
            if (l1Refs.current[i]) l1Refs.current[i].color.copy(l1Base).multiplyScalar(l1Intensity);
            if (aluRefs.current[i]) aluRefs.current[i].color.copy(aluBase).multiplyScalar(aluIntensity);
        }
    });

    return (
        <group>
            {/* Housing Instances */}
            <Instances limit={64}>
                <boxGeometry args={[1.0, 0.1, 0.8]} />
                <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.6}/>
                {smPositions.map((pos, i) => <Instance key={`h-${i}`} position={pos as any} />)}
            </Instances>

            {/* L1 Cache Instances */}
            <Instances limit={64}>
                <boxGeometry args={[0.8, 0.08, 0.2]} />
                <meshBasicMaterial color="#3b82f6" toneMapped={false} />
                {smPositions.map((pos, i) => (
                    <Instance key={`l1-${i}`} ref={(el) => l1Refs.current[i] = el} position={[pos[0], pos[1] + 0.05, pos[2] - 0.25]} />
                ))}
            </Instances>

            {/* ALU / Tensor Core Instances */}
            <Instances limit={64}>
                <boxGeometry args={[0.8, 0.06, 0.4]} />
                <meshBasicMaterial color="#f97316" toneMapped={false} />
                {smPositions.map((pos, i) => (
                    <Instance key={`alu-${i}`} ref={(el) => aluRefs.current[i] = el} position={[pos[0], pos[1] + 0.05, pos[2] + 0.15]} />
                ))}
            </Instances>
        </group>
    );
};

export default function GPUCanvas({ state, speed }: GPUCanvasProps) {
  const isProcessing = state !== 'Idle';
  const [resetKey, setResetKey] = useState(0);
  // Six physical HBM3 memory stacks common in modern datacenter GPUs (like H100)
  const hbmPositions = [
      [-6.5, 0.4, -3.5], [-6.5, 0.4, 0], [-6.5, 0.4, 3.5],
      [ 6.5, 0.4, -3.5], [ 6.5, 0.4, 0], [ 6.5, 0.4, 3.5]
  ];

  return (
    <div className="w-full h-full bg-[#020617] rounded-xl overflow-hidden relative border border-slate-800 shadow-2xl">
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
        <div className="absolute top-4 left-4 z-10 p-4 bg-slate-900/90 backdrop-blur rounded-lg border border-slate-700 font-mono text-xs text-slate-300 pointer-events-none">
            <h3 className="text-amber-400 font-bold mb-2 uppercase tracking-tight text-sm">GPU Silicon / Microarchitecture</h3>
            <p className="mb-3 text-slate-400 border-b border-slate-800 pb-2">Realistic Physical Topology & Flows</p>
            <div className="space-y-2">
                <p className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded bg-orange-500 shadow-[0_0_8px_#f97316]"></span> Tensor Core MAC Computations
                </p>
                <p className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded bg-blue-500"></span> Register / L1 Cache Access
                </p>
                <p className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-sm bg-[#00e676] shadow-[0_0_8px_#00e676]"></span> NVLink / PCIe Fabric Fetch
                </p>
                 {state === 'Training' && (
                     <p className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-sm bg-[#f43f5e] shadow-[0_0_8px_#f43f5e]"></span> Backprop Memory Writes
                    </p>
                 )}
            </div>
        </div>
      <Canvas camera={{ position: [0, 16, 16], fov: 45 }}>
        <CameraResetter trigger={resetKey} defaultPos={[0, 16, 16]} defaultTarget={[0, 0, 0]} />
        <fog attach="fog" args={['#020617', 20, 60]} />
        <ambientLight intensity={0.6} />
        <directionalLight position={[10, 20, 10]} intensity={1.5} />
        
        {/* SXM Server Base Board */}
        <Box args={[18, 0.2, 14]} position={[0, -0.4, 0]}>
            <meshStandardMaterial color="#022c22" metalness={0.4} roughness={0.7} />
        </Box>
        <Text position={[0, -0.25, 6]} rotation={[-Math.PI/2, 0, 0]} fontSize={0.5} color="#4ade80" opacity={0.6}>SXM HIGH BANDWIDTH BASEBOARD</Text>

        {/* Silicon Interposer (2.5D Packaging) interconnects HBM with Die */}
        <Box args={[16, 0.1, 11]} position={[0, -0.25, 0]}>
            <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.4} />
            <Edges color="#475569" />
        </Box>

        {/* Compute Processor Die */}
        <Box args={[9.5, 0.3, 9]} position={[0, -0.05, 0]}>
            <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.1} />
            <Edges color="#1e293b" />
        </Box>
        <Text position={[0, 0.11, -4.0]} rotation={[-Math.PI/2, 0, 0]} fontSize={0.4} color="#94a3b8" opacity={0.5}>
            AI DATACENTER GPU COMPUTE DIE
        </Text>

        {/* Huge Shared Central L2 Cache */}
        <Box args={[1.5, 0.2, 8.5]} position={[0, 0.1, 0]}>
            <meshBasicMaterial color="#1e40af" toneMapped={false} />
            <Edges color="#3b82f6" opacity={0.5} transparent />
        </Box>
        <Text position={[0, 0.25, 0]} rotation={[-Math.PI/2, 0, -Math.PI/2]} fontSize={0.5} color="#93c5fd" opacity={0.8}>SHARED L2 CACHE FABRIC</Text>

        {/* Instanced GPC Core Arrays */}
        <SMMatrices active={isProcessing} />

        {/* High-speed GPU Flow Lines connecting L2 to SMs */}
        {Array.from({ length: 32 }).map((_, i) => {
             const xLeft = -3.8 + (i % 4) * 1.1;
             const zLeft = Math.floor(i / 4) * 1.0 - 3.5;
             const xRight = 1.6 + (i % 4) * 1.1;
             const zRight = Math.floor(i / 4) * 1.0 - 3.5;
             return (
                <group key={`l2-conn-${i}`}>
                    <GPUFlowLine start={[-0.8, 0.2, zLeft]} end={[xLeft+0.5, 0.2, zLeft]} active={isProcessing} color="#3b82f6" speed={3} />
                    <GPUFlowLine start={[0.8, 0.2, zRight]} end={[xRight-0.5, 0.2, zRight]} active={isProcessing} color="#3b82f6" speed={3} />
                </group>
             );
        })}

        {/* 6 High Bandwidth Memory (HBM3) Modules */}
        {hbmPositions.map((pos, i) => (
            <group key={`hbm-${i}`}>
                <Box args={[2.0, 1.4, 2.5]} position={pos as [number, number, number]}>
                    <meshStandardMaterial color="#1e3a8a" transparent opacity={0.8} />
                    <Edges color="#3b82f6" />
                </Box>
                {Array.from({length: 6}).map((_, lyr) => (
                     <Box key={lyr} args={[1.8, 0.1, 2.3]} position={[pos[0], pos[1] - 0.5 + lyr*0.2, pos[2]]}>
                         <meshBasicMaterial color="#60a5fa" />
                     </Box>
                ))}
                <Text position={[pos[0], pos[1] + 1.0, pos[2]]} rotation={[-Math.PI/2, 0, 0]} fontSize={0.4} color="white">
                    HBM {i+1}
                </Text>
            </group>
        ))}

        {/* High-speed Interconnect Memory Buses */}
        {hbmPositions.map((pos, i) => (
            <group key={`flow-bus-${i}`}>
                 {/* Forward Pass: Activating fetching weights/metadata from memory to silicon */}
                 {Array.from({length: 8}).map((_, j) => (
                    <GPUFlowLine 
                        key={`${i}-fetch-${j}`} 
                        start={[pos[0], 0.2, pos[2] + (j-3.5)*0.3] as [number,number,number]} 
                        end={[pos[0] > 0 ? 0.8 : -0.8, 0.2, pos[2] + (j-3.5)*0.3] as [number,number,number]} 
                        active={isProcessing} 
                        color="#00e676"
                        speed={Math.random() * 2 + 2} // Organic varying bus speeds
                    />
                 ))}
                 
                 {/* Backward Pass: Loss error and gradients writing back to VRAM */}
                 {state === 'Training' && Array.from({length: 6}).map((_, j) => (
                    <GPUFlowLine 
                        key={`${i}-grad-${j}`} 
                        start={[pos[0] > 0 ? 0.8 : -0.8, 0.2, pos[2] + (j-2.5)*0.4] as [number,number,number]} 
                        end={[pos[0], 0.2, pos[2] + (j-2.5)*0.4] as [number,number,number]} 
                        active={isProcessing} 
                        color="#f43f5e"
                        speed={Math.random() * 3 + 2}
                    />
                 ))}
            </group>
        ))}

        <OrbitControls 
            makeDefault 
            maxPolarAngle={Math.PI/2.1} 
            minDistance={5} 
            maxDistance={80} 
            target={[0, 0, 0]} 
            enableDamping 
            dampingFactor={0.05}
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
