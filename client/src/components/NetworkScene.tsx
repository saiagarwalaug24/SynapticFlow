import { Float } from "@react-three/drei";
import { useRef, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { Line, Sphere, Html } from '@react-three/drei'
import * as THREE from 'three'
import { useNetworkStore } from '../hooks/useNetworkStore'

interface NodeProps {
  position: [number, number, number]
  layerIndex: number
  nodeIndex: number
  isActive: boolean
  activation: number
}

function NeuralNode({ position, layerIndex, nodeIndex, isActive, activation }: NodeProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const glowRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    if (meshRef.current && glowRef.current) {
      const scale = 1 + activation * 0.3 + Math.sin(state.clock.elapsedTime * 2 + layerIndex) * 0.05
      meshRef.current.scale.setScalar(scale)

      const glowScale = 1.5 + activation * 0.5
      glowRef.current.scale.setScalar(glowScale)

      // Update material opacity based on activation
      const material = glowRef.current.material as THREE.MeshBasicMaterial
      material.opacity = 0.3 + activation * 0.4
    }
  })

  const color = useMemo(() => {
    const colors = ['#00F0FF', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981']
    return colors[layerIndex % colors.length]
  }, [layerIndex])

  return (
    <group position={position}>
      {/* Glow effect */}
      <mesh ref={glowRef}>
        <sphereGeometry args={[0.4, 16, 16]} />
        <meshBasicMaterial 
          color={color} 
          transparent 
          opacity={0.3} 
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Main node */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[0.25, 32, 32]} />
        <meshStandardMaterial 
          color={color}
          emissive={color}
          emissiveIntensity={0.5 + activation * 0.5}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>

      {/* Activation value label */}
      {isActive && (
        <Html distanceFactor={10}>
          <div className="bg-black/80 text-white text-xs px-2 py-1 rounded font-mono whitespace-nowrap">
            {activation.toFixed(3)}
          </div>
        </Html>
      )}
    </group>
  )
}

interface ConnectionProps {
  start: [number, number, number]
  end: [number, number, number]
  isActive: boolean
  weight: number
}

function Connection({ start, end, isActive, weight }: ConnectionProps) {
  const lineRef = useRef<THREE.Line>(null)
  const points = useMemo(() => [new THREE.Vector3(...start), new THREE.Vector3(...end)], [start, end])

  useFrame((state) => {
    if (lineRef.current && isActive) {
      const material = lineRef.current.material as THREE.LineBasicMaterial
      material.opacity = 0.2 + Math.abs(weight) * 0.5 + Math.sin(state.clock.elapsedTime * 3) * 0.1
    }
  })

  const color = weight > 0 ? '#00F0FF' : '#EC4899'
  const opacity = Math.min(Math.abs(weight) * 0.5 + 0.1, 0.6)

  return (
    <Line
      ref={lineRef}
      points={points}
      color={color}
      lineWidth={Math.abs(weight) * 2 + 0.5}
      transparent
      opacity={opacity}
    />
  )
}

interface DataParticleProps {
  start: [number, number, number]
  end: [number, number, number]
  progress: number
}

function DataParticle({ start, end, progress }: DataParticleProps) {
  const meshRef = useRef<THREE.Mesh>(null)

  const position = useMemo(() => {
    const startVec = new THREE.Vector3(...start)
    const endVec = new THREE.Vector3(...end)
    return startVec.clone().lerp(endVec, progress)
  }, [start, end, progress])

  return (
    <mesh ref={meshRef} position={position}>
      <sphereGeometry args={[0.08, 16, 16]} />
      <meshBasicMaterial 
        color="#F59E0B" 
        emissive="#F59E0B"
        emissiveIntensity={2}
      />
      <pointLight distance={2} intensity={1} color="#F59E0B" />
    </mesh>
  )
}

export function NetworkScene() {
  const { layers, connections, isTraining, activations, weights, dataFlow } = useNetworkStore()
  const groupRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (groupRef.current && !isTraining) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.1) * 0.1
    }
  })

  // Calculate node positions
  const nodePositions = useMemo(() => {
    const positions: { [key: string]: [number, number, number] } = {}
    const layerSpacing = 4
    const nodeSpacing = 1.5

    layers.forEach((layer, layerIndex) => {
      const x = (layerIndex - (layers.length - 1) / 2) * layerSpacing
      const layerSize = layer.units

      for (let i = 0; i < layerSize; i++) {
        const y = (i - (layerSize - 1) / 2) * nodeSpacing
        const key = `${layerIndex}-${i}`
        positions[key] = [x, y, 0]
      }
    })

    return positions
  }, [layers])

  return (
    <group ref={groupRef}>
      {/* Render connections first (behind nodes) */}
      {connections.map((conn, idx) => {
        const start = nodePositions[`${conn.fromLayer}-${conn.fromNode}`]
        const end = nodePositions[`${conn.toLayer}-${conn.toNode}`]
        if (!start || !end) return null

        return (
          <Connection
            key={`conn-${idx}`}
            start={start}
            end={end}
            isActive={isTraining}
            weight={weights[conn.fromLayer]?.[conn.fromNode]?.[conn.toNode] || 0}
          />
        )
      })}

      {/* Render nodes */}
      {layers.map((layer, layerIndex) => 
        Array.from({ length: layer.units }).map((_, nodeIndex) => {
          const key = `${layerIndex}-${nodeIndex}`
          const position = nodePositions[key]
          if (!position) return null

          const activation = activations[layerIndex]?.[nodeIndex] || 0

          return (
            <NeuralNode
              key={key}
              position={position}
              layerIndex={layerIndex}
              nodeIndex={nodeIndex}
              isActive={isTraining}
              activation={activation}
            />
          )
        })
      )}

      {/* Data flow particles */}
      {isTraining && dataFlow.map((flow, idx) => {
        const start = nodePositions[`${flow.fromLayer}-${flow.fromNode}`]
        const end = nodePositions[`${flow.toLayer}-${flow.toNode}`]
        if (!start || !end) return null

        return (
          <DataParticle
            key={`particle-${idx}`}
            start={start}
            end={end}
            progress={flow.progress}
          />
        )
      })}

      {/* Ambient particles */}
      {Array.from({ length: 20 }).map((_, i) => (
        <Float key={`float-${i}`} speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
          <mesh position={[
            (Math.random() - 0.5) * 20,
            (Math.random() - 0.5) * 20,
            (Math.random() - 0.5) * 10
          ]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshBasicMaterial color="#00F0FF" transparent opacity={0.3} />
          </mesh>
        </Float>
      ))}
    </group>
  )
}
