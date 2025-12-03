import { useCallback, useEffect, useRef, useState, type RefObject } from "react"

export interface UseResizablePanelOptions {
  storageKey: string
  defaultWidth?: number
  minWidth?: number
  maxWidth?: number
  snapZone?: number
}

export interface UseResizablePanelReturn {
  // State
  previewWidth: number
  collapsedPanel: "none" | "preview" | "form"
  isDragging: boolean
  isInSnapZone: boolean

  // Refs
  containerRef: RefObject<HTMLDivElement | null>

  // Handlers
  handleMouseDown: (e: React.MouseEvent) => void
  saveState: (width: number, collapsed: "none" | "preview" | "form") => void
  expandPanel: (panel: "preview" | "form") => void
  snapToRight: () => void
}

/**
 * Custom hook for managing resizable split-panel layouts with drag, snap, and collapse functionality.
 *
 * Features:
 * - 5-zone drag system with snap thresholds
 * - Panel collapse when dragged beyond min/max widths
 * - LocalStorage persistence
 * - Snap zones at 33% and 67% with visual feedback
 *
 * @param options - Configuration options
 * @param options.storageKey - LocalStorage key for persisting panel state
 * @param options.defaultWidth - Initial preview width percentage (default: 45)
 * @param options.minWidth - Minimum preview width before collapse (default: 25)
 * @param options.maxWidth - Maximum preview width before form collapse (default: 75)
 * @param options.snapZone - Size of snap zone in percentage (default: 8)
 *
 * @returns Hook state and handlers for resizable panel functionality
 *
 * @example
 * ```tsx
 * const resizable = useResizablePanel({
 *   storageKey: "my-panel-width",
 *   defaultWidth: 45
 * })
 *
 * <div ref={resizable.containerRef}>
 *   <div style={{ width: `${100 - resizable.previewWidth}%` }}>Form</div>
 *   <div onMouseDown={resizable.handleMouseDown}>Drag Handle</div>
 *   <div style={{ width: `${resizable.previewWidth}%` }}>Preview</div>
 * </div>
 * ```
 */
export function useResizablePanel({
  storageKey,
  defaultWidth = 45,
  minWidth = 25,
  maxWidth = 75,
  snapZone = 8,
}: UseResizablePanelOptions): UseResizablePanelReturn {
  // Constants derived from options
  const SNAP_THRESHOLD_LOW = minWidth + snapZone // 33% by default
  const SNAP_THRESHOLD_HIGH = maxWidth - snapZone // 67% by default

  // State
  const [previewWidth, setPreviewWidth] = useState(defaultWidth)
  const [collapsedPanel, setCollapsedPanel] = useState<"none" | "preview" | "form">("none")
  const [isDragging, setIsDragging] = useState(false)
  const [isInSnapZone, setIsInSnapZone] = useState(false)

  // Refs
  const containerRef = useRef<HTMLDivElement>(null)

  // Load saved state from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(storageKey)
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        setPreviewWidth(parsed.width ?? defaultWidth)

        // Handle migration from old boolean format to new string format
        if (typeof parsed.collapsed === "boolean") {
          setCollapsedPanel(parsed.collapsed ? "preview" : "none")
        } else {
          setCollapsedPanel(parsed.collapsed ?? "none")
        }
      } catch (error) {
        console.error("Failed to parse saved panel state:", error)
      }
    }
  }, [storageKey, defaultWidth])

  // Save state to localStorage
  const saveState = useCallback(
    (width: number, collapsed: "none" | "preview" | "form") => {
      localStorage.setItem(storageKey, JSON.stringify({ width, collapsed }))
    },
    [storageKey]
  )

  // Handle drag start
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  // Handle dragging with 5-zone logic
  useEffect(() => {
    if (!isDragging) return

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return

      const containerRect = containerRef.current.getBoundingClientRect()
      // Calculate new width as percentage (from right edge)
      const newWidth = ((containerRect.right - e.clientX) / containerRect.width) * 100

      /**
       * 5-Zone Resize Logic:
       * Zone 1 (< minWidth): Collapse preview panel
       * Zone 2 (minWidth to SNAP_THRESHOLD_LOW): Snap to 33%
       * Zone 3 (SNAP_THRESHOLD_LOW to SNAP_THRESHOLD_HIGH): Free resize
       * Zone 4 (SNAP_THRESHOLD_HIGH to maxWidth): Snap to 67%
       * Zone 5 (> maxWidth): Collapse form panel
       */

      // Zone 1: Collapse preview (< 25%)
      if (newWidth < minWidth) {
        setCollapsedPanel("preview")
        setIsDragging(false)
        setIsInSnapZone(false)
        saveState(defaultWidth, "preview")
      }
      // Zone 5: Collapse form (> 75%)
      else if (newWidth > maxWidth) {
        setCollapsedPanel("form")
        setIsDragging(false)
        setIsInSnapZone(false)
        saveState(defaultWidth, "form")
      }
      // Zone 2: Snap to 33% (25-33%)
      else if (newWidth < SNAP_THRESHOLD_LOW) {
        setPreviewWidth(SNAP_THRESHOLD_LOW)
        setCollapsedPanel("none")
        setIsInSnapZone(true)
        saveState(SNAP_THRESHOLD_LOW, "none")
      }
      // Zone 4: Snap to 67% (67-75%)
      else if (newWidth > SNAP_THRESHOLD_HIGH) {
        setPreviewWidth(SNAP_THRESHOLD_HIGH)
        setCollapsedPanel("none")
        setIsInSnapZone(true)
        saveState(SNAP_THRESHOLD_HIGH, "none")
      }
      // Zone 3: Normal resize (33-67%)
      else {
        setPreviewWidth(newWidth)
        setCollapsedPanel("none")
        setIsInSnapZone(false)
        saveState(newWidth, "none")
      }
    }

    const handleMouseUp = () => {
      setIsDragging(false)
      setIsInSnapZone(false)
    }

    document.addEventListener("mousemove", handleMouseMove)
    document.addEventListener("mouseup", handleMouseUp)

    return () => {
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("mouseup", handleMouseUp)
    }
  }, [
    isDragging,
    minWidth,
    maxWidth,
    SNAP_THRESHOLD_LOW,
    SNAP_THRESHOLD_HIGH,
    defaultWidth,
    saveState,
  ])

  // Expand collapsed panel - expands to snap position for that side
  const expandPanel = useCallback(
    (fromPanel: "preview" | "form") => {
      setCollapsedPanel("none")
      const targetWidth = fromPanel === "preview" ? SNAP_THRESHOLD_LOW : SNAP_THRESHOLD_HIGH
      setPreviewWidth(targetWidth)
      saveState(targetWidth, "none")
    },
    [SNAP_THRESHOLD_LOW, SNAP_THRESHOLD_HIGH, saveState]
  )

  // Snap to right position (preview gets more space - 67%)
  const snapToRight = useCallback(() => {
    setPreviewWidth(SNAP_THRESHOLD_HIGH)
    setCollapsedPanel("none")
    saveState(SNAP_THRESHOLD_HIGH, "none")
  }, [SNAP_THRESHOLD_HIGH, saveState])

  return {
    // State
    previewWidth,
    collapsedPanel,
    isDragging,
    isInSnapZone,

    // Refs
    containerRef,

    // Handlers
    handleMouseDown,
    saveState,
    expandPanel,
    snapToRight,
  }
}
