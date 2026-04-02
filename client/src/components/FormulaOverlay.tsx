import { motion } from 'framer-motion'
import 'katex/dist/katex.min.css'
import { InlineMath, BlockMath } from 'react-katex'
import { useNetworkStore } from '../hooks/useNetworkStore'

export function FormulaOverlay() {
  const { layers, isTraining, currentEpoch } = useNetworkStore()
  const activeLayer = layers[Math.floor(currentEpoch / 10) % layers.length] || layers[0]

  const formulas = {
    relu: '\\sigma(x) = \max(0, x)',
    sigmoid: '\\sigma(x) = \frac{1}{1 + e^{-x}}',
    tanh: '\\sigma(x) = \frac{e^x - e^{-x}}{e^x + e^{-x}}',
    softmax: '\\sigma(x_i) = \frac{e^{x_i}}{\sum_{j} e^{x_j}}',
    linear: '\\sigma(x) = x',
    leakyrelu: '\\sigma(x) = \max(\alpha x, x)',
    elu: '\\sigma(x) = \begin{cases} x & x > 0 \\ \alpha(e^x - 1) & x \leq 0 \end{cases}',
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="absolute bottom-20 left-4 right-4 glass-panel p-4 max-w-md"
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold gradient-text">Mathematical View</h3>
        {isTraining && (
          <motion.span 
            className="text-xs text-neural-cyan font-mono"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            ● Live Computation
          </motion.span>
        )}
      </div>

      <div className="space-y-3">
        {/* Forward Pass */}
        <div className="space-y-1">
          <span className="text-xs text-white/50">Forward Propagation</span>
          <div className="bg-black/30 rounded-lg p-2 overflow-x-auto">
            <BlockMath math="z^{[l]} = W^{[l]}a^{[l-1]} + b^{[l]}" />
            <BlockMath math={`a^{[l]} = ${formulas[activeLayer?.activation || 'relu']}`} />
          </div>
        </div>

        {/* Backward Pass */}
        {isTraining && (
          <motion.div 
            className="space-y-1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <span className="text-xs text-white/50">Backpropagation</span>
            <div className="bg-black/30 rounded-lg p-2 overflow-x-auto">
              <BlockMath math="\delta^{[l]} = (W^{[l+1]})^T \delta^{[l+1]} \odot \sigma'(z^{[l]})" />
              <BlockMath math="\frac{\partial L}{\partial W^{[l]}} = \delta^{[l]}(a^{[l-1]})^T" />
            </div>
          </motion.div>
        )}

        {/* Gradient Descent */}
        {isTraining && (
          <motion.div 
            className="space-y-1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <span className="text-xs text-white/50">Gradient Descent Update</span>
            <div className="bg-black/30 rounded-lg p-2 overflow-x-auto">
              <BlockMath math="W^{[l]} := W^{[l]} - \eta \frac{\partial L}{\partial W^{[l]}}" />
            </div>
          </motion.div>
        )}
      </div>

      {/* Layer Info */}
      <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-xs">
        <span className="text-white/50">Current Layer:</span>
        <span className="font-mono text-neural-cyan">
          {activeLayer?.type.toUpperCase()} ({activeLayer?.units} units)
        </span>
      </div>
    </motion.div>
  )
}
