import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Plus, 
  Trash2, 
  ChevronDown, 
  ChevronUp,
  Settings,
  Database,
  Layers
} from 'lucide-react'
import { useNetworkStore, LayerType, ActivationType } from '../hooks/useNetworkStore'

const layerTypes: { type: LayerType; label: string; icon: string }[] = [
  { type: 'dense', label: 'Dense', icon: '⊞' },
  { type: 'dropout', label: 'Dropout', icon: '◫' },
  { type: 'batchnorm', label: 'Batch Norm', icon: '∿' },
  { type: 'conv2d', label: 'Conv2D', icon: '▦' },
  { type: 'flatten', label: 'Flatten', icon: '▭' },
]

const activations: ActivationType[] = ['relu', 'sigmoid', 'tanh', 'softmax', 'linear', 'leakyrelu', 'elu']

export function ControlPanel() {
  const { layers, addLayer, removeLayer, updateLayer, dataset, setDataset, trainingParams, updateTrainingParams } = useNetworkStore()
  const [expandedLayer, setExpandedLayer] = useState<number | null>(null)
  const [showAddMenu, setShowAddMenu] = useState(false)

  return (
    <div className="space-y-4">
      {/* Dataset Selection */}
      <div className="glass-card p-4">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Database className="w-4 h-4 text-neural-cyan" />
          Dataset
        </h3>
        <select 
          value={dataset}
          onChange={(e) => setDataset(e.target.value as any)}
          className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-neural-cyan"
        >
          <option value="mnist">MNIST (Digits)</option>
          <option value="fashion">Fashion MNIST</option>
          <option value="iris">Iris (Classification)</option>
          <option value="xor">XOR (Logic)</option>
          <option value="spiral">Spiral (Non-linear)</option>
        </select>
      </div>

      {/* Architecture Builder */}
      <div className="glass-card p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold flex items-center gap-2">
            <Layers className="w-4 h-4 text-neural-violet" />
            Architecture
          </h3>
          <span className="text-xs text-white/50">{layers.length} layers</span>
        </div>

        <div className="space-y-2 max-h-64 overflow-y-auto scrollbar-hide">
          <AnimatePresence>
            {layers.map((layer, index) => (
              <motion.div
                key={layer.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="glass-panel p-3 cursor-pointer hover:bg-white/10 transition-colors"
                onClick={() => setExpandedLayer(expandedLayer === index ? null : index)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-neural-cyan font-mono text-xs">{index + 1}</span>
                    <span className="text-sm font-medium capitalize">{layer.type}</span>
                    {layer.type === 'dense' && (
                      <span className="text-xs text-white/50 font-mono">{layer.units}u</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {expandedLayer === index ? (
                      <ChevronUp className="w-4 h-4 text-white/50" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-white/50" />
                    )}
                    <motion.button
                      onClick={(e) => {
                        e.stopPropagation()
                        removeLayer(index)
                      }}
                      className="p-1 hover:bg-red-500/20 rounded text-red-400"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <Trash2 className="w-3 h-3" />
                    </motion.button>
                  </div>
                </div>

                <AnimatePresence>
                  {expandedLayer === index && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="mt-3 pt-3 border-t border-white/10 space-y-3"
                    >
                      {layer.type === 'dense' && (
                        <>
                          <div>
                            <label className="text-xs text-white/50 block mb-1">Units</label>
                            <input
                              type="number"
                              value={layer.units}
                              onChange={(e) => updateLayer(index, { units: parseInt(e.target.value) || 1 })}
                              className="w-full bg-white/5 border border-white/20 rounded px-2 py-1 text-sm"
                              min="1"
                              max="512"
                            />
                          </div>
                          <div>
                            <label className="text-xs text-white/50 block mb-1">Activation</label>
                            <select
                              value={layer.activation}
                              onChange={(e) => updateLayer(index, { activation: e.target.value as ActivationType })}
                              className="w-full bg-white/5 border border-white/20 rounded px-2 py-1 text-sm"
                            >
                              {activations.map(act => (
                                <option key={act} value={act}>{act}</option>
                              ))}
                            </select>
                          </div>
                        </>
                      )}
                      {layer.type === 'dropout' && (
                        <div>
                          <label className="text-xs text-white/50 block mb-1">Rate: {(layer.rate || 0.5).toFixed(2)}</label>
                          <input
                            type="range"
                            min="0"
                            max="0.9"
                            step="0.1"
                            value={layer.rate || 0.5}
                            onChange={(e) => updateLayer(index, { rate: parseFloat(e.target.value) })}
                            className="w-full"
                          />
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Add Layer Button */}
        <div className="relative mt-3">
          <motion.button
            onClick={() => setShowAddMenu(!showAddMenu)}
            className="w-full glass-button-primary py-2 flex items-center justify-center gap-2"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Plus className="w-4 h-4" />
            Add Layer
          </motion.button>

          <AnimatePresence>
            {showAddMenu && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute top-full left-0 right-0 mt-2 glass-panel p-2 z-50"
              >
                {layerTypes.map(({ type, label, icon }) => (
                  <motion.button
                    key={type}
                    onClick={() => {
                      addLayer(type)
                      setShowAddMenu(false)
                    }}
                    className="w-full text-left px-3 py-2 rounded hover:bg-white/10 flex items-center gap-3 text-sm"
                    whileHover={{ x: 5 }}
                  >
                    <span className="text-neural-cyan font-mono">{icon}</span>
                    {label}
                  </motion.button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Training Parameters */}
      <div className="glass-card p-4">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Settings className="w-4 h-4 text-neural-pink" />
          Training
        </h3>
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-white/50">Learning Rate</span>
              <span className="font-mono">{trainingParams.learningRate}</span>
            </div>
            <input
              type="range"
              min="0.0001"
              max="0.1"
              step="0.0001"
              value={trainingParams.learningRate}
              onChange={(e) => updateTrainingParams({ learningRate: parseFloat(e.target.value) })}
              className="w-full"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-white/50">Batch Size</span>
              <span className="font-mono">{trainingParams.batchSize}</span>
            </div>
            <input
              type="range"
              min="1"
              max="128"
              step="1"
              value={trainingParams.batchSize}
              onChange={(e) => updateTrainingParams({ batchSize: parseInt(e.target.value) })}
              className="w-full"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-white/50">Epochs</span>
              <span className="font-mono">{trainingParams.epochs}</span>
            </div>
            <input
              type="range"
              min="1"
              max="100"
              step="1"
              value={trainingParams.epochs}
              onChange={(e) => updateTrainingParams({ epochs: parseInt(e.target.value) })}
              className="w-full"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
