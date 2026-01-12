// Career Page Version Types

export type CareerPageVersionChangeType = "UPDATE" | "PUBLISH" | "UNPUBLISH"

export interface CareerPageVersionListItem {
  id: string
  versionNumber: number
  changeType: CareerPageVersionChangeType
  changeSummary?: string
  userId?: string
  userName?: string
  status: "DRAFT" | "PUBLISHED"
  createdAt: string
}
