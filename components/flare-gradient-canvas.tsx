"use client"

import { useEffect, useRef } from "react"
import type { GradientType } from "@/app/page"
import { ThreeDObject } from "@/components/three-d-object"

interface FlareGradientCanvasProps {
  colors: string[]
  particleSize: number
  mouseAmplitude: number
  waveSpeed: number
  particleCount: number
  backgroundColor: string
  blurIntensity: number
  ditherIntensity: number
  gradientType: GradientType
  objectUrl: string | null
  objectScale: number
  rotationSpeed: number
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
  offset: number
  angle?: number
  radius?: number
}

export function FlareGradientCanvas({
  colors,
  particleSize,
  mouseAmplitude,
  waveSpeed,
  particleCount,
  backgroundColor,
  blurIntensity,
  ditherIntensity,
  gradientType,
  objectUrl,
  objectScale,
  rotationSpeed,
}: FlareGradientCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const offscreenCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const particlesRef = useRef<Particle[]>([])
  const mouseRef = useRef({ x: -1000, y: -1000 })
  const animationRef = useRef<number>()
  const colorCacheRef = useRef<Map<string, { r: number; g: number; b: number }>>(new Map())

  const hexToRgb = (hex: string) => {
    if (colorCacheRef.current.has(hex)) {
      return colorCacheRef.current.get(hex)!
    }

    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
    const rgb = result
      ? {
          r: Number.parseInt(result[1], 16),
          g: Number.parseInt(result[2], 16),
          b: Number.parseInt(result[3], 16),
        }
      : { r: 255, g: 255, b: 255 }

    colorCacheRef.current.set(hex, rgb)
    return rgb
  }

  const interpolateColor = (color1: string, color2: string, factor: number) => {
    const c1 = hexToRgb(color1)
    const c2 = hexToRgb(color2)

    return {
      r: Math.round(c1.r + (c2.r - c1.r) * factor),
      g: Math.round(c1.g + (c2.g - c1.g) * factor),
      b: Math.round(c1.b + (c2.b - c1.b) * factor),
    }
  }

  const initParticles = (width: number, height: number) => {
    const particles: Particle[] = []
    const centerX = width / 2
    const centerY = height / 2

    if (gradientType === "door") {
      // Create arched door shape with particles
      const doorWidth = Math.min(width, height) * 0.4
      const doorHeight = Math.min(width, height) * 0.6
      const archRadius = doorWidth / 2

      for (let i = 0; i < particleCount; i++) {
        let x, y, depth

        // 70% of particles in door area, 30% around edges
        if (Math.random() < 0.7) {
          // Door frame particles
          const t = (i / particleCount) * Math.PI * 2

          if (t < Math.PI) {
            // Arch (top semicircle)
            const archAngle = t
            x = centerX + Math.cos(archAngle) * archRadius
            y = centerY - doorHeight / 2 + Math.sin(archAngle) * archRadius
          } else {
            // Vertical sides
            const side = Math.random() < 0.5 ? -1 : 1
            x = centerX + side * (doorWidth / 2)
            y = centerY - doorHeight / 2 + Math.random() * doorHeight
          }

          // Add depth for tunnel effect
          depth = Math.random()
        } else {
          // Surrounding particles
          x = Math.random() * width
          y = Math.random() * height
          depth = Math.random() * 0.3
        }

        // Color based on depth (distance into tunnel)
        const colorFloat = depth * (colors.length - 1)
        const colorIndex = Math.floor(colorFloat)

        particles.push({
          x,
          y,
          baseX: x,
          baseY: y,
          vx: 0,
          vy: 0,
          size: particleSize * (0.5 + depth * 1.5),
          colorIndex: Math.min(colorIndex, colors.length - 1),
          offset: Math.random() * Math.PI * 2,
          radius: depth,
        })
      }
    } else if (gradientType === "vortex") {
      for (let i = 0; i < particleCount; i++) {
        const angle = (i / particleCount) * Math.PI * 8
        const radius = (i / particleCount) * Math.max(width, height) * 0.7
        const x = centerX + Math.cos(angle) * radius
        const y = centerY + Math.sin(angle) * radius

        const colorFloat = (i / particleCount) * (colors.length - 1)
        const colorIndex = Math.floor(colorFloat)

        particles.push({
          x,
          y,
          baseX: x,
          baseY: y,
          vx: 0,
          vy: 0,
          size: particleSize * (0.8 + Math.random() * 0.4),
          colorIndex: Math.min(colorIndex, colors.length - 1),
          offset: Math.random() * Math.PI * 2,
          angle,
          radius,
        })
      }
    } else if (gradientType === "zoom-burst") {
      for (let i = 0; i < particleCount; i++) {
        const angle = Math.random() * Math.PI * 2
        const radius = Math.random() * Math.max(width, height) * 0.7
        const x = centerX + Math.cos(angle) * radius
        const y = centerY + Math.sin(angle) * radius

        const normalizedRadius = radius / (Math.max(width, height) * 0.7)
        const colorFloat = normalizedRadius * (colors.length - 1)
        const colorIndex = Math.floor(colorFloat)

        particles.push({
          x,
          y,
          baseX: x,
          baseY: y,
          vx: 0,
          vy: 0,
          size: particleSize * (0.8 + Math.random() * 0.4),
          colorIndex: Math.min(colorIndex, colors.length - 1),
          offset: Math.random() * Math.PI * 2,
          angle,
          radius,
        })
      }
    } else if (gradientType === "concentric") {
      const ringCount = colors.length * 3
      for (let ring = 0; ring < ringCount; ring++) {
        const radius = ((ring + 1) / ringCount) * Math.max(width, height) * 0.7
        const particlesInRing = Math.floor(particleCount / ringCount)

        for (let i = 0; i < particlesInRing; i++) {
          const angle = (i / particlesInRing) * Math.PI * 2
          const x = centerX + Math.cos(angle) * radius
          const y = centerY + Math.sin(angle) * radius

          const normalizedRadius = radius / (Math.max(width, height) * 0.7)
          const colorFloat = normalizedRadius * (colors.length - 1)
          const colorIndex = Math.floor(colorFloat)

          particles.push({
            x,
            y,
            baseX: x,
            baseY: y,
            vx: 0,
            vy: 0,
            size: particleSize * (0.8 + Math.random() * 0.4),
            colorIndex: Math.min(colorIndex, colors.length - 1),
            offset: Math.random() * Math.PI * 2,
            angle,
            radius,
          })
        }
      }
    } else if (gradientType === "symmetrical") {
      for (let i = 0; i < particleCount / 4; i++) {
        const x = (Math.random() * width) / 2
        const y = (Math.random() * height) / 2

        const dx = x - width / 2
        const dy = y - height / 2
        const distanceFromCenter = Math.sqrt(dx * dx + dy * dy)
        const maxDistance = Math.sqrt((width / 2) ** 2 + (height / 2) ** 2)
        const normalizedDistance = distanceFromCenter / maxDistance

        const colorFloat = normalizedDistance * (colors.length - 1)
        const colorIndex = Math.floor(colorFloat)

        const size = particleSize * (0.8 + Math.random() * 0.4)
        const offset = Math.random() * Math.PI * 2
        const cIndex = Math.min(colorIndex, colors.length - 1)

        const positions = [
          { x, y },
          { x: width - x, y },
          { x, y: height - y },
          { x: width - x, y: height - y },
        ]

        positions.forEach((pos) => {
          particles.push({
            x: pos.x,
            y: pos.y,
            baseX: pos.x,
            baseY: pos.y,
            vx: 0,
            vy: 0,
            size,
            colorIndex: cIndex,
            offset,
          })
        })
      }
    } else {
      for (let i = 0; i < particleCount; i++) {
        const x = Math.random() * width
        const y = Math.random() * height

        const normalizedY = y / height
        const colorFloat = normalizedY * (colors.length - 1)
        const colorIndex = Math.floor(colorFloat)

        particles.push({
          x,
          y,
          baseX: x,
          baseY: y,
          vx: 0,
          vy: 0,
          size: particleSize * (0.8 + Math.random() * 0.4),
          colorIndex: Math.min(colorIndex, colors.length - 1),
          offset: Math.random() * Math.PI * 2,
        })
      }
    }

    return particles
  }

  const applyDither = (ctx: CanvasRenderingContext2D, width: number, height: number, intensity: number) => {
    if (intensity < 0.01) return

    const imageData = ctx.getImageData(0, 0, width, height)
    const data = imageData.data
    const noiseAmount = intensity * 255

    for (let i = 0; i < data.length; i += 4) {
      const noise = (Math.random() - 0.5) * noiseAmount
      data[i] += noise // R
      data[i + 1] += noise // G
      data[i + 2] += noise // B
    }

    ctx.putImageData(imageData, 0, 0)
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d", { alpha: false, willReadFrequently: true })
    if (!ctx) return

    if (!offscreenCanvasRef.current) {
      offscreenCanvasRef.current = document.createElement("canvas")
    }
    const offscreenCanvas = offscreenCanvasRef.current
    const offscreenCtx = offscreenCanvas.getContext("2d")
    if (!offscreenCtx) return

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
      canvas.style.width = `${window.innerWidth}px`
      canvas.style.height = `${window.innerHeight}px`

      offscreenCanvas.width = canvas.width
      offscreenCanvas.height = canvas.height

      ctx.scale(dpr, dpr)
      offscreenCtx.scale(dpr, dpr)

      particlesRef.current = initParticles(window.innerWidth, window.innerHeight)
    }

    resizeCanvas()
    window.addEventListener("resize", resizeCanvas)

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = e.clientX
      mouseRef.current.y = e.clientY
    }

    window.addEventListener("mousemove", handleMouseMove)

    let time = 0
    let lastFrameTime = 0
    const targetFPS = 60
    const frameInterval = 1000 / targetFPS

    const animate = (currentTime: number) => {
      if (!ctx || !canvas || !offscreenCtx) return

      const elapsed = currentTime - lastFrameTime
      if (elapsed < frameInterval) {
        animationRef.current = requestAnimationFrame(animate)
        return
      }
      lastFrameTime = currentTime - (elapsed % frameInterval)

      time += waveSpeed * 0.02

      const width = window.innerWidth
      const height = window.innerHeight
      const centerX = width / 2
      const centerY = height / 2

      const bgRgb = hexToRgb(backgroundColor)
      offscreenCtx.fillStyle = `rgb(${bgRgb.r}, ${bgRgb.g}, ${bgRgb.b})`
      offscreenCtx.fillRect(0, 0, width, height)

      const particles = particlesRef.current
      const mouseX = mouseRef.current.x
      const mouseY = mouseRef.current.y
      const maxDistanceSq = 250 * 250
      const colorCount = colors.length

      for (let i = 0; i < particles.length; i++) {
        const particle = particles[i]
        let waveX = 0
        let waveY = 0

        if (gradientType === "door") {
          const depth = particle.radius || 0
          const pullStrength = depth * 2

          // Pull particles toward center (falling into tunnel)
          const dx = centerX - particle.baseX
          const dy = centerY - particle.baseY
          const distance = Math.sqrt(dx * dx + dy * dy)

          if (distance > 0) {
            const tunnelPull = Math.sin(time + particle.offset) * pullStrength * 30
            waveX = (dx / distance) * tunnelPull
            waveY = (dy / distance) * tunnelPull
          }

          // Add spiral motion
          const spiral = time * (1 + depth * 2)
          const spiralRadius = depth * 50 * Math.sin(time * 0.5 + particle.offset)
          waveX += Math.cos(spiral + particle.offset) * spiralRadius
          waveY += Math.sin(spiral + particle.offset) * spiralRadius

          // Pulsing effect
          const pulse = Math.sin(time * 3 + particle.offset + depth * 5) * 15
          waveX += Math.cos(particle.offset) * pulse
          waveY += Math.sin(particle.offset) * pulse
        } else if (gradientType === "vortex" && particle.angle !== undefined && particle.radius !== undefined) {
          const rotationSpeed = time * 0.5
          const currentAngle = particle.angle + rotationSpeed + Math.sin(time + particle.offset) * 0.3
          waveX = Math.cos(currentAngle) * particle.radius - (particle.baseX - centerX)
          waveY = Math.sin(currentAngle) * particle.radius - (particle.baseY - centerY)
        } else if (gradientType === "zoom-burst" && particle.angle !== undefined && particle.radius !== undefined) {
          const pulse = Math.sin(time * 2 + particle.offset) * 30 + Math.cos(time + particle.offset) * 15
          const currentRadius = particle.radius + pulse
          waveX = Math.cos(particle.angle) * currentRadius - (particle.baseX - centerX)
          waveY = Math.sin(particle.angle) * currentRadius - (particle.baseY - centerY)
        } else if (gradientType === "concentric" && particle.angle !== undefined && particle.radius !== undefined) {
          const pulse = Math.sin(time + particle.offset + particle.radius * 0.01) * 20
          const rotation = time * 0.3
          const currentAngle = particle.angle + rotation
          const currentRadius = particle.radius + pulse
          waveX = Math.cos(currentAngle) * currentRadius - (particle.baseX - centerX)
          waveY = Math.sin(currentAngle) * currentRadius - (particle.baseY - centerY)
        } else if (gradientType === "symmetrical") {
          waveX = Math.sin(time + particle.offset + particle.baseY * 0.005) * 20
          waveY = Math.cos(time + particle.offset + particle.baseX * 0.005) * 20
        } else {
          waveX =
            Math.sin(time + particle.offset + particle.baseY * 0.005) * 40 + Math.sin(time * 0.5 + particle.offset) * 20
          waveY =
            Math.cos(time + particle.offset + particle.baseX * 0.005) * 40 + Math.cos(time * 0.7 + particle.offset) * 20
        }

        const dx = mouseX - particle.x
        const dy = mouseY - particle.y
        const distanceSq = dx * dx + dy * dy
        const maxDistance = 250

        let mouseInfluenceX = 0
        let mouseInfluenceY = 0

        if (distanceSq < maxDistanceSq && distanceSq > 0) {
          const distance = Math.sqrt(distanceSq)
          const force = Math.pow(1 - distance / maxDistance, 2) * mouseAmplitude
          mouseInfluenceX = (dx / distance) * force
          mouseInfluenceY = (dy / distance) * force
        }

        const targetX = particle.baseX + waveX + mouseInfluenceX
        const targetY = particle.baseY + waveY + mouseInfluenceY

        particle.vx += (targetX - particle.x) * 0.02
        particle.vy += (targetY - particle.y) * 0.02

        particle.vx *= 0.92
        particle.vy *= 0.92

        particle.x += particle.vx
        particle.y += particle.vy

        const normalizedY = particle.baseY / height
        const colorFloat = normalizedY * (colorCount - 1)
        const colorIndex = Math.floor(colorFloat)
        const colorFraction = colorFloat - colorIndex

        let rgb
        if (colorIndex >= colorCount - 1) {
          rgb = hexToRgb(colors[colorCount - 1])
        } else {
          rgb = interpolateColor(colors[colorIndex], colors[colorIndex + 1], colorFraction)
        }

        const gradient = offscreenCtx.createRadialGradient(
          particle.x,
          particle.y,
          0,
          particle.x,
          particle.y,
          particle.size * 4,
        )

        gradient.addColorStop(0, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.8)`)
        gradient.addColorStop(0.4, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.4)`)
        gradient.addColorStop(1, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0)`)

        offscreenCtx.fillStyle = gradient
        offscreenCtx.beginPath()
        offscreenCtx.arc(particle.x, particle.y, particle.size * 4, 0, Math.PI * 2)
        offscreenCtx.fill()
      }

      ctx.fillStyle = `rgb(${bgRgb.r}, ${bgRgb.g}, ${bgRgb.b})`
      ctx.fillRect(0, 0, width, height)

      ctx.filter = `blur(${blurIntensity}px)`
      ctx.drawImage(offscreenCanvas, 0, 0, width, height)
      ctx.filter = "none"

      if (ditherIntensity > 0) {
        applyDither(ctx, canvas.width, canvas.height, ditherIntensity)
      }

      animationRef.current = requestAnimationFrame(animate)
    }

    animationRef.current = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener("resize", resizeCanvas)
      window.removeEventListener("mousemove", handleMouseMove)
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [
    colors,
    particleSize,
    mouseAmplitude,
    waveSpeed,
    particleCount,
    backgroundColor,
    blurIntensity,
    ditherIntensity,
    gradientType,
    objectUrl,
    objectScale,
    rotationSpeed,
  ])

  return (
    <>
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      {objectUrl && (
        <div className="absolute inset-0 w-full h-full pointer-events-none">
          <ThreeDObject url={objectUrl} scale={objectScale} rotationSpeed={rotationSpeed} />
        </div>
      )}
    </>
  )
}
