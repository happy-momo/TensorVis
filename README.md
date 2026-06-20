# TensorVis - AI Hardware & Model Architecture Visualizer

TensorVis is an open-source, interactive 3D visualizer designed to provide deep intuition into both **Neural Network Architectures** (Transformers, CNNs, RNNs) and their real-time execution on **GPU Silicon Hardware**. 

Built with React, Three.js (@react-three/fiber), and Tailwind CSS, it visualizes the microscopic data flows, high-bandwidth memory access patterns, matrix multiplications, and gradients propagation during AI model Training and Inference.

## ✨ Features

- **Interactive 3D Topologies**: Dive into the physical layers of an AI model's architecture. Use your mouse to intuitively pan, zoom, and rotate around complex logical structures.
- **Microarchitecture GPU View**: Watch mathematical operations map directly to a simulated 2.5D GPU package, observing the data transfer between HBM3 memory stacks, Shared L2 Cache, and Streaming Multiprocessors (SMs).
- **Dynamic State Simulation**: Switch between `Idle`, `Training` (Forward + Backprop), and `Inference` execution states to see how internal system dynamics shift.
- **Live Telemetry Engine**: A simulated live dashboard charting model Loss, GPU Compute Utilization, and VRAM memory consumption at up to 5Hz.
- **Highly Optimized Rendering**: Built using Three.js `InstancedMesh` and dynamic geometry reuse, maintaining rock-solid 60 FPS even with thousands of concurrent visual data matrix points rendering simultaneously.

## 🚀 Quick Start

### Prerequisites
- Node.js (v18+)
- npm or pnpm

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/tensorvis.git
   cd tensorvis
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   The application will be available at `http://localhost:3000`.

### Building for Production

To build a highly optimized static bundle for deployment:
```bash
npm run build
```
The compiled assets will be placed in the `dist` directory. You can preview the production build using:
```bash
npm run preview
```

## 🛠 Tech Stack

- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite
- **3D Graphics**: Three.js, React Three Fiber, React Three Drei
- **Styling**: Tailwind CSS, Tailwind Merge, CLSX
- **Charting**: Recharts
- **Icons**: Lucide React

## 🎮 Interaction Controls

The 3D canvases support standard CAD-like mouse bindings for effortless navigation around the architectures:

- **Left-Click & Drag**: Rotate the camera around the focus target.
- **Right-Click & Drag**: Pan / Translate the camera view.
- **Scroll Wheel**: Zoom In/Out.
- **[ Reset View ]**: Bottom center button to instantly snap back to the default structural overview.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/your-username/tensorvis/issues) if you want to contribute.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

Distributed under the Apache-2.0 License. See `LICENSE` for more information.
