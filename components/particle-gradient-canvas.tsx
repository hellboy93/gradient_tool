"use client"

import { useEffect, useRef } from "react"

interface ParticleGradientCanvasProps {
  colors: string[]
  particleSize: number
  mouseAmplitude: number
  waveSpeed: number
  particleCount: number
}

interface Particle {
  x: number
  y: number
  baseX: number
  baseY: number
  vx: number
  vy: number
  size: number
  colorIndex: number
}

export function ParticleGradientCanvas({
  colors,
  particleSize,
  mouseAmplitude,
  waveSpeed,
  particleCount,
}: ParticleGradientCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<Particle[]>([])
  const mouseRef = useRef({ x: 0, y: 0 })
  const animationRef = useRef<number>()

  // Convert hex color to RGB
  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
    return result
      ? {
          r: Number.parseInt(result[1], 16),
          g: Number.parseInt(result[2], 16),
          b: Number.parseInt(result[3], 16),
        }
      : { r: 0, g: 0, b: 0 }
  }

  // Initialize particles
  const initParticles = (width: number, height: number) => {
    const particles: Particle[] = []

    for (let i = 0; i < particleCount; i++) {
      const x = Math.random() * width
      const y = Math.random() * height

      // Assign color based on vertical position for gradient effect
      const colorIndex = Math.floor((y / height) * colors.length)

      particles.push({
        x,
        y,
        baseX: x,
        baseY: y,
        vx: 0,
        vy: 0,
        size: particleSize * (0.5 + Math.random() * 0.5),
        colorIndex: Math.min(colorIndex, colors.length - 1),
      })
    }

    return particles
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Set canvas size
    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      particlesRef.current = initParticles(canvas.width, canvas.height)
    }

    resizeCanvas()
    window.addEventListener("resize", resizeCanvas)

    // Mouse move handler
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = e.clientX
      mouseRef.current.y = e.clientY
    }

    window.addEventListener("mousemove", handleMouseMove)

    // Animation loop
    let time = 0
    const animate = () => {
      if (!ctx || !canvas) return

      time += waveSpeed * 0.01

      // Clear canvas with slight trail effect
      ctx.fillStyle = "rgba(255, 255, 255, 0.05)"
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      const particles = particlesRef.current

      particles.forEach((particle) => {
        // Wave motion
        const waveX = Math.sin(time + particle.baseY * 0.01) * 20
        const waveY = Math.cos(time + particle.baseX * 0.01) * 20

        // Mouse interaction
        const dx = mouseRef.current.x - particle.x
        const dy = mouseRef.current.y - particle.y
        const distance = Math.sqrt(dx * dx + dy * dy)
        const maxDistance = 200

        let mouseInfluenceX = 0
        let mouseInfluenceY = 0

        if (distance < maxDistance) {
          const force = (1 - distance / maxDistance) * mouseAmplitude
          mouseInfluenceX = (dx / distance) * force
          mouseInfluenceY = (dy / distance) * force
        }

        // Update position
        const targetX = particle.baseX + waveX + mouseInfluenceX
        const targetY = particle.baseY + waveY + mouseInfluenceY

        particle.vx += (targetX - particle.x) * 0.05
        particle.vy += (targetY - particle.y) * 0.05

        particle.vx *= 0.9
        particle.vy *= 0.9

        particle.x += particle.vx
        particle.y += particle.vy

        // Draw particle with gradient color
        const rgb = hexToRgb(colors[particle.colorIndex])
        const alpha = 0.6 + Math.random() * 0.4

        ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`
        ctx.beginPath()
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
        ctx.fill()
      })

      animationRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener("resize", resizeCanvas)
      window.removeEventListener("mousemove", handleMouseMove)
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [colors, particleSize, mouseAmplitude, waveSpeed, particleCount])

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
}
