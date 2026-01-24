// Unified Search - combines dashboard sections and help articles search
export { UnifiedSearchInput } from "./UnifiedSearchInput"
export { UnifiedSearchDropdown } from "./UnifiedSearchDropdown"
export { SectionResultItem, CompactSectionItem } from "./SectionResultItem"

// Hooks
export { useUnifiedSearch } from "./hooks/useUnifiedSearch"
export { useDashboardSections } from "./hooks/useDashboardSections"

// Utils
export { dashboardSectionsConfig } from "./utils/dashboardSectionsConfig"

// Types
export type { UnifiedResult, UseUnifiedSearchReturn } from "./hooks/useUnifiedSearch"
export type {
  SearchableDashboardSection,
  SectionSearchResult,
  UseDashboardSectionsReturn,
} from "./hooks/useDashboardSections"
export type { DashboardSection } from "./utils/dashboardSectionsConfig"
