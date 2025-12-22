import type { StatusConfig } from "../../molecules/editor-status-badge"

// Re-export StatusConfig for convenience
export type { StatusConfig }

// Common status values across all entities
export type EditorStatus =
  // Job Posting statuses
  | "PUBLISHED"
  | "DRAFT"
  | "CLOSED"
  // Journey statuses
  | "ACTIVE"
  | "PAUSED"
  | "ARCHIVED"

// ============================================
// BUTTON CONFIGURATION
// ============================================

// Link action configuration (Copy Link, Open Link)
export interface LinkAction {
  readonly label: string
  readonly onClick: () => void
  readonly disabled?: boolean
  readonly title?: string
}

// Standard button configuration
export interface ButtonAction {
  readonly label: string
  readonly loadingLabel?: string
  readonly onClick: () => void
  readonly disabled?: boolean
  readonly isLoading?: boolean
  readonly variant?: "default" | "outline" | "ghost"
  readonly className?: string
  readonly showChevron?: boolean
}

// ============================================
// MAIN PROPS
// ============================================

export interface EditorHeaderProps {
  // Required content
  readonly title: string
  readonly subtitle?: string

  // Status badge (optional - only shown in edit mode typically)
  readonly status?: {
    readonly value: EditorStatus
    readonly config: StatusConfig
  }

  // ============================================
  // BUTTON CONFIGURATION (in order of appearance)
  // ============================================

  // 1. Link Actions (optional - only for job postings)
  readonly copyLinkAction?: LinkAction
  readonly openLinkAction?: LinkAction

  // 2. Cancel Action (always required)
  readonly cancelAction: ButtonAction

  // 3. Danger/Warning Action (optional - Close Position, Archive, Pause)
  readonly dangerAction?: ButtonAction

  // 4. Save Action (optional - Save Draft, Save Changes)
  readonly saveAction?: ButtonAction

  // 5. Primary Action (optional - Publish, Activate, Republish, Restore)
  readonly primaryAction?: ButtonAction

  // ============================================
  // LAYOUT OPTIONS
  // ============================================

  // Positioning - if true, uses sidebar context for dynamic positioning
  readonly sidebarAware?: boolean

  // Heading customization
  readonly headingSize?: "lg" | "xl"

  // Optional className for customization
  readonly className?: string
}
