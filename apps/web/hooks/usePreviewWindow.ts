import { useCallback, useEffect, useRef, useState } from "react"

import type { PreviewWindowState } from "@/components/ui-v3/molecules/browser-frame"

import { useMotionWindowAnimations } from "./useMotionWindowAnimations"

export type AnimationState = "idle" | "minimizing" | "maximizing" | "restoring" | "closing"

// Types for the animation execution helper
type AnimationFn = (el: HTMLDivElement) => { finished: Promise<void> }

interface ExecuteAnimationParams {
  windowRef: React.RefObject<HTMLDivElement | null>
  isMountedRef: React.RefObject<boolean>
  animationFn: AnimationFn
  animationState: AnimationState
  successState: PreviewWindowState
  setAnimationState: (state: AnimationState) => void
  setPreviewWindowState: (state: PreviewWindowState) => void
}

/**
 * Execute a window animation with proper state management and cleanup.
 * Handles try-catch and mounted checks to reduce complexity in individual handlers.
 */
async function executeWindowAnimation({
  windowRef,
  isMountedRef,
  animationFn,
  animationState,
  successState,
  setAnimationState,
  setPreviewWindowState,
}: ExecuteAnimationParams): Promise<void> {
  if (!windowRef.current) return

  setAnimationState(animationState)
  try {
    await animationFn(windowRef.current).finished
    if (isMountedRef.current) {
      setPreviewWindowState(successState)
      setAnimationState("idle")
    }
  } catch {
    // Animation was cancelled or component unmounted
    if (isMountedRef.current) {
      setAnimationState("idle")
    }
  }
}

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
    await executeWindowAnimation({
      windowRef,
      isMountedRef,
      animationFn: motionAnimations.closeWindow,
      animationState: "closing",
      successState: "closed",
      setAnimationState,
      setPreviewWindowState,
    })
  }, [motionAnimations])

  /**
   * Minimize the preview window with spring physics genie animation
   * Triggers minimizing animation with 3D perspective, then sets state to "minimized"
   */
  const handleWindowMinimize = useCallback(async () => {
    await executeWindowAnimation({
      windowRef,
      isMountedRef,
      animationFn: motionAnimations.minimizeWindow,
      animationState: "minimizing",
      successState: "minimized",
      setAnimationState,
      setPreviewWindowState,
    })
  }, [motionAnimations])

  /**
   * Maximize the preview window or restore from fullscreen with spring physics
   * If already fullscreen, restores to normal state
   * If normal, expands to fullscreen with subtle zoom + settle
   */
  const handleWindowMaximize = useCallback(async () => {
    const isFullscreen = previewWindowState === "fullscreen"
    await executeWindowAnimation({
      windowRef,
      isMountedRef,
      animationFn: motionAnimations.maximizeWindow,
      animationState: isFullscreen ? "restoring" : "maximizing",
      successState: isFullscreen ? "normal" : "fullscreen",
      setAnimationState,
      setPreviewWindowState,
    })
  }, [previewWindowState, motionAnimations])

  /**
   * Restore the preview window to normal state with spring physics
   * Used when restoring from minimized or closed states
   * Minimized: Shows spring bounce + overshoot animation from dock
   * Closed: Shows opening animation with scale + fade
   */
  const handleWindowRestore = useCallback(async () => {
    // Determine animation function based on current state
    function getAnimationFn() {
      if (previewWindowState === "minimized") return motionAnimations.restoreWindow
      if (previewWindowState === "closed") return motionAnimations.openWindow
      return null
    }
    const animationFn = getAnimationFn()

    if (!animationFn) return

    await executeWindowAnimation({
      windowRef,
      isMountedRef,
      animationFn,
      animationState: "restoring",
      successState: "normal",
      setAnimationState,
      setPreviewWindowState,
    })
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
