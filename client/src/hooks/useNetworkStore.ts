import { create } from 'zustand'
import * as tf from '@tensorflow/tfjs'
import { v4 as uuidv4 } from 'uuid'

export type LayerType = 'dense' | 'dropout' | 'batchnorm' | 'conv2d' | 'flatten' | 'input'
export type ActivationType = 'relu' | 'sigmoid' | 'tanh' | 'softmax' | 'linear' | 'leakyrelu' | 'elu'
export type DatasetType = 'mnist' | 'fashion' | 'iris' | 'xor' | 'spiral'

export interface Layer {
  id: string
  type: LayerType
  units?: number
  activation?: ActivationType
  rate?: number
  inputShape?: number[]
}

export interface Connection {
  fromLayer: number
  fromNode: number
  toLayer: number
  toNode: number
}

export interface DataFlow {
  fromLayer: number
  fromNode: number
  toLayer: number
  toNode: number
  progress: number
}

export interface TrainingMetrics {
  loss: number
  accuracy: number
  valLoss: number
  valAccuracy: number
  epoch: number
}

export interface Metrics {
  loss: number
  accuracy: number
  trainingTime: number
  memoryUsage: number
}

interface NetworkState {
  layers: Layer[]
  connections: Connection[]
  isTraining: boolean
  currentEpoch: number
  dataset: DatasetType
  trainingParams: {
    learningRate: number
    batchSize: number
    epochs: number
    optimizer: 'adam' | 'sgd' | 'rmsprop'
  }
  metrics: Metrics
  trainingHistory: TrainingMetrics[]
  activations: number[][]
  weights: number[][][]
  dataFlow: DataFlow[]
  selectedLayer: number | null
  model: tf.LayersModel | null

  // Actions
  addLayer: (type: LayerType) => void
  removeLayer: (index: number) => void
  updateLayer: (index: number, updates: Partial<Layer>) => void
  setDataset: (dataset: DatasetType) => void
  updateTrainingParams: (params: Partial<NetworkState['trainingParams']>) => void
  toggleTraining: () => void
  resetNetwork: () => void
  exportModel: () => object
  importModel: (model: object) => void
  setSelectedLayer: (index: number | null) => void
}

const defaultLayers: Layer[] = [
  { id: uuidv4(), type: 'dense', units: 784, activation: 'relu' },
  { id: uuidv4(), type: 'dense', units: 128, activation: 'relu' },
  { id: uuidv4(), type: 'dense', units: 10, activation: 'softmax' },
]

export const useNetworkStore = create<NetworkState>((set, get) => ({
  layers: defaultLayers,
  connections: [],
  isTraining: false,
  currentEpoch: 0,
  dataset: 'mnist',
  trainingParams: {
    learningRate: 0.001,
    batchSize: 32,
    epochs: 10,
    optimizer: 'adam',
  },
  metrics: {
    loss: 0,
    accuracy: 0,
    trainingTime: 0,
    memoryUsage: 0,
  },
  trainingHistory: [],
  activations: [],
  weights: [],
  dataFlow: [],
  selectedLayer: null,
  model: null,

  addLayer: (type) => {
    const newLayer: Layer = {
      id: uuidv4(),
      type,
      units: type === 'dense' ? 64 : undefined,
      activation: type === 'dense' ? 'relu' : undefined,
      rate: type === 'dropout' ? 0.5 : undefined,
    }
    set((state) => ({ layers: [...state.layers, newLayer] }))
  },

  removeLayer: (index) => {
    set((state) => ({
      layers: state.layers.filter((_, i) => i !== index),
    }))
  },

  updateLayer: (index, updates) => {
    set((state) => ({
      layers: state.layers.map((layer, i) =>
        i === index ? { ...layer, ...updates } : layer
      ),
    }))
  },

  setDataset: (dataset) => set({ dataset }),

  updateTrainingParams: (params) => {
    set((state) => ({
      trainingParams: { ...state.trainingParams, ...params },
    }))
  },

  toggleTraining: () => {
    const { isTraining } = get()
    if (!isTraining) {
      startTraining()
    } else {
      stopTraining()
    }
    set({ isTraining: !isTraining })
  },

  resetNetwork: () => {
    set({
      layers: defaultLayers,
      isTraining: false,
      currentEpoch: 0,
      trainingHistory: [],
      metrics: { loss: 0, accuracy: 0, trainingTime: 0, memoryUsage: 0 },
      model: null,
    })
  },

  exportModel: () => {
    const { layers, trainingParams } = get()
    return { layers, trainingParams, version: '1.0.0' }
  },

  importModel: (model: any) => {
    if (model.layers && model.trainingParams) {
      set({
        layers: model.layers,
        trainingParams: model.trainingParams,
      })
    }
  },

  setSelectedLayer: (index) => set({ selectedLayer: index }),
}))

// Training simulation
let trainingInterval: NodeJS.Timeout | null = null

function startTraining() {
  const store = useNetworkStore.getState()
  let epoch = 0
  const startTime = Date.now()

  trainingInterval = setInterval(() => {
    epoch++
    const loss = Math.max(0.1, 2 / Math.sqrt(epoch))
    const accuracy = Math.min(0.99, 1 - 1 / Math.sqrt(epoch + 1))

    // Generate random activations for visualization
    const activations = store.layers.map(layer => 
      Array.from({ length: layer.units || 1 }, () => Math.random())
    )

    // Generate data flow
    const dataFlow: DataFlow[] = []
    for (let i = 0; i < store.layers.length - 1; i++) {
      for (let j = 0; j < 3; j++) {
        dataFlow.push({
          fromLayer: i,
          fromNode: Math.floor(Math.random() * (store.layers[i].units || 1)),
          toLayer: i + 1,
          toNode: Math.floor(Math.random() * (store.layers[i + 1].units || 1)),
          progress: Math.random(),
        })
      }
    }

    useNetworkStore.setState({
      currentEpoch: epoch,
      metrics: {
        loss,
        accuracy,
        trainingTime: Math.floor((Date.now() - startTime) / 1000),
        memoryUsage: performance.memory?.usedJSHeapSize || 0,
      },
      trainingHistory: [
        ...useNetworkStore.getState().trainingHistory,
        { loss, accuracy, valLoss: loss * 1.1, valAccuracy: accuracy * 0.95, epoch },
      ],
      activations,
      dataFlow,
    })

    if (epoch >= store.trainingParams.epochs) {
      stopTraining()
      useNetworkStore.setState({ isTraining: false })
    }
  }, 1000)
}

function stopTraining() {
  if (trainingInterval) {
    clearInterval(trainingInterval)
    trainingInterval = null
  }
}
