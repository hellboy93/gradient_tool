"use client"

import { Suspense, useRef } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { OrbitControls, useGLTF, PerspectiveCamera } from "@react-three/drei"
import type * as THREE from "three"

interface ModelProps {
  url: string
  scale: number
  rotationSpeed: number
}

function Model({ url, scale, rotationSpeed }: ModelProps) {
  const meshRef = useRef<THREE.Group>(null)
  const { scene } = useGLTF(url)

  // Clone the scene to avoid issues with multiple instances
  const clonedScene = scene.clone()

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * rotationSpeed
    }
  })

  return <primitive ref={meshRef} object={clonedScene} scale={scale} />
}

interface ThreeDObjectProps {
  url: string
  scale: number
  rotationSpeed: number
}

export function ThreeDObject({ url, scale, rotationSpeed }: ThreeDObjectProps) {
  return (
    <Canvas className="w-full h-full">
      <PerspectiveCamera makeDefault position={[0, 0, 5]} />
      <ambientLight intensity={0.8} />
      <directionalLight position={[10, 10, 5]} intensity={1.5} />
      <directionalLight position={[-10, -10, -5]} intensity={0.5} />
      <Suspense fallback={null}>
        <Model url={url} scale={scale} rotationSpeed={rotationSpeed} />
      </Suspense>
      <OrbitControls enableZoom={false} enablePan={false} />
    </Canvas>
  )
}
