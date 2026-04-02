import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Brain, 
  Play, 
  Pause, 
  RotateCcw, 
  Download, 
  Upload,
  Settings,
  Moon,
  Sun,
  Activity,
  Layers,
  Zap,
  GitBranch,
  BarChart3
} from 'lucide-react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Stars, Float } from '@react-three/drei'
import toast from 'react-hot-toast'

import { NetworkScene } from './components/NetworkScene'
import { ControlPanel } from './components/ControlPanel'
import { MetricsPanel } from './components/MetricsPanel'
import { FormulaOverlay } from './components/FormulaOverlay'
import { LayerEditor } from './components/LayerEditor'
import { useNetworkStore } from './hooks/useNetworkStore'
import { useThemeStore } from './hooks/useThemeStore'

function App() {
  const [activeTab, setActiveTab] = useState<'build' | 'train' | 'analyze'>('build')
  const [showFormula, setShowFormula] = useState(true)
  const { isTraining, toggleTraining, resetNetwork, exportModel, importModel } = useNetworkStore()
  const { isDark, toggleTheme } = useThemeStore()

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [isDark])

  const handleExport = () => {
    const model = exportModel()
    const blob = new Blob([JSON.stringify(model, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `synapticflow-model-${Date.now()}.json`
    a.click()
    toast.success('Model exported successfully!')
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const model = JSON.parse(e.target?.result as string)
          importModel(model)
          toast.success('Model imported successfully!')
        } catch {
          toast.error('Invalid model file')
        }
      }
      reader.readAsText(file)
    }
  }

  return (
    <div className={`min-h-screen transition-colors duration-500 ${isDark ? 'dark' : ''}`}>
      <div className="relative min-h-screen bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        {/* Animated Background */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%2300F0FF\' fill-opacity=\'0.03\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-20" />
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-neural-cyan/20 rounded-full blur-3xl animate-pulse-slow" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-neural-violet/20 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }} />
        </div>

        {/* Header */}
        <header className="relative z-10 glass-panel border-b border-white/10 px-6 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <motion.div 
                className="relative"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-neural-cyan to-neural-violet flex items-center justify-center neural-glow">
                  <Brain className="w-6 h-6 text-white" />
                </div>
                <motion.div 
                  className="absolute inset-0 rounded-xl bg-neural-cyan/30"
                  animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              </motion.div>
              <div>
                <h1 className="text-2xl font-bold gradient-text">SynapticFlow</h1>
                <p className="text-xs text-white/50 font-mono">Neural Network Architect</p>
              </div>
            </div>

            <nav className="flex items-center gap-2">
              {(['build', 'train', 'analyze'] as const).map((tab) => (
                <motion.button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-lg font-medium text-sm capitalize transition-all ${
                    activeTab === tab 
                      ? 'bg-white/10 text-neural-cyan border border-neural-cyan/30' 
                      : 'text-white/60 hover:text-white hover:bg-white/5'
                  }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {tab}
                </motion.button>
              ))}
            </nav>

            <div className="flex items-center gap-2">
              <motion.button
                onClick={toggleTheme}
                className="p-2 rounded-lg glass-button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </motion.button>
              <motion.button
                onClick={() => setShowFormula(!showFormula)}
                className={`p-2 rounded-lg glass-button ${showFormula ? 'text-neural-cyan' : ''}`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Activity className="w-5 h-5" />
              </motion.button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="relative z-10 max-w-7xl mx-auto p-6">
          <div className="grid grid-cols-12 gap-6 h-[calc(100vh-140px)]">
            {/* Left Sidebar - Controls */}
            <motion.div 
              className="col-span-3 glass-panel overflow-hidden flex flex-col"
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              <div className="p-4 border-b border-white/10">
                <h2 className="font-semibold flex items-center gap-2">
                  <Settings className="w-4 h-4 text-neural-cyan" />
                  Architecture
                </h2>
              </div>
              <div className="flex-1 overflow-y-auto p-4 scrollbar-hide">
                <ControlPanel />
              </div>
            </motion.div>

            {/* Center - 3D Visualization */}
            <motion.div 
              className="col-span-6 glass-panel overflow-hidden relative"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <div className="absolute inset-0">
                <Canvas camera={{ position: [0, 0, 15], fov: 50 }}>
                  <color attach="background" args={['transparent']} />
                  <fog attach="fog" args={['#0f172a', 10, 50]} />
                  <ambientLight intensity={0.5} />
                  <pointLight position={[10, 10, 10]} intensity={1} color="#00F0FF" />
                  <pointLight position={[-10, -10, -10]} intensity={0.5} color="#8B5CF6" />
                  <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
                  <NetworkScene />
                  <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} />
                </Canvas>
              </div>

              {/* Overlay Controls */}
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex items-center gap-2">
                <motion.button
                  onClick={toggleTraining}
                  className={`glass-button-primary flex items-center gap-2 px-6 py-3 font-semibold ${
                    isTraining ? 'animate-pulse' : ''
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {isTraining ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                  {isTraining ? 'Pause Training' : 'Start Training'}
                </motion.button>
                <motion.button
                  onClick={resetNetwork}
                  className="glass-button p-3"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <RotateCcw className="w-5 h-5" />
                </motion.button>
              </div>

              {/* Formula Overlay */}
              <AnimatePresence>
                {showFormula && (
                  <FormulaOverlay />
                )}
              </AnimatePresence>
            </motion.div>

            {/* Right Sidebar - Metrics */}
            <motion.div 
              className="col-span-3 glass-panel overflow-hidden flex flex-col"
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <div className="p-4 border-b border-white/10 flex items-center justify-between">
                <h2 className="font-semibold flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-neural-pink" />
                  Metrics
                </h2>
                <div className="flex gap-2">
                  <motion.button
                    onClick={handleExport}
                    className="p-2 rounded-lg hover:bg-white/10"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    title="Export Model"
                  >
                    <Download className="w-4 h-4" />
                  </motion.button>
                  <label className="p-2 rounded-lg hover:bg-white/10 cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <input 
                      type="file" 
                      accept=".json" 
                      onChange={handleImport}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-4 scrollbar-hide">
                <MetricsPanel />
              </div>
            </motion.div>
          </div>
        </main>

        {/* Status Bar */}
        <footer className="fixed bottom-0 left-0 right-0 glass-panel border-t border-white/10 px-6 py-2 z-20">
          <div className="max-w-7xl mx-auto flex items-center justify-between text-xs text-white/50">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <Zap className="w-3 h-3 text-neural-cyan" />
                TensorFlow.js Ready
              </span>
              <span className="flex items-center gap-1">
                <Layers className="w-3 h-3 text-neural-violet" />
                WebGL Accelerated
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span>v1.0.0</span>
              <a 
                href="https://github.com/yourusername/synapticflow" 
                target="_blank" 
                rel="noopener noreferrer"
                className="hover:text-white transition-colors flex items-center gap-1"
              >
                <GitBranch className="w-3 h-3" />
                GitHub
              </a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}

export default App
