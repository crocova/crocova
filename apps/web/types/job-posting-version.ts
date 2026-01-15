// Job Posting Version Types

export type JobPostingVersionChangeType = "UPDATE" | "PUBLISH" | "CLOSE" | "DRAFT"

export interface JobPostingVersionListItem {
  id: string
  versionNumber: number
  changeType: JobPostingVersionChangeType
  changeSummary?: string | null
  userId?: string | null
  userName?: string | null
  status: "DRAFT" | "PUBLISHED" | "CLOSED"
  title: string
  createdAt: string
}
