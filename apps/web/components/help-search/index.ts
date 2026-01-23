// Components
export { HelpSearchModal } from "./HelpSearchModal"
export { HelpSearchDropdown, buildNavigationItems } from "./HelpSearchDropdown"
export { HelpSearchProvider, useHelpSearchModal } from "./HelpSearchProvider"
export { DashboardHelpWidget } from "./DashboardHelpWidget"
export { SearchResultItem, CompactResultItem } from "./SearchResultItem"

// Hooks
export { useHelpSearch, useRecentSearches } from "./hooks/useHelpSearch"
export { useHelpSearchIndex } from "./hooks/useHelpSearchIndex"
export { useContextualHelp } from "./hooks/useContextualHelp"

// Utils
export { buildSearchIndex, popularArticlePaths } from "./utils/buildSearchIndex"
export type { SearchableArticle } from "./utils/buildSearchIndex"
export { getContextualHelpForRoute, isDashboardRoute } from "./utils/routeToHelpMapping"
export type { ContextualHelpLink } from "./utils/routeToHelpMapping"
