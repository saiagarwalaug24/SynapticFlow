import { motion } from 'framer-motion'
import { useNetworkStore } from '../hooks/useNetworkStore'

export function LayerEditor() {
  const { layers, selectedLayer, updateLayer } = useNetworkStore()

  if (selectedLayer === null) return null

  const layer = layers[selectedLayer]
  if (!layer) return null

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass-panel p-4 absolute top-20 right-4 w-64"
    >
      <h3 className="font-semibold mb-3">Layer {selectedLayer + 1} Properties</h3>

      <div className="space-y-3">
        <div>
          <label className="text-xs text-white/50 block mb-1">Type</label>
          <select 
            className="w-full bg-white/5 border border-white/20 rounded px-2 py-1 text-sm"
            value={layer.type}
            disabled
          >
            <option value={layer.type}>{layer.type}</option>
          </select>
        </div>

        {layer.type === 'dense' && (
          <>
            <div>
              <label className="text-xs text-white/50 block mb-1">Units</label>
              <input
                type="number"
                value={layer.units}
                onChange={(e) => updateLayer(selectedLayer, { units: parseInt(e.target.value) })}
                className="w-full bg-white/5 border border-white/20 rounded px-2 py-1 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-white/50 block mb-1">Activation</label>
              <select
                value={layer.activation}
                onChange={(e) => updateLayer(selectedLayer, { activation: e.target.value as any })}
                className="w-full bg-white/5 border border-white/20 rounded px-2 py-1 text-sm"
              >
                <option value="relu">ReLU</option>
                <option value="sigmoid">Sigmoid</option>
                <option value="tanh">Tanh</option>
                <option value="softmax">Softmax</option>
                <option value="linear">Linear</option>
              </select>
            </div>
          </>
        )}
      </div>
    </motion.div>
  )
}
