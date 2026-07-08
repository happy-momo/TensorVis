<div align="center">

# 🧠 TensorVis

**Interactive 3D Visualizer for Neural Network Architectures & GPU Hardware**

[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![Three.js](https://img.shields.io/badge/Three.js-R3F-000000?logo=three.js&logoColor=white)](https://threejs.org)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)](https://vitejs.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)

**[🌐 Live Demo](https://happy-momo.github.io/tensorvis.github.io/)** · **[📖 English](#-tensorvis)** · **[📖 中文](#-tensorvis-中文)**

</div>

---

## 🇬🇧 TensorVis

TensorVis is an open-source, interactive 3D visualizer that provides deep intuition into **Neural Network Architectures** (Transformer, CNN, RNN) and their real-time execution on **GPU Silicon Hardware**. It renders the microscopic data flows, high-bandwidth memory access patterns, matrix multiplication operations, and gradient propagation during AI model Training and Inference — all at a smooth 60 FPS.

### ✨ Key Features

| Feature | Description |
|---------|-------------|
| 🏗️ **3D Architecture Visualization** | Explore Transformer Encoder-Decoder, CNN convolutional layers, and RNN time-unrolled sequences in full 3D with real matrix dimensions and data flow routes |
| 🔬 **GPU Microarchitecture View** | Inspect a realistic 2.5D GPU package: SXM baseboard, silicon interposer, compute die, 64 Streaming Multiprocessors, shared L2 cache, and 6 HBM3 memory stacks |
| ⚡ **Dynamic Execution Simulation** | Switch between `Idle`, `Training` (Forward + Backprop), and `Inference` states to observe how internal data dynamics shift in real time |
| 📊 **Live Telemetry Dashboard** | Real-time loss curve charting, GPU compute utilization (SM %), and VRAM allocation (GB) updated at up to 5 Hz |
| 🎯 **InstancedMesh Rendering** | Optimized with Three.js `InstancedMesh` and dynamic geometry reuse — rock-solid 60 FPS even with thousands of concurrent visual data points |

### 🏗️ Architecture Visualizations

#### Transformer
- Full **Encoder-Decoder** topology with per-layer visualization
- Weight matrices: `W_q`, `W_k`, `W_v` with animated cell intensities
- Q/K/V projections, self-attention scores `Softmax(Q·Kᵀ)`, attention outputs
- **Cross-attention bridges** from encoder to decoder
- FFN layers and inter-layer residual connections
- Red gradient backpropagation flows during Training

#### CNN
- RGB input channels rendered as separate feature planes
- Stacked convolutional layers with **animated sliding kernel filter** that moves across the input
- Highlighted output feature map cell being computed at each position
- Spatial dimension reduction across layers
- Backprop gradient flows during Training

#### RNN
- Time-unrolled sequence with per-timestep input tokens
- Weight matrices: `W_x`, `W_h`, `W_y` at each timestep
- Cell states `h(t)` and outputs `y(t)` with horizontal recurrent state flow
- **BPTT** (Backpropagation Through Time) gradient visualization

### 🔬 GPU Silicon View

A physically-grounded 2.5D GPU package model featuring:

| Component | Detail |
|-----------|--------|
| **SXM Baseboard** | High-bandwidth server form factor |
| **Silicon Interposer** | 2.5D packaging substrate connecting die to HBM |
| **Compute Die** | Central processor with metalness/roughness materials |
| **Shared L2 Cache** | Central cache fabric connecting both GPC clusters |
| **64 SMs** | Two GPC clusters (32 each) with L1 cache + ALU/Tensor Core instances, per-instance color modulation |
| **6× HBM3 Stacks** | 3 per side, with internal layer structure visible |
| **Data Flow Lines** | Green for forward weight fetches, red for backward gradient writes (Training mode) |

### 🎮 Controls

| Action | Binding |
|--------|---------|
| Rotate | Left-click + Drag |
| Pan | Right-click + Drag |
| Zoom | Scroll Wheel |
| Reset View | `[ Reset View ]` button (bottom center) |

### 🚀 Quick Start

#### Prerequisites
- Node.js v18+
- npm or pnpm

#### Installation

```bash
# Clone the repository
git clone https://github.com/happy-momo/TensorVis.git
cd TensorVis

# Install dependencies
npm install

# Start development server (http://localhost:3000)
npm run dev
```

#### Build for Production

```bash
# Build optimized static bundle → dist/
npm run build

# Preview the production build locally
npm run preview
```

### 🛠 Tech Stack

| Category | Technology |
|----------|-----------|
| **Framework** | React 19 + TypeScript |
| **Build Tool** | Vite 6 |
| **3D Graphics** | Three.js, React Three Fiber, React Three Drei |
| **Styling** | Tailwind CSS 4, Tailwind Merge, CLSX |
| **Charting** | Recharts |
| **Icons** | Lucide React |

### 🤝 Contributing

Contributions are welcome! Feel free to check the [issues page](https://github.com/happy-momo/TensorVis/issues).

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### 📄 License

Distributed under the [Apache-2.0 License](LICENSE).

---

## 🇨🇳 TensorVis 中文

TensorVis 是一个开源的交互式 3D 可视化工具，旨在帮助用户深入理解**神经网络架构**（Transformer、CNN、RNN）及其在 **GPU 硅片硬件**上的实时执行过程。它渲染了 AI 模型训练和推理过程中的微观数据流、高带宽内存访问模式、矩阵乘法运算和梯度传播——全部以流畅的 60 FPS 呈现。

### ✨ 核心特性

| 特性 | 说明 |
|------|------|
| 🏗️ **3D 架构可视化** | 在完整 3D 空间中探索 Transformer 编码器-解码器、CNN 卷积层和 RNN 时间展开序列，展示真实矩阵维度与数据流路径 |
| 🔬 **GPU 微架构视图** | 检视逼真的 2.5D GPU 封装：SXM 基板、硅中介层、计算芯片、64 个流多处理器、共享 L2 缓存和 6 个 HBM3 内存堆栈 |
| ⚡ **动态执行仿真** | 在 `空闲`、`训练`（前向 + 反向传播）和 `推理` 状态间切换，实时观察内部数据动态变化 |
| 📊 **实时遥测仪表盘** | 实时损失曲线图表、GPU 计算利用率（SM %）和显存分配（GB），最高 5 Hz 刷新 |
| 🎯 **实例化网格渲染** | 采用 Three.js `InstancedMesh` 和动态几何体复用优化——即使同时渲染数千个数据点也能保持稳定 60 FPS |

### 🏗️ 架构可视化详解

#### Transformer
- 完整的**编码器-解码器**拓扑，逐层可视化
- 权重矩阵：`W_q`、`W_k`、`W_v`，带有动态单元格亮度动画
- Q/K/V 投影、自注意力分数 `Softmax(Q·Kᵀ)`、注意力输出
- 从编码器到解码器的**交叉注意力桥接**
- FFN 层和层间残差连接
- 训练模式下的红色梯度反向传播流

#### CNN
- RGB 输入通道渲染为独立的特征平面
- 堆叠卷积层，带有**动画滑动卷积核**，在输入上移动
- 高亮显示每个位置正在计算的输出特征图单元格
- 跨层空间维度递减
- 训练模式下的反向传播梯度流

#### RNN
- 时间展开序列，每个时间步显示输入标记
- 每个时间步的权重矩阵：`W_x`、`W_h`、`W_y`
- 单元状态 `h(t)` 和输出 `y(t)`，带有水平循环状态流
- **BPTT**（时间反向传播）梯度可视化

### 🔬 GPU 硅片视图

基于物理的 2.5D GPU 封装模型，包含：

| 组件 | 细节 |
|------|------|
| **SXM 基板** | 高带宽服务器形态 |
| **硅中介层** | 2.5D 封装基板，连接芯片与 HBM |
| **计算芯片** | 中央处理器，采用金属度/粗糙度材质 |
| **共享 L2 缓存** | 连接两个 GPC 集群的中央缓存结构 |
| **64 个 SM** | 两个 GPC 集群（各 32 个），含 L1 缓存 + ALU/Tensor Core 实例，逐实例颜色调制 |
| **6× HBM3 堆栈** | 两侧各 3 个，内部层结构可见 |
| **数据流线** | 绿色表示前向权重获取，红色表示反向梯度写入（训练模式） |

### 🎮 交互控制

| 操作 | 绑定 |
|------|------|
| 旋转 | 左键拖拽 |
| 平移 | 右键拖拽 |
| 缩放 | 滚轮 |
| 重置视角 | 底部中央 `[ Reset View ]` 按钮 |

### 🚀 快速开始

#### 环境要求
- Node.js v18+
- npm 或 pnpm

#### 安装

```bash
# 克隆仓库
git clone https://github.com/happy-momo/TensorVis.git
cd TensorVis

# 安装依赖
npm install

# 启动开发服务器 (http://localhost:3000)
npm run dev
```

#### 生产构建

```bash
# 构建优化后的静态包 → dist/
npm run build

# 本地预览生产构建
npm run preview
```

### 🛠 技术栈

| 类别 | 技术 |
|------|------|
| **框架** | React 19 + TypeScript |
| **构建工具** | Vite 6 |
| **3D 图形** | Three.js、React Three Fiber、React Three Drei |
| **样式** | Tailwind CSS 4、Tailwind Merge、CLSX |
| **图表** | Recharts |
| **图标** | Lucide React |

### 🤝 参与贡献

欢迎贡献！请查看 [Issues 页面](https://github.com/happy-momo/TensorVis/issues)。

1. Fork 本仓库
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 发起 Pull Request

### 📄 许可证

基于 [Apache-2.0 许可证](LICENSE) 分发。
