import { useEffect, useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts'
import { 
  TrendingUp, 
  Target, 
  Clock, 
  Activity,
  Cpu,
  Zap
} from 'lucide-react'
import { useNetworkStore } from '../hooks/useNetworkStore'

interface MetricCardProps {
  label: string
  value: string | number
  icon: React.ReactNode
  color: string
  trend?: number
}

function MetricCard({ label, value, icon, color, trend }: MetricCardProps) {
  return (
    <motion.div 
      className="glass-panel p-3"
      whileHover={{ scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 400 }}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-white/50">{label}</span>
        <div style={{ color }}>{icon}</div>
      </div>
      <div className="flex items-end justify-between">
        <span className="text-xl font-bold font-mono">{value}</span>
        {trend !== undefined && (
          <span className={`text-xs ${trend >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {trend > 0 ? '+' : ''}{trend.toFixed(1)}%
          </span>
        )}
      </div>
    </motion.div>
  )
}

export function MetricsPanel() {
  const { metrics, isTraining, currentEpoch, trainingHistory } = useNetworkStore()
  const [chartData, setChartData] = useState<any[]>([])
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (trainingHistory.length > 0) {
      const data = trainingHistory.map((h, idx) => ({
        epoch: idx + 1,
        loss: h.loss,
        accuracy: h.accuracy * 100,
        valLoss: h.valLoss,
        valAccuracy: h.valAccuracy * 100,
      }))
      setChartData(data)

      // Auto-scroll to bottom
      if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight
      }
    }
  }, [trainingHistory])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="space-y-4">
      {/* Real-time Metrics */}
      <div className="grid grid-cols-2 gap-2">
        <MetricCard
          label="Loss"
          value={metrics.loss.toFixed(4)}
          icon={<TrendingUp className="w-4 h-4" />}
          color="#EC4899"
          trend={trainingHistory.length > 1 
            ? ((metrics.loss - trainingHistory[trainingHistory.length - 2]?.loss) / trainingHistory[trainingHistory.length - 2]?.loss) * 100 
            : undefined}
        />
        <MetricCard
          label="Accuracy"
          value={`${(metrics.accuracy * 100).toFixed(1)}%`}
          icon={<Target className="w-4 h-4" />}
          color="#10B981"
          trend={trainingHistory.length > 1 
            ? ((metrics.accuracy - trainingHistory[trainingHistory.length - 2]?.accuracy) / trainingHistory[trainingHistory.length - 2]?.accuracy) * 100 
            : undefined}
        />
        <MetricCard
          label="Epoch"
          value={`${currentEpoch}/${useNetworkStore.getState().trainingParams.epochs}`}
          icon={<Clock className="w-4 h-4" />}
          color="#F59E0B"
        />
        <MetricCard
          label="Time"
          value={formatTime(metrics.trainingTime)}
          icon={<Activity className="w-4 h-4" />}
          color="#00F0FF"
        />
      </div>

      {/* Training Charts */}
      {chartData.length > 0 && (
        <>
          <div className="glass-panel p-3">
            <h4 className="text-xs font-semibold mb-2 flex items-center gap-2">
              <TrendingUp className="w-3 h-3 text-neural-pink" />
              Loss Curve
            </h4>
            <div className="h-32">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="lossGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#EC4899" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#EC4899" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="epoch" stroke="rgba(255,255,255,0.3)" fontSize={10} />
                  <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px'
                    }}
                    labelStyle={{ color: '#fff' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="loss" 
                    stroke="#EC4899" 
                    fillOpacity={1} 
                    fill="url(#lossGradient)" 
                    strokeWidth={2}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="valLoss" 
                    stroke="#8B5CF6" 
                    fill="none" 
                    strokeWidth={2}
                    strokeDasharray="5 5"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-panel p-3">
            <h4 className="text-xs font-semibold mb-2 flex items-center gap-2">
              <Target className="w-3 h-3 text-neural-emerald" />
              Accuracy Curve
            </h4>
            <div className="h-32">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="epoch" stroke="rgba(255,255,255,0.3)" fontSize={10} />
                  <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} domain={[0, 100]} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px'
                    }}
                    formatter={(value: number) => [`${value.toFixed(1)}%`, 'Accuracy']}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="accuracy" 
                    stroke="#10B981" 
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="valAccuracy" 
                    stroke="#00F0FF" 
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}

      {/* System Status */}
      <div className="glass-panel p-3">
        <h4 className="text-xs font-semibold mb-2 flex items-center gap-2">
          <Cpu className="w-3 h-3 text-neural-cyan" />
          System Status
        </h4>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-white/50">Backend</span>
            <span className="text-green-400 flex items-center gap-1">
              <Zap className="w-3 h-3" />
              TensorFlow.js
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-white/50">WebGL</span>
            <span className="text-green-400">Accelerated</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-white/50">Memory</span>
            <span className="font-mono">{(metrics.memoryUsage / 1024 / 1024).toFixed(1)} MB</span>
          </div>
        </div>
      </div>

      {/* Training Log */}
      {trainingHistory.length > 0 && (
        <div className="glass-panel p-3">
          <h4 className="text-xs font-semibold mb-2">Training Log</h4>
          <div 
            ref={scrollRef}
            className="max-h-32 overflow-y-auto scrollbar-hide space-y-1 text-xs font-mono"
          >
            {trainingHistory.slice(-10).map((entry, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center justify-between py-1 border-b border-white/5 last:border-0"
              >
                <span className="text-white/50">Epoch {entry.epoch}</span>
                <div className="flex gap-3">
                  <span className="text-neural-pink">L:{entry.loss.toFixed(4)}</span>
                  <span className="text-neural-emerald">A:{(entry.accuracy * 100).toFixed(1)}%</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
