"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"

import { cn } from "@/lib/utils"

import { HelpCircleIcon } from "./icons"

interface HelpTooltipProps {
  readonly content: string
  readonly size?: "xs" | "sm"
}

const VIEWPORT_PADDING = 12 // Minimum padding from viewport edges
const TOOLTIP_MAX_WIDTH = 256 // max-w-xs = 20rem = 320px, but we estimate smaller for safety

export function HelpTooltip({ content, size = "xs" }: HelpTooltipProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [position, setPosition] = useState({ top: 0, left: 0, arrowLeft: "50%" })
  const triggerRef = useRef<HTMLButtonElement>(null)
  const tooltipRef = useRef<HTMLDivElement>(null)
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  const calculatePosition = useCallback(() => {
    if (!triggerRef.current) return

    const triggerRect = triggerRef.current.getBoundingClientRect()
    const viewportWidth = window.innerWidth
    const triggerCenterX = triggerRect.left + triggerRect.width / 2

    // Get actual tooltip width if available, otherwise estimate
    const tooltipWidth = tooltipRef.current?.offsetWidth || TOOLTIP_MAX_WIDTH

    // Calculate ideal centered position
    let left = triggerCenterX
    let arrowLeft = "50%"

    // Calculate where tooltip edges would be if centered
    const tooltipLeft = triggerCenterX - tooltipWidth / 2
    const tooltipRight = triggerCenterX + tooltipWidth / 2

    // Adjust if overflowing left edge
    if (tooltipLeft < VIEWPORT_PADDING) {
      left = VIEWPORT_PADDING + tooltipWidth / 2
      // Arrow should point to the trigger center
      const arrowOffset = triggerCenterX - VIEWPORT_PADDING
      arrowLeft = `${Math.max(12, Math.min(arrowOffset, tooltipWidth - 12))}px`
    }
    // Adjust if overflowing right edge
    else if (tooltipRight > viewportWidth - VIEWPORT_PADDING) {
      left = viewportWidth - VIEWPORT_PADDING - tooltipWidth / 2
      // Arrow should point to the trigger center
      const arrowOffset = triggerCenterX - (viewportWidth - VIEWPORT_PADDING - tooltipWidth)
      arrowLeft = `${Math.max(12, Math.min(arrowOffset, tooltipWidth - 12))}px`
    }

    setPosition({
      top: triggerRect.bottom + 8,
      left,
      arrowLeft,
    })
  }, [])

  const handleMouseEnter = () => {
    setIsOpen(true)
    // Calculate position immediately, then recalculate after render to get actual tooltip width
    calculatePosition()
    requestAnimationFrame(calculatePosition)
  }

  // Recalculate position when tooltip mounts to get accurate width
  useEffect(() => {
    if (isOpen && tooltipRef.current) {
      calculatePosition()
    }
  }, [isOpen, calculatePosition])

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={() => setIsOpen(false)}
        onFocus={handleMouseEnter}
        onBlur={() => setIsOpen(false)}
        className="inline-flex cursor-help focus:outline-none"
        aria-label="Help"
      >
        <HelpCircleIcon
          size={size}
          className="text-gray-400 transition-colors hover:text-gray-600"
        />
      </button>

      {isOpen &&
        isMounted &&
        createPortal(
          <div
            ref={tooltipRef}
            style={{ top: position.top, left: position.left }}
            className={cn(
              "fixed z-50 -translate-x-1/2 rounded-sm",
              "bg-gray-900 px-3 py-2 text-xs text-white shadow-lg",
              "max-w-xs",
              "animate-in fade-in zoom-in-95 duration-150"
            )}
          >
            {content}
            {/* Arrow - position adjusts based on tooltip alignment */}
            <div
              style={{ left: position.arrowLeft }}
              className="absolute -top-1 h-2 w-2 -translate-x-1/2 rotate-45 bg-gray-900"
            />
          </div>,
          document.body
        )}
    </>
  )
}
