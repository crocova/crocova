import { act, renderHook } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { NotificationProvider, useNotificationContext } from "@/contexts/notification"

import { useNotification } from "../use-notification"

// Wrapper component that provides the NotificationContext
const wrapper = ({ children }: { readonly children: React.ReactNode }) => (
  <NotificationProvider>{children}</NotificationProvider>
)

// Helper to test both hooks together in the same provider
function useTestHooks() {
  const notify = useNotification()
  const context = useNotificationContext()
  return { notify, context }
}

describe("useNotification", () => {
  describe("notification methods", () => {
    it("shows success notification", () => {
      const { result } = renderHook(() => useTestHooks(), { wrapper })

      act(() => {
        result.current.notify.success("Success message")
      })

      expect(result.current.context.notifications).toHaveLength(1)
      expect(result.current.context.notifications[0].type).toBe("success")
      expect(result.current.context.notifications[0].message).toBe("Success message")
    })

    it("shows error notification", () => {
      const { result } = renderHook(() => useTestHooks(), { wrapper })

      act(() => {
        result.current.notify.error("Error message")
      })

      expect(result.current.context.notifications).toHaveLength(1)
      expect(result.current.context.notifications[0].type).toBe("error")
      expect(result.current.context.notifications[0].message).toBe("Error message")
    })

    it("shows warning notification", () => {
      const { result } = renderHook(() => useTestHooks(), { wrapper })

      act(() => {
        result.current.notify.warning("Warning message")
      })

      expect(result.current.context.notifications).toHaveLength(1)
      expect(result.current.context.notifications[0].type).toBe("warning")
      expect(result.current.context.notifications[0].message).toBe("Warning message")
    })

    it("shows info notification", () => {
      const { result } = renderHook(() => useTestHooks(), { wrapper })

      act(() => {
        result.current.notify.info("Info message")
      })

      expect(result.current.context.notifications).toHaveLength(1)
      expect(result.current.context.notifications[0].type).toBe("info")
      expect(result.current.context.notifications[0].message).toBe("Info message")
    })
  })

  describe("custom duration", () => {
    it("accepts custom duration for notifications", () => {
      const { result } = renderHook(() => useTestHooks(), { wrapper })

      act(() => {
        result.current.notify.success("Custom duration", 10000)
      })

      expect(result.current.context.notifications[0].duration).toBe(10000)
    })

    it("uses default duration when not specified", () => {
      const { result } = renderHook(() => useTestHooks(), { wrapper })

      act(() => {
        result.current.notify.success("Default duration")
      })

      // Success default is 4000ms
      expect(result.current.context.notifications[0].duration).toBe(4000)
    })

    it("uses different defaults per notification type", () => {
      const { result } = renderHook(() => useTestHooks(), { wrapper })

      act(() => {
        result.current.notify.success("Success")
        result.current.notify.error("Error")
        result.current.notify.warning("Warning")
        result.current.notify.info("Info")
      })

      // Notifications are in reverse order (newest first)
      const notifications = result.current.context.notifications
      expect(notifications.find((n) => n.type === "success")?.duration).toBe(4000)
      expect(notifications.find((n) => n.type === "error")?.duration).toBe(6000)
      expect(notifications.find((n) => n.type === "warning")?.duration).toBe(5000)
      expect(notifications.find((n) => n.type === "info")?.duration).toBe(4000)
    })
  })

  describe("dismiss", () => {
    it("dismisses a specific notification", () => {
      const { result } = renderHook(() => useTestHooks(), { wrapper })

      act(() => {
        result.current.notify.success("First")
        result.current.notify.success("Second")
      })

      const firstNotification = result.current.context.notifications.find(
        (n) => n.message === "First"
      )

      act(() => {
        result.current.notify.dismiss(firstNotification!.id)
      })

      expect(result.current.context.notifications).toHaveLength(1)
      expect(result.current.context.notifications[0].message).toBe("Second")
    })

    it("does nothing for non-existent notification ID", () => {
      const { result } = renderHook(() => useTestHooks(), { wrapper })

      act(() => {
        result.current.notify.success("Existing")
      })

      act(() => {
        result.current.notify.dismiss("non-existent-id")
      })

      expect(result.current.context.notifications).toHaveLength(1)
    })
  })

  describe("clearAll", () => {
    it("clears all notifications", () => {
      const { result } = renderHook(() => useTestHooks(), { wrapper })

      act(() => {
        result.current.notify.success("First")
        result.current.notify.error("Second")
        result.current.notify.warning("Third")
      })

      expect(result.current.context.notifications).toHaveLength(3)

      act(() => {
        result.current.notify.clearAll()
      })

      expect(result.current.context.notifications).toHaveLength(0)
    })
  })

  describe("hook stability", () => {
    it("returns stable function references", () => {
      const { result, rerender } = renderHook(() => useNotification(), { wrapper })

      const { success, error, warning, info, dismiss, clearAll } = result.current

      rerender()

      expect(result.current.success).toBe(success)
      expect(result.current.error).toBe(error)
      expect(result.current.warning).toBe(warning)
      expect(result.current.info).toBe(info)
      expect(result.current.dismiss).toBe(dismiss)
      expect(result.current.clearAll).toBe(clearAll)
    })
  })

  describe("error handling", () => {
    it("throws when used outside NotificationProvider", () => {
      expect(() => {
        renderHook(() => useNotification())
      }).toThrow("useNotificationContext must be used within NotificationProvider")
    })
  })
})
