"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { motion } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

// ============================================================================
// INTERACTIVE FAN & PLUG SYSTEM
// ============================================================================

interface Position {
  x: number
  y: number
}

// Connection threshold - how close plug needs to be to outlet
const CONNECTION_THRESHOLD = 40

// Fan component - Modern minimalist design
function Fan({
  position,
  rotation,
  isOn,
  onDrag,
  onRotate,
}: {
  readonly position: Position
  readonly rotation: number
  readonly isOn: boolean
  readonly onDrag: (pos: Position) => void
  readonly onRotate: (delta: number) => void
}) {
  const [isDragging, setIsDragging] = useState(false)
  const dragOffset = useRef({ x: 0, y: 0 })

  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDragging(true)
    dragOffset.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return
    onDrag({
      x: e.clientX - dragOffset.current.x,
      y: e.clientY - dragOffset.current.y,
    })
  }

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false)
    e.currentTarget.releasePointerCapture(e.pointerId)
  }

  return (
    <div
      className="absolute z-30 cursor-grab select-none active:cursor-grabbing"
      style={{ left: position.x - 50, top: position.y - 50 }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={(e) => {
        e.preventDefault()
        onRotate(e.deltaY > 0 ? 15 : -15)
      }}
    >
      <svg width="100" height="120" viewBox="0 0 100 120">
        {/* Fan base */}
        <rect
          x="35"
          y="85"
          width="30"
          height="30"
          rx="4"
          fill="#e5e7eb"
          stroke="#d1d5db"
          strokeWidth="1"
        />

        {/* Power outlet on base */}
        <rect x="42" y="100" width="16" height="8" rx="2" fill={isOn ? "#a800b7" : "#9ca3af"} />
        <circle cx="47" cy="104" r="2" fill={isOn ? "#fff" : "#6b7280"} />
        <circle cx="53" cy="104" r="2" fill={isOn ? "#fff" : "#6b7280"} />

        {/* Fan stand */}
        <rect x="47" y="70" width="6" height="18" fill="#d1d5db" />

        {/* Fan cage (circle) */}
        <g transform={`rotate(${rotation}, 50, 40)`}>
          <circle cx="50" cy="40" r="35" fill="none" stroke="#9ca3af" strokeWidth="2" />
          <circle cx="50" cy="40" r="30" fill="none" stroke="#d1d5db" strokeWidth="1" />

          {/* Fan blades */}
          <g>
            <motion.g
              animate={{ rotate: isOn ? 360 : 0 }}
              transition={{
                duration: isOn ? 1.2 : 2,
                repeat: isOn ? Infinity : 0,
                ease: "linear",
              }}
              style={{ transformOrigin: "50px 40px" }}
            >
              {[0, 72, 144, 216, 288].map((angle) => (
                <ellipse
                  key={angle}
                  cx="50"
                  cy="20"
                  rx="8"
                  ry="18"
                  fill={isOn ? "#a800b7" : "#9ca3af"}
                  opacity={0.8}
                  transform={`rotate(${angle}, 50, 40)`}
                />
              ))}
              {/* Center hub */}
              <circle cx="50" cy="40" r="6" fill={isOn ? "#8a0194" : "#6b7280"} />
            </motion.g>
          </g>
        </g>

        {/* Power indicator LED */}
        <circle cx="50" cy="92" r="3" fill={isOn ? "#22c55e" : "#6b7280"} />
      </svg>

      {/* Rotation hint - intentionally not translated as it's a fun easter egg */}
      {/* eslint-disable-next-line crocova/no-hardcoded-text */}
      <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] whitespace-nowrap text-gray-400">
        scroll to rotate
      </div>
    </div>
  )
}

// Plug component with manual drag
function Plug({
  position,
  wallPosition,
  outletPosition,
  isConnected,
  isNearOutlet,
  onDrag,
  onDragEnd,
  onDisconnect,
}: {
  readonly position: Position
  readonly wallPosition: Position
  readonly outletPosition: Position
  readonly isConnected: boolean
  readonly isNearOutlet: boolean
  readonly onDrag: (pos: Position) => void
  readonly onDragEnd: () => void
  readonly onDisconnect: () => void
}) {
  const [isDragging, setIsDragging] = useState(false)
  const [disconnectDrag, setDisconnectDrag] = useState<Position | null>(null)
  const dragOffset = useRef({ x: 0, y: 0 })

  // When connected, render at outlet position (follows the fan)
  // When disconnecting (dragging away), show at drag position
  // Otherwise, show at position state
  const renderPosition = isConnected ? disconnectDrag || outletPosition : position

  // Calculate cord control point directly from render position
  const distance = Math.sqrt(
    Math.pow(renderPosition.x - wallPosition.x, 2) + Math.pow(renderPosition.y - wallPosition.y, 2)
  )
  const sag = Math.min(distance * 0.3, 100)
  const controlX = (renderPosition.x + wallPosition.x) / 2
  const controlY = (renderPosition.y + wallPosition.y) / 2 + sag

  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDragging(true)
    const currentPos = isConnected ? outletPosition : position
    dragOffset.current = {
      x: e.clientX - currentPos.x,
      y: e.clientY - currentPos.y,
    }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return

    const newPos = {
      x: e.clientX - dragOffset.current.x,
      y: e.clientY - dragOffset.current.y,
    }

    if (isConnected) {
      // When connected, track drag position for visual feedback
      const distFromOutlet = Math.sqrt(
        Math.pow(newPos.x - outletPosition.x, 2) + Math.pow(newPos.y - outletPosition.y, 2)
      )
      // Only start showing disconnect drag after some threshold
      if (distFromOutlet > 15) {
        setDisconnectDrag(newPos)
      }
      // Actually disconnect when dragged far enough
      if (distFromOutlet > 40) {
        setDisconnectDrag(null)
        onDisconnect()
        onDrag(newPos)
      }
    } else {
      onDrag(newPos)
    }
  }

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false)
    setDisconnectDrag(null)
    e.currentTarget.releasePointerCapture(e.pointerId)
    if (!isConnected) {
      onDragEnd()
    }
  }

  return (
    <>
      {/* Cord SVG - uses render position, updates every render */}
      <svg className="pointer-events-none absolute inset-0 z-20 h-full w-full">
        <path
          d={`M ${wallPosition.x} ${wallPosition.y} Q ${controlX} ${controlY} ${renderPosition.x} ${renderPosition.y}`}
          fill="none"
          stroke="#4b5563"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>

      {/* Wall outlet */}
      <div
        className="absolute z-20"
        style={{ left: wallPosition.x - 15, top: wallPosition.y - 20 }}
      >
        <svg width="30" height="40" viewBox="0 0 30 40">
          <rect x="0" y="0" width="30" height="40" rx="4" fill="#e5e7eb" stroke="#d1d5db" />
          <rect x="8" y="10" width="14" height="20" rx="2" fill="#374151" />
          <circle cx="12" cy="17" r="2" fill="#1f2937" />
          <circle cx="18" cy="17" r="2" fill="#1f2937" />
          <rect x="13" y="22" width="4" height="4" rx="1" fill="#1f2937" />
        </svg>
      </div>

      {/* Draggable plug - position via CSS only */}
      <div
        className="absolute z-30 cursor-grab select-none active:cursor-grabbing"
        style={{ left: renderPosition.x - 12, top: renderPosition.y - 15 }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <svg width="24" height="30" viewBox="0 0 24 30">
          {/* Plug body */}
          <rect
            x="2"
            y="0"
            width="20"
            height="18"
            rx="3"
            fill={isNearOutlet ? "#a800b7" : "#4b5563"}
            className="transition-colors"
          />
          {/* Prongs */}
          <rect x="6" y="16" width="4" height="12" rx="1" fill="#9ca3af" />
          <rect x="14" y="16" width="4" height="12" rx="1" fill="#9ca3af" />
          {/* Cord attachment */}
          <circle cx="12" cy="4" r="3" fill="#374151" />
        </svg>
      </div>
    </>
  )
}

// Wind swoosh animation component - curved lines radiating from fan
function WindLines({ isOn, position }: { readonly isOn: boolean; readonly position: Position }) {
  if (!isOn) return null

  // Generate wind swooshes in 8 directions, 3 swooshes per direction
  const swooshes: { angle: number; layer: number }[] = []
  for (let angle = 0; angle < 360; angle += 45) {
    for (let layer = 0; layer < 3; layer++) {
      swooshes.push({ angle, layer })
    }
  }

  return (
    <svg className="pointer-events-none absolute inset-0 z-25 h-full w-full overflow-visible">
      {swooshes.map(({ angle, layer }) => {
        const radians = (angle * Math.PI) / 180
        // Offset each layer slightly in angle for spread
        const offsetRadians = radians + (layer - 1) * 0.15

        // Start from fan edge, varying by layer
        const startDist = 55 + layer * 8
        const endDist = 100 + layer * 25

        const startX = position.x + Math.cos(offsetRadians) * startDist
        const startY = position.y + Math.sin(offsetRadians) * startDist
        const endX = position.x + Math.cos(offsetRadians) * endDist
        const endY = position.y + Math.sin(offsetRadians) * endDist

        // Control point perpendicular to path to create curve
        const perpAngle = offsetRadians + Math.PI / 2
        const curvature = 12 + layer * 4
        const midX = (startX + endX) / 2 + Math.cos(perpAngle) * curvature
        const midY = (startY + endY) / 2 + Math.sin(perpAngle) * curvature

        // Quadratic bezier path for curved swoosh
        const path = `M ${startX} ${startY} Q ${midX} ${midY} ${endX} ${endY}`

        return (
          <motion.path
            key={`${angle}-${layer}`}
            d={path}
            fill="none"
            stroke="#a800b7"
            strokeWidth={2 - layer * 0.4}
            strokeLinecap="round"
            // eslint-disable-next-line crocova/no-hardcoded-text -- SVG attribute
            strokeDasharray="8 12"
            animate={{
              strokeOpacity: [0, 0.5, 0.3, 0],
              strokeDashoffset: [0, -40],
            }}
            transition={{
              duration: 1.2,
              repeat: Infinity,
              delay: (angle / 360) * 0.3 + layer * 0.15,
              ease: "easeOut",
            }}
          />
        )
      })}
    </svg>
  )
}

// Wind context for affected elements
interface WindState {
  isActive: boolean
  direction: { x: number; y: number }
  strength: number
  sourcePosition: Position
}

// Calculate wind effect for any element based on physics (360° radial)
function calculateWindEffect(
  wind: WindState,
  elementPosition: Position,
  elementWeight: number = 1 // heavier = less movement
): { x: number; y: number; rotate: number } {
  if (!wind.isActive) return { x: 0, y: 0, rotate: 0 }

  // Vector from fan to element
  const dx = elementPosition.x - wind.sourcePosition.x
  const dy = elementPosition.y - wind.sourcePosition.y
  const distance = Math.sqrt(dx * dx + dy * dy)

  // Avoid division by zero
  if (distance < 1) return { x: 0, y: 0, rotate: 0 }

  // Normalize direction (AWAY from fan) - 360° radial push
  const awayX = dx / distance
  const awayY = dy / distance

  // Distance falloff (closer = stronger, max range ~600px)
  const distanceFactor = Math.max(0, 1 - distance / 600)

  // Combined strength - affects ALL directions equally
  const strength = (distanceFactor * wind.strength) / elementWeight

  return {
    x: awayX * strength * 40, // Push AWAY from fan
    y: awayY * strength * 20,
    rotate: awayX * strength * 8,
  }
}

/**
 * Creative 404 Page - "The Lost Petal"
 *
 * A memorable not-found page that uses the Crocova flower logo concept.
 * Shows 5 petals remaining while one petal floats away - a visual metaphor
 * for "this page got away from us."
 */

// Petal path (from Crocova logo)
const PETAL_PATH = "M -15 -80 C -30 -60, -30 0, 0 20 C 30 0, 30 -60, 15 -80 Z"

// Brand colors for the petals
const PETAL_COLORS = [
  "#c725d9", // Bright Tone 1
  "#b817cb", // Bright Tone 2
  "#a800b7", // Base Tone
  "#d549e3", // Lighter Tone
  "#e368f0", // Lightest Tone
]

// The floating petal color (the lost one)
const LOST_PETAL_COLOR = "#9900a6"

function Sparkle({
  x,
  y,
  delay,
  duration,
}: {
  readonly x: number
  readonly y: number
  readonly delay: number
  readonly duration: number
}) {
  return (
    <motion.circle
      cx={100 + x}
      cy={100 + y}
      r="2"
      fill="#d549e3"
      initial={{ opacity: 0, scale: 0 }}
      animate={{
        opacity: [0, 1, 1, 0],
        scale: [0, 1, 1, 0],
      }}
      transition={{
        duration,
        delay,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    />
  )
}

// Wind-affected petal component
function WindAffectedPetal({
  className,
  baseRotation,
  rotationOffset,
  wind,
  position,
  screenPosition,
  weight = 0.5,
}: {
  readonly className: string
  readonly baseRotation: number[]
  readonly rotationOffset: number
  readonly wind: WindState
  readonly position:
    | { left: string; top: string }
    | { right: string; top: string }
    | { left: string; bottom: string }
    | { right: string; bottom: string }
  readonly screenPosition: Position
  readonly weight?: number
}) {
  // Use physics-based calculation for directional wind
  const effect = calculateWindEffect(wind, screenPosition, weight)

  return (
    <motion.div
      className={className}
      style={position as React.CSSProperties}
      animate={{
        rotate: baseRotation.map((r) => r + effect.rotate * 3),
        x: effect.x,
        y: effect.y,
      }}
      transition={{
        duration: wind.isActive ? 0.5 : 8,
        repeat: wind.isActive ? 0 : Infinity,
        ease: "easeInOut",
      }}
    >
      <svg viewBox="0 0 200 200" className="h-full w-full">
        <g transform="translate(100, 100)">
          {PETAL_COLORS.map((color, index) => (
            <path
              key={`petal-${color}`}
              fill={color}
              d={PETAL_PATH}
              transform={`rotate(${index * 72 + rotationOffset})`}
            />
          ))}
        </g>
      </svg>
    </motion.div>
  )
}

// Wind-affected floating dot
function WindAffectedDot({
  className,
  baseY,
  wind,
  delay,
  screenPosition,
  weight = 1.5,
}: {
  readonly className: string
  readonly baseY: number
  readonly wind: WindState
  readonly delay: number
  readonly screenPosition: Position
  readonly weight?: number
}) {
  // Use physics-based calculation for directional wind
  const effect = calculateWindEffect(wind, screenPosition, weight)

  return (
    <motion.div
      className={className}
      animate={{
        y: wind.isActive ? [0, baseY + effect.y, effect.y] : [0, baseY, 0],
        x: wind.isActive ? [0, effect.x, effect.x * 0.5] : 0,
        opacity: [0.4, 0.7, 0.4],
      }}
      transition={{
        duration: wind.isActive ? 1 : 4,
        repeat: Infinity,
        ease: "easeInOut",
        delay: wind.isActive ? 0 : delay,
      }}
    />
  )
}

function FullPageFlowerAnimation({
  wind,
  windowSize,
}: {
  readonly wind: WindState
  readonly windowSize: { width: number; height: number }
}) {
  // Calculate screen positions for petals (approximate center of each)
  const { width, height } = windowSize

  // Lost petals use physics for wind direction
  const centerPos = { x: width / 2, y: height / 2 }
  const lostPetalEffect = calculateWindEffect(wind, centerPos, 0.3)

  return (
    <>
      {/* Full-page SVG background - covers entire viewport */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
        // eslint-disable-next-line crocova/no-hardcoded-text
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Sparkle particles scattered across full screen */}
        <Sparkle x={100} y={80} delay={0} duration={2} />
        <Sparkle x={250} y={120} delay={0.5} duration={2.5} />
        <Sparkle x={80} y={300} delay={1} duration={2} />
        <Sparkle x={350} y={250} delay={0.3} duration={2.2} />
        <Sparkle x={150} y={450} delay={0.8} duration={1.8} />
        <Sparkle x={400} y={100} delay={1.2} duration={2.3} />
        <Sparkle x={300} y={400} delay={0.6} duration={2.1} />
        <Sparkle x={50} y={200} delay={0.9} duration={1.9} />
        <Sparkle x={450} y={350} delay={0.2} duration={2.4} />
        <Sparkle x={200} y={50} delay={0.7} duration={2.1} />
        <Sparkle x={500} y={200} delay={1.1} duration={1.9} />
        <Sparkle x={380} y={480} delay={0.4} duration={2.6} />
      </svg>

      {/* Wind-affected petals - with screen positions for physics */}
      <WindAffectedPetal
        className="pointer-events-none absolute h-80 w-80 opacity-10 sm:h-96 sm:w-96"
        position={{ left: "-80px", top: "-80px" }}
        screenPosition={{ x: 100, y: 100 }}
        baseRotation={[0, 5, 0, -5, 0]}
        rotationOffset={0}
        wind={wind}
        weight={0.4}
      />
      <WindAffectedPetal
        className="pointer-events-none absolute h-72 w-72 opacity-10 sm:h-80 sm:w-80"
        position={{ right: "-128px", top: "-40px" }}
        screenPosition={{ x: width - 100, y: 100 }}
        baseRotation={[0, -4, 0, 4, 0]}
        rotationOffset={30}
        wind={wind}
        weight={0.5}
      />
      <WindAffectedPetal
        className="pointer-events-none absolute h-64 w-64 opacity-10 sm:h-72 sm:w-72"
        position={{ left: "-40px", bottom: "-96px" }}
        screenPosition={{ x: 100, y: height - 100 }}
        baseRotation={[0, 6, 0, -6, 0]}
        rotationOffset={15}
        wind={wind}
        weight={0.45}
      />
      <WindAffectedPetal
        className="pointer-events-none absolute h-80 w-80 opacity-10 sm:h-96 sm:w-96"
        position={{ right: "-80px", bottom: "-128px" }}
        screenPosition={{ x: width - 100, y: height - 100 }}
        baseRotation={[0, -5, 0, 5, 0]}
        rotationOffset={45}
        wind={wind}
        weight={0.4}
      />
      <WindAffectedPetal
        className="pointer-events-none absolute h-48 w-48 opacity-[0.07] sm:h-56 sm:w-56"
        position={{ right: "-40px", top: "33%" }}
        screenPosition={{ x: width - 60, y: height * 0.33 }}
        baseRotation={[0, 8, 0, -8, 0]}
        rotationOffset={60}
        wind={wind}
        weight={0.6}
      />

      {/* Floating lost petal - uses physics for wind direction */}
      <motion.div
        className="pointer-events-none absolute top-1/2 left-1/2 h-20 w-20"
        animate={{
          x: wind.isActive
            ? [0, 100 + lostPetalEffect.x * 5, 250 + lostPetalEffect.x * 10]
            : [0, 100, 250, 400],
          y: wind.isActive
            ? [0, -80 + lostPetalEffect.y * 3, -180 + lostPetalEffect.y * 6]
            : [0, -80, -180, -300],
          rotate: [0, 90 + lostPetalEffect.rotate * 2, 180 + lostPetalEffect.rotate * 4, 300],
          opacity: [0.2, 0.2, 0.1, 0],
        }}
        transition={{
          duration: wind.isActive ? 6 : 12,
          repeat: Infinity,
          ease: "easeOut",
          times: [0, 0.3, 0.6, 1],
        }}
      >
        <svg viewBox="-20 -100 40 120" className="h-full w-full">
          <path fill={LOST_PETAL_COLOR} d={PETAL_PATH} />
        </svg>
      </motion.div>

      {/* Second floating petal */}
      <motion.div
        className="pointer-events-none absolute top-1/2 left-1/2 h-16 w-16"
        animate={{
          x: wind.isActive
            ? [0, -80 + lostPetalEffect.x * 4, -200 + lostPetalEffect.x * 8]
            : [0, -80, -200, -350],
          y: wind.isActive
            ? [0, -60 + lostPetalEffect.y * 2, -150 + lostPetalEffect.y * 5]
            : [0, -60, -150, -260],
          rotate: [0, -80 + lostPetalEffect.rotate, -160 + lostPetalEffect.rotate * 2, -280],
          opacity: [0, 0.15, 0.1, 0],
        }}
        transition={{
          duration: wind.isActive ? 7 : 14,
          repeat: Infinity,
          ease: "easeOut",
          times: [0, 0.3, 0.6, 1],
          delay: wind.isActive ? 0 : 5,
        }}
      >
        <svg viewBox="-20 -100 40 120" className="h-full w-full">
          <path fill="#b817cb" d={PETAL_PATH} />
        </svg>
      </motion.div>

      {/* Wind-affected floating dots - with screen positions for physics */}
      <WindAffectedDot
        className="pointer-events-none absolute top-[20%] right-[15%] h-2 w-2 rounded-full bg-purple-400/50"
        screenPosition={{ x: width * 0.85, y: height * 0.2 }}
        baseY={-15}
        wind={wind}
        delay={0}
        weight={1.2}
      />
      <WindAffectedDot
        className="pointer-events-none absolute bottom-[25%] left-[12%] h-3 w-3 rounded-full bg-purple-300/40"
        screenPosition={{ x: width * 0.12, y: height * 0.75 }}
        baseY={-12}
        wind={wind}
        delay={1}
        weight={1.0}
      />
      <WindAffectedDot
        className="pointer-events-none absolute top-[70%] right-[30%] h-2 w-2 rounded-full bg-purple-400/40"
        screenPosition={{ x: width * 0.7, y: height * 0.7 }}
        baseY={-10}
        wind={wind}
        delay={0.5}
        weight={1.3}
      />
      <WindAffectedDot
        className="pointer-events-none absolute bottom-[40%] left-[25%] h-2.5 w-2.5 rounded-full bg-purple-300/50"
        screenPosition={{ x: width * 0.25, y: height * 0.6 }}
        baseY={-14}
        wind={wind}
        delay={2}
        weight={1.1}
      />
      <WindAffectedDot
        className="pointer-events-none absolute right-[8%] bottom-[30%] h-2 w-2 rounded-full bg-purple-400/40"
        screenPosition={{ x: width * 0.92, y: height * 0.7 }}
        baseY={-18}
        wind={wind}
        delay={1.5}
        weight={1.4}
      />
      <WindAffectedDot
        className="pointer-events-none absolute top-[12%] left-[35%] h-1.5 w-1.5 rounded-full bg-purple-300/60"
        screenPosition={{ x: width * 0.35, y: height * 0.12 }}
        baseY={-8}
        wind={wind}
        delay={0.8}
        weight={1.6}
      />
    </>
  )
}

export default function NotFound() {
  const t = useTranslations()
  const containerRef = useRef<HTMLDivElement>(null)

  // Generate random initial positions (only on client)
  const [isClient, setIsClient] = useState(false)
  const [fanPosition, setFanPosition] = useState<Position>({ x: 150, y: 200 })
  const [fanRotation, setFanRotation] = useState(0)
  const [plugPosition, setPlugPosition] = useState<Position>({ x: 100, y: 500 })
  const [isPluggedIn, setIsPluggedIn] = useState(false)

  // Wall outlet position (bottom left area)
  const wallPosition = useMemo(() => ({ x: 50, y: 550 }), [])

  // Fan outlet position (relative to fan position)
  const fanOutletPosition = useMemo(
    () => ({ x: fanPosition.x, y: fanPosition.y + 55 }),
    [fanPosition]
  )

  // Check if plug is near the fan outlet
  const isNearOutlet = useMemo(() => {
    const distance = Math.sqrt(
      Math.pow(plugPosition.x - fanOutletPosition.x, 2) +
        Math.pow(plugPosition.y - fanOutletPosition.y, 2)
    )
    return distance < CONNECTION_THRESHOLD
  }, [plugPosition, fanOutletPosition])

  // Wind state based on fan
  const wind = useMemo<WindState>(() => {
    if (!isPluggedIn) {
      return {
        isActive: false,
        direction: { x: 0, y: 0 },
        strength: 0,
        sourcePosition: fanPosition,
      }
    }
    // Calculate wind direction based on fan rotation
    const radians = (fanRotation * Math.PI) / 180
    return {
      isActive: true,
      direction: { x: Math.cos(radians), y: Math.sin(radians) },
      strength: 1,
      sourcePosition: fanPosition,
    }
  }, [isPluggedIn, fanRotation, fanPosition])

  // Window size for content wind calculations
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 })

  // Calculate wind effects for content elements (centered on screen)
  const contentCenter = useMemo(
    () => ({ x: windowSize.width / 2, y: windowSize.height / 2 }),
    [windowSize]
  )

  // Different positions for different content elements (vertical stack)
  const numbersEffect = useMemo(
    () => calculateWindEffect(wind, { x: contentCenter.x, y: contentCenter.y - 80 }, 0.7),
    [wind, contentCenter]
  )
  const titleEffect = useMemo(
    () => calculateWindEffect(wind, { x: contentCenter.x, y: contentCenter.y }, 1.0),
    [wind, contentCenter]
  )
  const subtitleEffect = useMemo(
    () => calculateWindEffect(wind, { x: contentCenter.x, y: contentCenter.y + 40 }, 1.3),
    [wind, contentCenter]
  )
  const buttonEffect = useMemo(
    () => calculateWindEffect(wind, { x: contentCenter.x, y: contentCenter.y + 100 }, 0.5),
    [wind, contentCenter]
  )
  const footerEffect = useMemo(
    () => calculateWindEffect(wind, { x: contentCenter.x, y: contentCenter.y + 160 }, 1.8),
    [wind, contentCenter]
  )

  // Initialize random positions on client
  useEffect(() => {
    setIsClient(true)
    if (typeof window !== "undefined") {
      const vw = window.innerWidth
      const vh = window.innerHeight
      // Set window size for wind calculations
      setWindowSize({ width: vw, height: vh })
      // Fan in upper right area
      setFanPosition({
        x: vw * 0.7 + Math.random() * 100,
        y: vh * 0.25 + Math.random() * 100,
      })
      // Plug near bottom
      setPlugPosition({
        x: 80 + Math.random() * 50,
        y: vh - 150 + Math.random() * 50,
      })
    }
  }, [])

  // Handle plug drag end - check for connection
  const handlePlugDragEnd = useCallback(() => {
    if (isNearOutlet) {
      // Snap plug to outlet and connect
      setPlugPosition(fanOutletPosition)
      setIsPluggedIn(true)
    }
  }, [isNearOutlet, fanOutletPosition])

  // Handle plug drag - just update position (disconnect logic is in Plug component)
  const handlePlugDrag = useCallback((pos: Position) => {
    setPlugPosition(pos)
  }, [])

  // Handle explicit disconnect from Plug component
  const handleDisconnect = useCallback(() => {
    setIsPluggedIn(false)
  }, [])

  return (
    <div
      ref={containerRef}
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-b from-purple-100/80 via-purple-50/60 to-white px-6 py-12"
    >
      {/* Full-page animated background */}
      <FullPageFlowerAnimation wind={wind} windowSize={windowSize} />

      {/* Interactive Fan & Plug */}
      {isClient && (
        <>
          <WindLines isOn={isPluggedIn} position={fanPosition} />
          <Fan
            position={fanPosition}
            rotation={fanRotation}
            isOn={isPluggedIn}
            onDrag={setFanPosition}
            onRotate={(delta) => setFanRotation((r) => r + delta)}
          />
          <Plug
            position={plugPosition}
            wallPosition={wallPosition}
            outletPosition={fanOutletPosition}
            isConnected={isPluggedIn}
            isNearOutlet={isNearOutlet}
            onDrag={handlePlugDrag}
            onDragEnd={handlePlugDragEnd}
            onDisconnect={handleDisconnect}
          />
        </>
      )}

      {/* Content overlay */}
      <div className="relative z-10 w-full max-w-2xl px-6 text-center">
        {/* 404 Text - Large and bold, affected by wind */}
        <motion.div
          className="mb-6 flex justify-center gap-2 sm:gap-4"
          animate={{
            x: numbersEffect.x,
            y: numbersEffect.y,
            rotate: numbersEffect.rotate,
          }}
          transition={{ type: "spring", stiffness: 150, damping: 15 }}
        >
          {["4", "0", "4"].map((char, index) => (
            <motion.span
              key={`char-${index}`}
              className="font-primary text-[120px] leading-none font-black text-[#a800b7] sm:text-[180px]"
              initial={{ opacity: 0, y: -50, scale: 0.5 }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
                rotate: numbersEffect.rotate * (index - 1) * 0.3,
              }}
              transition={{
                type: "spring",
                stiffness: 120,
                damping: 10,
                delay: 0.2 + index * 0.1,
              }}
            >
              {char}
            </motion.span>
          ))}
        </motion.div>

        {/* Title - affected by wind */}
        <motion.h1
          className="font-primary mb-3 text-2xl font-bold text-gray-800 sm:text-3xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{
            opacity: 1,
            y: titleEffect.y,
            x: titleEffect.x,
            rotate: titleEffect.rotate,
          }}
          transition={{
            opacity: { delay: 0.6, duration: 0.4 },
            x: { type: "spring", stiffness: 150, damping: 15 },
            y: { type: "spring", stiffness: 150, damping: 15 },
            rotate: { type: "spring", stiffness: 150, damping: 15 },
          }}
        >
          {t("jobPostings.public404.title")}
        </motion.h1>

        {/* Subtitle - affected by wind (lighter, moves more) */}
        <motion.p
          className="font-secondary mx-auto mb-8 max-w-md text-base text-gray-600 sm:text-lg"
          initial={{ opacity: 0, y: 20 }}
          animate={{
            opacity: 1,
            y: subtitleEffect.y,
            x: subtitleEffect.x,
            rotate: subtitleEffect.rotate,
          }}
          transition={{
            opacity: { delay: 0.7, duration: 0.4 },
            x: { type: "spring", stiffness: 120, damping: 12 },
            y: { type: "spring", stiffness: 120, damping: 12 },
            rotate: { type: "spring", stiffness: 120, damping: 12 },
          }}
        >
          {t("jobPostings.public404.subtitle")}
        </motion.p>

        {/* CTA Button - affected by wind (heavier, resists more) */}
        <motion.a
          href="https://crocova.com"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-[#a800b7] px-7 py-3 text-base font-medium text-white hover:bg-[#8a0194]"
          style={{ boxShadow: "none" }}
          initial={{ opacity: 0, y: 20 }}
          animate={{
            opacity: 1,
            y: buttonEffect.y,
            x: buttonEffect.x,
            rotate: buttonEffect.rotate,
          }}
          transition={{
            opacity: { delay: 0.8, duration: 0.4 },
            x: { type: "spring", stiffness: 200, damping: 20 },
            y: { type: "spring", stiffness: 200, damping: 20 },
            rotate: { type: "spring", stiffness: 200, damping: 20 },
          }}
        >
          {t("jobPostings.public404.cta")}
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M14 5l7 7m0 0l-7 7m7-7H3"
            />
          </svg>
        </motion.a>

        {/* Footer text - affected by wind (lightest, drifts most) */}
        <motion.p
          className="font-secondary mt-10 text-sm text-gray-400"
          initial={{ opacity: 0 }}
          animate={{
            opacity: 1,
            y: footerEffect.y,
            x: footerEffect.x,
            rotate: footerEffect.rotate,
          }}
          transition={{
            opacity: { delay: 1, duration: 0.4 },
            x: { type: "spring", stiffness: 100, damping: 10 },
            y: { type: "spring", stiffness: 100, damping: 10 },
            rotate: { type: "spring", stiffness: 100, damping: 10 },
          }}
        >
          {t("jobPostings.public404.footer")}
        </motion.p>
      </div>
    </div>
  )
}
