"use client"

import { useState } from "react"
import { FlareGradientCanvas } from "@/components/flare-gradient-canvas"
import { ControlPanel } from "@/components/control-panel"

export type GradientType = "particles" | "vortex" | "zoom-burst" | "concentric" | "symmetrical" | "door"

export default function Home() {
  const [colors, setColors] = useState(["#8442F4", "#FD550C", "#FEFEA8", "#000000"])
  const [particleSize, setParticleSize] = useState(6.5)
  const [mouseAmplitude, setMouseAmplitude] = useState(180)
  const [waveSpeed, setWaveSpeed] = useState(2.0)
  const [particleCount, setParticleCount] = useState(4000)
  const [backgroundColor, setBackgroundColor] = useState("#a052ff")
  const [blurIntensity, setBlurIntensity] = useState(15)
  const [ditherIntensity, setDitherIntensity] = useState(0.05)
  const [gradientType, setGradientType] = useState<GradientType>("particles")
  const [objectUrl, setObjectUrl] = useState<string | null>(null)
  const [objectScale, setObjectScale] = useState(1)
  const [rotationSpeed, setRotationSpeed] = useState(1)

  return (
    <div className="relative w-full h-screen overflow-hidden">
      <FlareGradientCanvas
        colors={colors}
        particleSize={particleSize}
        mouseAmplitude={mouseAmplitude}
        waveSpeed={waveSpeed}
        particleCount={particleCount}
        backgroundColor={backgroundColor}
        blurIntensity={blurIntensity}
        ditherIntensity={ditherIntensity}
        gradientType={gradientType}
        objectUrl={objectUrl}
        objectScale={objectScale}
        rotationSpeed={rotationSpeed}
      />
      <ControlPanel
        colors={colors}
        onColorsChange={setColors}
        particleSize={particleSize}
        onParticleSizeChange={setParticleSize}
        mouseAmplitude={mouseAmplitude}
        onMouseAmplitudeChange={setMouseAmplitude}
        waveSpeed={waveSpeed}
        onWaveSpeedChange={setWaveSpeed}
        particleCount={particleCount}
        onParticleCountChange={setParticleCount}
        backgroundColor={backgroundColor}
        onBackgroundColorChange={setBackgroundColor}
        blurIntensity={blurIntensity}
        onBlurIntensityChange={setBlurIntensity}
        ditherIntensity={ditherIntensity}
        onDitherIntensityChange={setDitherIntensity}
        gradientType={gradientType}
        onGradientTypeChange={setGradientType}
        objectUrl={objectUrl}
        onObjectUpload={setObjectUrl}
        objectScale={objectScale}
        onObjectScaleChange={setObjectScale}
        rotationSpeed={rotationSpeed}
        onRotationSpeedChange={setRotationSpeed}
      />
    </div>
  )
}
