import express from 'express'
import cors from 'cors'
import { createServer } from 'http'
import { Server } from 'socket.io'
import * as tf from '@tensorflow/tfjs-node'

const app = express()
const httpServer = createServer(app)
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
})

app.use(cors())
app.use(express.json())

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', tensorflow: tf.version.tfjs })
})

// Socket.io for real-time training updates
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id)

  socket.on('start-training', async (config) => {
    console.log('Starting training with config:', config)

    // Simulate training progress
    for (let epoch = 1; epoch <= config.epochs; epoch++) {
      await new Promise(resolve => setTimeout(resolve, 1000))

      const loss = Math.max(0.1, 2 / Math.sqrt(epoch))
      const accuracy = Math.min(0.99, 1 - 1 / Math.sqrt(epoch + 1))

      socket.emit('training-update', {
        epoch,
        loss,
        accuracy,
        valLoss: loss * 1.1,
        valAccuracy: accuracy * 0.95,
        progress: (epoch / config.epochs) * 100
      })
    }

    socket.emit('training-complete')
  })

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id)
  })
})

const PORT = process.env.PORT || 5000
httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
