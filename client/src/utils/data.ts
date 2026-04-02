import * as tf from '@tensorflow/tfjs'

export function generateXORData() {
  const xs = tf.tensor2d([[0, 0], [0, 1], [1, 0], [1, 1]])
  const ys = tf.tensor2d([[0], [1], [1], [0]])
  return { xs, ys }
}

export function generateSpiralData(numPoints: number = 100, noise: number = 0.1) {
  const xs: number[][] = []
  const ys: number[][] = []

  for (let i = 0; i < numPoints; i++) {
    const r = i / numPoints * 5
    const t = 1.75 * i / numPoints * 2 * Math.PI
    const x = r * Math.sin(t) + (Math.random() - 0.5) * noise
    const y = r * Math.cos(t) + (Math.random() - 0.5) * noise
    xs.push([x, y])
    ys.push([1, 0])
  }

  for (let i = 0; i < numPoints; i++) {
    const r = i / numPoints * 5
    const t = 1.75 * i / numPoints * 2 * Math.PI + Math.PI
    const x = r * Math.sin(t) + (Math.random() - 0.5) * noise
    const y = r * Math.cos(t) + (Math.random() - 0.5) * noise
    xs.push([x, y])
    ys.push([0, 1])
  }

  return {
    xs: tf.tensor2d(xs),
    ys: tf.tensor2d(ys),
  }
}

export async function loadMNIST() {
  // In a real app, this would load actual MNIST data
  // For demo purposes, we'll generate random data
  const numSamples = 1000
  const xs = tf.randomNormal([numSamples, 784])
  const ys = tf.oneHot(tf.randomUniform([numSamples], 0, 10, 'int32'), 10)
  return { xs, ys }
}

export function createModel(layers: any[]) {
  const model = tf.sequential()

  layers.forEach((layer, index) => {
    const config: any = {
      units: layer.units,
      activation: layer.activation,
    }

    if (index === 0) {
      config.inputShape = [layer.units]
    }

    switch (layer.type) {
      case 'dense':
        model.add(tf.layers.dense(config))
        break
      case 'dropout':
        model.add(tf.layers.dropout({ rate: layer.rate || 0.5 }))
        break
      case 'batchnorm':
        model.add(tf.layers.batchNormalization())
        break
    }
  })

  return model
}
