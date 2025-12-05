"use client"

import { useEffect, useRef } from "react"

import { useSidebar } from "@/contexts/sidebar"

/**
 * Auto-collapse sidebar hook.
 * Use with onTransitionEnd for event-driven sequencing (no delays).
 *
 * @param trigger - When true, collapses the sidebar. Defaults to true for immediate collapse.
 */
export function useAutoCollapseSidebar(trigger: boolean = true) {
  const { collapseSidebar } = useSidebar()
  const hasCollapsed = useRef(false)

  useEffect(() => {
    if (trigger && !hasCollapsed.current) {
      hasCollapsed.current = true
      collapseSidebar()
    }
  }, [trigger, collapseSidebar])
}
