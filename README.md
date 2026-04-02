# 🧠 SynapticFlow

**Interactive 3D Neural Network Architect & Visualizer**

[![Vercel](https://img.shields.io/badge/Vercel-Deployed-black?style=flat-square&logo=vercel)](https://your-project.vercel.app)
[![React](https://img.shields.io/badge/React-18-blue?style=flat-square&logo=react)](https://reactjs.org/)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL-black?style=flat-square&logo=three.js)](https://threejs.org/)
[![TensorFlow.js](https://img.shields.io/badge/TensorFlow.js-ML-orange?style=flat-square&logo=tensorflow)](https://www.tensorflow.org/js)

![SynapticFlow Preview](https://your-screenshot-url.png)

## ✨ Features

### 🎨 **Stunning Visual Design**
- **Glassmorphism UI** with backdrop blur and transparency effects
- **Dark/Light mode** with seamless transitions
- **Animated gradients** and glowing neural network nodes
- **Responsive design** that works on all devices

### 🧠 **Interactive 3D Visualization**
- **Real-time 3D rendering** using React Three Fiber and Three.js
- **Neural network architecture** displayed as interactive nodes and connections
- **Live data flow animation** showing information propagation
- **Node activation visualization** with dynamic colors and sizes
- **Orbit controls** for 360° exploration

### ⚡ **Machine Learning Engine**
- **TensorFlow.js** integration for browser-based training
- **Multiple datasets**: MNIST, Fashion-MNIST, Iris, XOR, Spiral
- **Customizable architecture**: Add/remove layers, adjust units, change activations
- **Real-time training metrics**: Loss, accuracy, validation curves
- **Export/Import** trained models as JSON

### 📊 **Advanced Analytics**
- **Live charts** using Recharts for loss and accuracy curves
- **Mathematical formula overlay** showing forward/backward propagation equations
- **Training history log** with epoch-by-epoch breakdown
- **System performance** monitoring (memory usage, training time)

### 🛠️ **Developer Experience**
- **TypeScript** for type safety
- **Zustand** for state management
- **Vite** for fast development and building
- **Modular architecture** with reusable components

## 🚀 Tech Stack

| Frontend | Backend | ML/Visualization |
|----------|---------|------------------|
| React 18 | Node.js | TensorFlow.js |
| TypeScript | Express | Three.js |
| Tailwind CSS | Socket.io | React Three Fiber |
| Framer Motion | CORS | Recharts |
| Zustand | - | KaTeX |

## 📦 Installation

### Prerequisites
- Node.js 18+
- npm or yarn

### Clone & Install

```bash
# Clone the repository
git clone https://github.com/yourusername/synapticflow.git
cd synapticflow

# Install client dependencies
cd client
npm install

# Install server dependencies
cd ../server
npm install
```

### Development

```bash
# Start the server
cd server
npm run dev

# In a new terminal, start the client
cd client
npm run dev
```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:5000

### Building for Production

```bash
# Build the client
cd client
npm run build

# The build output will be in the `dist` folder
```

## 🌐 Deployment

### Vercel (Frontend)

1. Push your code to GitHub
2. Connect your repository to [Vercel](https://vercel.com)
3. Set the root directory to `client`
4. Deploy!

### Railway/Render (Backend)

1. Create a new project on [Railway](https://railway.app) or [Render](https://render.com)
2. Connect your GitHub repository
3. Set the root directory to `server`
4. Add environment variables if needed
5. Deploy!

## 🎯 Usage Guide

### Building Your Network
1. **Select a dataset** from the dropdown (MNIST, Fashion, etc.)
2. **Add layers** using the "Add Layer" button
   - Dense layers with customizable units
   - Dropout for regularization
   - Batch normalization
3. **Configure training parameters**:
   - Learning rate (0.0001 - 0.1)
   - Batch size (1 - 128)
   - Epochs (1 - 100)

### Training
1. Click **"Start Training"** to begin
2. Watch the **3D visualization** as data flows through the network
3. Monitor **real-time metrics** in the right panel
4. View **mathematical formulas** showing the computations

### Analysis
- **Loss Curve**: Track how error decreases over time
- **Accuracy Curve**: Monitor prediction accuracy
- **Training Log**: View epoch-by-epoch statistics
- **Export Model**: Download your trained model as JSON

## 🎨 Customization

### Themes
Toggle between dark and light mode using the sun/moon icon in the header.

### Visualization
- **Orbit Controls**: Click and drag to rotate, scroll to zoom
- **Formula Overlay**: Toggle mathematical equations with the activity icon
- **Node Inspection**: Hover over nodes to see activation values

## 📁 Project Structure

```
synapticflow/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   │   ├── NetworkScene.tsx      # 3D visualization
│   │   │   ├── ControlPanel.tsx      # Architecture controls
│   │   │   ├── MetricsPanel.tsx      # Training metrics
│   │   │   ├── FormulaOverlay.tsx    # Math formulas
│   │   │   └── LayerEditor.tsx       # Layer properties
│   │   ├── hooks/
│   │   │   ├── useNetworkStore.ts    # Network state
│   │   │   └── useThemeStore.ts      # Theme state
│   │   ├── utils/
│   │   │   └── data.ts               # Data generation
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── public/
│   └── package.json
├── server/                 # Node.js backend
│   ├── server.js
│   └── package.json
└── README.md
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [TensorFlow.js](https://www.tensorflow.org/js) for machine learning capabilities
- [Three.js](https://threejs.org/) and [React Three Fiber](https://docs.pmnd.rs/react-three-fiber) for 3D visualization
- [Framer Motion](https://www.framer.com/motion/) for smooth animations
- [Tailwind CSS](https://tailwindcss.com/) for styling

## 📧 Contact

Your Name - [@yourtwitter](https://twitter.com/yourtwitter) - email@example.com

Project Link: [https://github.com/yourusername/synapticflow](https://github.com/yourusername/synapticflow)

---

Made with ❤️ and ☕ by [Your Name]
