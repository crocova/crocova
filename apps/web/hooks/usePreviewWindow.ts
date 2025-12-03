import { useCallback, useEffect, useRef, useState } from "react"

import type { PreviewWindowState } from "@/components/ui-v3/molecules/browser-frame"

import { useMotionWindowAnimations } from "./useMotionWindowAnimations"

export type AnimationState = "idle" | "minimizing" | "maximizing" | "restoring" | "closing"

export interface UsePreviewWindowReturn {
  // State
  previewWindowState: PreviewWindowState
  animationState: AnimationState

  // Handlers
  handleWindowClose: () => void
  handleWindowMinimize: () => void
  handleWindowMaximize: () => void
  handleWindowRestore: () => void

  // Ref for animation target
  windowRef: React.RefObject<HTMLDivElement | null>
}

/**
 * Custom hook for managing macOS-style preview window states and animations.
 *
 * Features:
 * - Window state management (normal, minimized, closed, fullscreen)
 * - Animation state orchestration with proper timing
 * - Smooth transitions between states
 *
 * @returns Hook state and handlers for window control functionality
 *
 * @example
 * ```tsx
 * const window = usePreviewWindow()
 *
 * <BrowserFrame
 *   windowState={window.previewWindowState}
 *   onClose={window.handleWindowClose}
 *   onMinimize={window.handleWindowMinimize}
 *   onMaximize={window.handleWindowMaximize}
 * >
 *   <PreviewContent />
 * </BrowserFrame>
 *
 * {window.previewWindowState === "minimized" && (
 *   <PreviewDock onRestore={window.handleWindowRestore} />
 * )}
 * ```
 */
export function usePreviewWindow(): UsePreviewWindowReturn {
  // State
  const [previewWindowState, setPreviewWindowState] = useState<PreviewWindowState>("normal")
  const [animationState, setAnimationState] = useState<AnimationState>("idle")
  const windowRef = useRef<HTMLDivElement>(null)
  const isMountedRef = useRef(true)

  // Cleanup mounted ref on unmount
  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
    }
  }, [])

  // Motion One animations
  const motionAnimations = useMotionWindowAnimations()

  // Window control handlers - sequence animation THEN state change

  /**
   * Close the preview window with spring physics animation
   * Triggers closing animation, then sets state to "closed" after completion
   */
  const handleWindowClose = useCallback(async () => {
    if (!windowRef.current) return

    setAnimationState("closing")
    try {
      await motionAnimations.closeWindow(windowRef.current).finished
      if (isMountedRef.current) {
        setPreviewWindowState("closed")
        setAnimationState("idle")
      }
    } catch {
      // Animation was cancelled or component unmounted
      if (isMountedRef.current) {
        setAnimationState("idle")
      }
    }
  }, [motionAnimations])

  /**
   * Minimize the preview window with spring physics genie animation
   * Triggers minimizing animation with 3D perspective, then sets state to "minimized"
   */
  const handleWindowMinimize = useCallback(async () => {
    if (!windowRef.current) return

    setAnimationState("minimizing")
    try {
      await motionAnimations.minimizeWindow(windowRef.current).finished
      if (isMountedRef.current) {
        setPreviewWindowState("minimized")
        setAnimationState("idle")
      }
    } catch {
      // Animation was cancelled or component unmounted
      if (isMountedRef.current) {
        setAnimationState("idle")
      }
    }
  }, [motionAnimations])

  /**
   * Maximize the preview window or restore from fullscreen with spring physics
   * If already fullscreen, restores to normal state
   * If normal, expands to fullscreen with subtle zoom + settle
   */
  const handleWindowMaximize = useCallback(async () => {
    if (!windowRef.current) return

    if (previewWindowState === "fullscreen") {
      // Restore from fullscreen
      setAnimationState("restoring")
      try {
        await motionAnimations.maximizeWindow(windowRef.current).finished
        if (isMountedRef.current) {
          setPreviewWindowState("normal")
          setAnimationState("idle")
        }
      } catch {
        if (isMountedRef.current) {
          setAnimationState("idle")
        }
      }
    } else {
      // Go to fullscreen
      setAnimationState("maximizing")
      try {
        await motionAnimations.maximizeWindow(windowRef.current).finished
        if (isMountedRef.current) {
          setPreviewWindowState("fullscreen")
          setAnimationState("idle")
        }
      } catch {
        if (isMountedRef.current) {
          setAnimationState("idle")
        }
      }
    }
  }, [previewWindowState, motionAnimations])

  /**
   * Restore the preview window to normal state with spring physics
   * Used when restoring from minimized or closed states
   * Minimized: Shows spring bounce + overshoot animation from dock
   * Closed: Shows opening animation with scale + fade
   */
  const handleWindowRestore = useCallback(async () => {
    if (!windowRef.current) return

    if (previewWindowState === "minimized") {
      setAnimationState("restoring")
      try {
        await motionAnimations.restoreWindow(windowRef.current).finished
        if (isMountedRef.current) {
          setPreviewWindowState("normal")
          setAnimationState("idle")
        }
      } catch {
        if (isMountedRef.current) {
          setAnimationState("idle")
        }
      }
    } else if (previewWindowState === "closed") {
      // Animate opening from closed state
      setAnimationState("restoring")
      try {
        await motionAnimations.openWindow(windowRef.current).finished
        if (isMountedRef.current) {
          setPreviewWindowState("normal")
          setAnimationState("idle")
        }
      } catch {
        if (isMountedRef.current) {
          setAnimationState("idle")
        }
      }
    }
  }, [previewWindowState, motionAnimations])

  return {
    // State
    previewWindowState,
    animationState,

    // Handlers
    handleWindowClose,
    handleWindowMinimize,
    handleWindowMaximize,
    handleWindowRestore,

    // Ref for animation target
    windowRef,
  }
}
