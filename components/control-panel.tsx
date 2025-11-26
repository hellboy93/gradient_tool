"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { ChevronLeft, ChevronRight, Plus, X, Upload } from "lucide-react"
import type { GradientType } from "@/app/page"

interface ControlPanelProps {
  colors: string[]
  onColorsChange: (colors: string[]) => void
  particleSize: number
  onParticleSizeChange: (size: number) => void
  mouseAmplitude: number
  onMouseAmplitudeChange: (amplitude: number) => void
  waveSpeed: number
  onWaveSpeedChange: (speed: number) => void
  particleCount: number
  onParticleCountChange: (count: number) => void
  backgroundColor: string
  onBackgroundColorChange: (color: string) => void
  blurIntensity: number
  onBlurIntensityChange: (intensity: number) => void
  ditherIntensity: number
  onDitherIntensityChange: (intensity: number) => void
  gradientType: GradientType
  onGradientTypeChange: (type: GradientType) => void
  objectUrl: string | null
  onObjectUpload: (url: string | null) => void
  objectScale: number
  onObjectScaleChange: (scale: number) => void
  rotationSpeed: number
  onRotationSpeedChange: (speed: number) => void
}

export function ControlPanel({
  colors,
  onColorsChange,
  particleSize,
  onParticleSizeChange,
  mouseAmplitude,
  onMouseAmplitudeChange,
  waveSpeed,
  onWaveSpeedChange,
  particleCount,
  onParticleCountChange,
  backgroundColor,
  onBackgroundColorChange,
  blurIntensity,
  onBlurIntensityChange,
  ditherIntensity,
  onDitherIntensityChange,
  gradientType,
  onGradientTypeChange,
  objectUrl,
  onObjectUpload,
  objectScale,
  onObjectScaleChange,
  rotationSpeed,
  onRotationSpeedChange,
}: ControlPanelProps) {
  const [isOpen, setIsOpen] = useState(true)

  const handleColorChange = (index: number, color: string) => {
    const newColors = [...colors]
    newColors[index] = color
    onColorsChange(newColors)
  }

  const addColor = () => {
    if (colors.length < 8) {
      onColorsChange([...colors, "#ffffff"])
    }
  }

  const removeColor = (index: number) => {
    if (colors.length > 2) {
      const newColors = colors.filter((_, i) => i !== index)
      onColorsChange(newColors)
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const url = URL.createObjectURL(file)
      onObjectUpload(url)
    }
  }

  const handleRemoveObject = () => {
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl)
      onObjectUpload(null)
    }
  }

  const gradientTypes: { value: GradientType; label: string }[] = [
    { value: "particles", label: "Particles" },
    { value: "vortex", label: "Vortex" },
    { value: "zoom-burst", label: "Zoom Burst" },
    { value: "concentric", label: "Concentric" },
    { value: "symmetrical", label: "Symmetrical" },
    { value: "door", label: "Door" },
  ]

  return (
    <>
      <Button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 right-4 z-50 bg-background/90 backdrop-blur-md border shadow-lg hover:bg-accent"
        size="icon"
        variant="outline"
      >
        {isOpen ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
      </Button>

      <Card
        className={`fixed top-4 right-16 z-40 w-80 max-h-[calc(100vh-2rem)] overflow-y-auto p-6 bg-background/95 backdrop-blur-md border shadow-xl transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "translate-x-[400px]"
        }`}
      >
        <h2 className="text-xl font-semibold mb-6">Flare Gradient Controls</h2>

        <div className="space-y-6">
          <div className="space-y-3">
            <Label className="text-sm font-medium">Gradient Type</Label>
            <div className="grid grid-cols-3 gap-2">
              {gradientTypes.map((type) => (
                <Button
                  key={type.value}
                  onClick={() => onGradientTypeChange(type.value)}
                  variant={gradientType === type.value ? "default" : "outline"}
                  className="text-xs h-9"
                  size="sm"
                >
                  {type.label}
                </Button>
              ))}
            </div>
          </div>

          {/* 3D Object */}
          <div className="space-y-3 pt-4 border-t">
            <Label className="text-sm font-medium">3D Object</Label>
            <div className="flex gap-2">
              <input type="file" id="model-upload" accept=".glb,.gltf" onChange={handleFileUpload} className="hidden" />
              <Button
                onClick={() => document.getElementById("model-upload")?.click()}
                variant="outline"
                className="flex-1 text-xs"
                size="sm"
              >
                <Upload className="h-3 w-3 mr-2" />
                {objectUrl ? "Change Model" : "Upload Model"}
              </Button>
              {objectUrl && (
                <Button onClick={handleRemoveObject} variant="outline" size="sm" className="px-3 bg-transparent">
                  <X className="h-3 w-3" />
                </Button>
              )}
            </div>
            {objectUrl && (
              <>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label className="text-sm font-medium">Object Scale</Label>
                    <span className="text-sm text-muted-foreground">{(objectScale * 100).toFixed(0)}%</span>
                  </div>
                  <Slider
                    value={[objectScale]}
                    onValueChange={([value]) => onObjectScaleChange(value)}
                    min={0.1}
                    max={10}
                    step={0.1}
                    className="w-full"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label className="text-sm font-medium">Rotation Speed</Label>
                    <span className="text-sm text-muted-foreground">{rotationSpeed.toFixed(1)}</span>
                  </div>
                  <Slider
                    value={[rotationSpeed]}
                    onValueChange={([value]) => onRotationSpeedChange(value)}
                    min={0}
                    max={5}
                    step={0.1}
                    className="w-full"
                  />
                </div>
              </>
            )}
          </div>

          {/* Background Color */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Background Color</Label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={backgroundColor}
                onChange={(e) => onBackgroundColorChange(e.target.value)}
                className="w-12 h-8 rounded border cursor-pointer"
              />
              <input
                type="text"
                value={backgroundColor}
                onChange={(e) => onBackgroundColorChange(e.target.value)}
                className="flex-1 px-2 py-1 text-sm rounded border bg-background"
              />
            </div>
          </div>

          {/* Gradient Colors */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">Gradient Colors</Label>
              <Button
                onClick={addColor}
                size="sm"
                variant="outline"
                className="h-7 w-7 p-0 bg-transparent"
                disabled={colors.length >= 8}
              >
                <Plus className="h-3 w-3" />
              </Button>
            </div>
            <div className="space-y-2">
              {colors.map((color, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => handleColorChange(index, e.target.value)}
                    className="w-12 h-8 rounded border cursor-pointer"
                  />
                  <input
                    type="text"
                    value={color}
                    onChange={(e) => handleColorChange(index, e.target.value)}
                    className="flex-1 px-2 py-1 text-sm rounded border bg-background"
                  />
                  {colors.length > 2 && (
                    <Button
                      onClick={() => removeColor(index)}
                      size="sm"
                      variant="ghost"
                      className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Blur Intensity */}
          <div className="space-y-2">
            <div className="flex justify-between">
              <Label className="text-sm font-medium">Blur Intensity</Label>
              <span className="text-sm text-muted-foreground">{blurIntensity}px</span>
            </div>
            <Slider
              value={[blurIntensity]}
              onValueChange={([value]) => onBlurIntensityChange(value)}
              min={10}
              max={80}
              step={5}
              className="w-full"
            />
          </div>

          {/* Dither Intensity */}
          <div className="space-y-2">
            <div className="flex justify-between">
              <Label className="text-sm font-medium">Dither Intensity</Label>
              <span className="text-sm text-muted-foreground">{ditherIntensity.toFixed(2)}</span>
            </div>
            <Slider
              value={[ditherIntensity]}
              onValueChange={([value]) => onDitherIntensityChange(value)}
              min={0}
              max={0.4}
              step={0.01}
              className="w-full"
            />
          </div>

          {/* Particle Size */}
          <div className="space-y-2">
            <div className="flex justify-between">
              <Label className="text-sm font-medium">Particle Size</Label>
              <span className="text-sm text-muted-foreground">{particleSize.toFixed(1)}</span>
            </div>
            <Slider
              value={[particleSize]}
              onValueChange={([value]) => onParticleSizeChange(value)}
              min={1}
              max={8}
              step={0.5}
              className="w-full"
            />
          </div>

          {/* Particle Count */}
          <div className="space-y-2">
            <div className="flex justify-between">
              <Label className="text-sm font-medium">Particle Density</Label>
              <span className="text-sm text-muted-foreground">{particleCount}</span>
            </div>
            <Slider
              value={[particleCount]}
              onValueChange={([value]) => onParticleCountChange(value)}
              min={3000}
              max={20000}
              step={1000}
              className="w-full"
            />
          </div>

          {/* Mouse Response */}
          <div className="space-y-2">
            <div className="flex justify-between">
              <Label className="text-sm font-medium">Mouse Response</Label>
              <span className="text-sm text-muted-foreground">{mouseAmplitude}</span>
            </div>
            <Slider
              value={[mouseAmplitude]}
              onValueChange={([value]) => onMouseAmplitudeChange(value)}
              min={0}
              max={200}
              step={10}
              className="w-full"
            />
          </div>

          {/* Wave Speed */}
          <div className="space-y-2">
            <div className="flex justify-between">
              <Label className="text-sm font-medium">Wave Speed</Label>
              <span className="text-sm text-muted-foreground">{waveSpeed.toFixed(1)}</span>
            </div>
            <Slider
              value={[waveSpeed]}
              onValueChange={([value]) => onWaveSpeedChange(value)}
              min={0}
              max={2}
              step={0.1}
              className="w-full"
            />
          </div>
        </div>
      </Card>
    </>
  )
}
