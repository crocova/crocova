"use client"

import { useCallback, useEffect, useState } from "react"

import type { JobQuestionGroupWithCreatorDto } from "@crocova/types"

import { useOrganization } from "@/contexts/organization"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { QuestionGroupReferenceFormState, QuestionItemPreview } from "@/types/job-posting"

import { Button } from "../atoms/button"
import { Checkbox } from "../atoms/checkbox"
import { ChevronDownIcon, ChevronUpIcon, LayersIcon, SearchIcon } from "../atoms/icons"
import { Input } from "../atoms/input"
import { SkeletonBox } from "./loading-skeleton"
import { Modal, ModalFooter } from "./modal"

interface JobQuestionGroupPickerModalProps {
  readonly isOpen: boolean
  readonly onClose: () => void
  // Changed from onImport (copying questions) to onImportReferences (creating references)
  // References auto-update when the source question group is modified
  readonly onImportReferences: (references: QuestionGroupReferenceFormState[]) => void
  // Current order offset for new references (so they're added at the end)
  readonly currentMaxOrder?: number
}

interface QuestionItem {
  readonly id: string
  readonly type: string
  readonly label: string
  readonly placeholder?: string
  readonly required: boolean
  readonly options?: Array<{ id: string; label: string; value: string; order?: number }>
  readonly order?: number
}

export function JobQuestionGroupPickerModal({
  isOpen,
  onClose,
  onImportReferences,
  currentMaxOrder = 0,
}: JobQuestionGroupPickerModalProps) {
  const t = useTranslations()
  const notify = useNotification()
  const { currentOrganization } = useOrganization()

  const [groups, setGroups] = useState<JobQuestionGroupWithCreatorDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedGroupIds, setSelectedGroupIds] = useState<Set<string>>(new Set())
  const [expandedGroupIds, setExpandedGroupIds] = useState<Set<string>>(new Set())

  // Fetch groups when modal opens
  const fetchGroups = useCallback(async () => {
    if (!currentOrganization || !isOpen) return

    try {
      setIsLoading(true)
      const response = await apiClient.getJobQuestionGroups(currentOrganization.id, {
        limit: 100,
        sortBy: "name",
        sortOrder: "asc",
      })
      setGroups(response.data)
    } catch (error) {
      console.error("Failed to fetch question groups:", error)
      notify.error(t("jobQuestions.notifications.fetchFailed"))
    } finally {
      setIsLoading(false)
    }
  }, [currentOrganization, isOpen, notify, t])

  useEffect(() => {
    if (isOpen) {
      fetchGroups()
      setSelectedGroupIds(new Set())
      setExpandedGroupIds(new Set())
      setSearchQuery("")
    }
  }, [isOpen, fetchGroups])

  // Filter groups by search query
  const filteredGroups = groups.filter(
    (group) =>
      group.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      group.description?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Toggle group selection
  const toggleGroupSelection = (groupId: string) => {
    setSelectedGroupIds((prev) => {
      const next = new Set(prev)
      if (next.has(groupId)) {
        next.delete(groupId)
      } else {
        next.add(groupId)
      }
      return next
    })
  }

  // Toggle group expansion
  const toggleGroupExpansion = (groupId: string) => {
    setExpandedGroupIds((prev) => {
      const next = new Set(prev)
      if (next.has(groupId)) {
        next.delete(groupId)
      } else {
        next.add(groupId)
      }
      return next
    })
  }

  // Calculate total questions from selected groups
  const totalSelectedQuestions = Array.from(selectedGroupIds).reduce((total, groupId) => {
    const group = groups.find((g) => g.id === groupId)
    return total + (group?.questionCount ?? 0)
  }, 0)

  // Helper to render groups list content
  function renderGroupsContent() {
    if (isLoading) {
      return (
        <div className="space-y-3 p-4">
          <SkeletonBox className="h-16 w-full rounded-sm" />
          <SkeletonBox className="h-16 w-full rounded-sm" />
          <SkeletonBox className="h-16 w-full rounded-sm" />
        </div>
      )
    }

    if (filteredGroups.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <LayersIcon size="lg" className="mb-3 text-gray-300" />
          <p className="text-sm text-gray-500">
            {searchQuery ? t("jobQuestions.picker.noResults") : t("jobQuestions.picker.noGroups")}
          </p>
        </div>
      )
    }

    return (
      <div className="divide-y divide-gray-100">
        {filteredGroups.map((group) => {
          const isSelected = selectedGroupIds.has(group.id)
          const isExpanded = expandedGroupIds.has(group.id)
          const questions = (group.questions || []) as QuestionItem[]

          return (
            <div
              key={group.id}
              className={cn("transition-colors", isSelected && "bg-purple-50/50")}
            >
              <div className="flex items-center gap-3 p-4">
                <Checkbox
                  checked={isSelected}
                  onCheckedChange={() => toggleGroupSelection(group.id)}
                  aria-label={t("jobQuestions.picker.selectGroup", { name: group.name })}
                />

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900">{group.name}</span>
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                      {t("jobQuestions.questionsCount", { count: group.questionCount })}
                    </span>
                  </div>
                  {group.description && (
                    <p className="mt-0.5 truncate text-sm text-gray-500">{group.description}</p>
                  )}
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleGroupExpansion(group.id)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  {isExpanded ? <ChevronUpIcon size="xs" /> : <ChevronDownIcon size="xs" />}
                </Button>
              </div>

              {/* Expanded preview */}
              {isExpanded && questions.length > 0 && (
                <div className="border-t border-gray-100 bg-gray-50/50 px-4 py-3">
                  <p className="mb-2 text-xs font-medium text-gray-500">
                    {t("jobQuestions.picker.questionsPreview")}
                  </p>
                  <div className="space-y-1.5">
                    {questions.map((question, idx) => (
                      <div key={question.id || idx} className="flex items-center gap-2 text-sm">
                        <span className="w-5 text-center text-xs text-gray-400">{idx + 1}.</span>
                        <span className="flex-1 truncate text-gray-700">{question.label}</span>
                        <span className="text-xs text-gray-400">
                          {t(`jobQuestions.types.${question.type.toLowerCase()}`)}
                        </span>
                        {question.required && (
                          <span className="text-xs text-purple-600">
                            {t("jobQuestions.required")}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    )
  }

  // Handle import - now creates references instead of copying questions
  const handleImport = () => {
    if (selectedGroupIds.size === 0) return

    // Create references for selected groups
    // References point to groups and auto-update when groups change
    const references: QuestionGroupReferenceFormState[] = []
    let order = currentMaxOrder

    for (const groupId of selectedGroupIds) {
      const group = groups.find((g) => g.id === groupId)
      if (group) {
        order += 1
        // Include questions for preview purposes
        const questions: QuestionItemPreview[] = ((group.questions || []) as QuestionItem[]).map(
          (q) => ({
            id: q.id,
            type: q.type,
            label: q.label,
            placeholder: q.placeholder,
            required: q.required,
            options: q.options?.map((opt) => ({
              id: opt.id,
              label: opt.label,
              value: opt.value,
            })),
          })
        )

        references.push({
          id: `ref-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
          questionGroupId: group.id,
          questionGroupName: group.name,
          questionGroupDescription: group.description,
          questionCount: group.questionCount,
          order,
          questions,
        })
      }
    }

    onImportReferences(references)
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t("jobQuestions.picker.title")} size="lg">
      <div className="space-y-4">
        {/* Search */}
        <div className="relative">
          <SearchIcon
            size="sm"
            className="absolute top-1/2 left-3 -translate-y-1/2 text-gray-400"
          />
          <Input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("jobQuestions.picker.searchPlaceholder")}
            className="pl-10"
          />
        </div>

        {/* Groups list */}
        <div className="max-h-[400px] min-h-[200px] overflow-y-auto rounded-sm border border-gray-200">
          {renderGroupsContent()}
        </div>

        {/* Selection summary */}
        {selectedGroupIds.size > 0 && (
          <div className="space-y-2">
            <div className="rounded-sm bg-purple-50 px-4 py-3 text-sm text-purple-700">
              {t("jobQuestions.picker.selectionSummary", {
                groups: selectedGroupIds.size,
                questions: totalSelectedQuestions,
              })}
            </div>
            <p className="text-xs text-gray-500">{t("jobQuestions.picker.referenceHint")}</p>
          </div>
        )}
      </div>

      <ModalFooter>
        <Button variant="outline" onClick={onClose}>
          {t("common.cancel")}
        </Button>
        <Button onClick={handleImport} disabled={selectedGroupIds.size === 0}>
          {t("jobQuestions.picker.addReference")}
        </Button>
      </ModalFooter>
    </Modal>
  )
}
