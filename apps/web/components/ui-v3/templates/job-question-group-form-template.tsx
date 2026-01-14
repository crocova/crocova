"use client"

import { useRef, useState } from "react"

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { motion } from "framer-motion"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { CustomFieldOptionFormState } from "@/types/job-posting"

import { Button } from "../atoms/button"
import { Form } from "../atoms/form"
import { Heading } from "../atoms/heading"
import {
  ChevronDownIcon,
  ChevronUpIcon,
  EditIcon,
  GripVerticalIcon,
  HelpCircleIcon,
  PlusIcon,
  TrashIcon,
} from "../atoms/icons"
import { Input } from "../atoms/input"
import { Label } from "../atoms/label"
import { Select } from "../atoms/select"
import { Switch } from "../atoms/switch"
import { Textarea } from "../atoms/textarea"
import { CardContainer } from "../molecules/card-container"
import { FormField } from "../molecules/form-field"
import { SkeletonBox } from "../molecules/loading-skeleton"
import { EditorHeader } from "../organisms/editor-header"
import { QuestionGroupHelpModal } from "../organisms/question-group-help/question-group-help-modal"

// Types
export type QuestionType = "TEXT" | "TEXTAREA" | "RADIO" | "DROPDOWN"

export interface QuestionItemFormState {
  readonly id: string
  readonly type: QuestionType
  readonly label: string
  readonly placeholder: string
  readonly required: boolean
  readonly options: CustomFieldOptionFormState[]
  readonly order: number
}

export interface JobQuestionGroupFormState {
  readonly name: string
  readonly description: string
  readonly questions: QuestionItemFormState[]
}

export interface JobQuestionGroupFormErrors {
  readonly name?: string
  readonly questions?: string
}

// Question type options
const QUESTION_TYPES: { value: QuestionType; labelKey: string }[] = [
  { value: "TEXT", labelKey: "text" },
  { value: "TEXTAREA", labelKey: "textarea" },
  { value: "RADIO", labelKey: "radio" },
  { value: "DROPDOWN", labelKey: "dropdown" },
]

// Sortable question card component
function SortableQuestionCard({
  question,
  isExpanded,
  isEditing,
  onToggleExpand,
  onEdit,
  onDelete,
  onSaveEdit,
  onCancelEdit,
  editingState,
  onEditingStateChange,
  disabled,
}: {
  readonly question: QuestionItemFormState
  readonly isExpanded: boolean
  readonly isEditing: boolean
  readonly onToggleExpand: () => void
  readonly onEdit: () => void
  readonly onDelete: () => void
  readonly onSaveEdit: () => void
  readonly onCancelEdit: () => void
  readonly editingState: QuestionItemFormState | null
  readonly onEditingStateChange: (state: QuestionItemFormState) => void
  readonly disabled: boolean
}) {
  const t = useTranslations()
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: question.id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const needsOptions = question.type === "RADIO" || question.type === "DROPDOWN"
  const optionCount = question.options?.length ?? 0

  if (isEditing && editingState) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="rounded-sm border-2 border-purple-200 bg-purple-50/30 p-4"
      >
        <QuestionEditor
          state={editingState}
          onChange={onEditingStateChange}
          onSave={onSaveEdit}
          onCancel={onCancelEdit}
          disabled={disabled}
        />
      </div>
    )
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "rounded-sm border border-gray-200 bg-white transition-shadow",
        isDragging && "shadow-lg ring-2 ring-purple-200"
      )}
    >
      <div className="flex items-center gap-3 p-3">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="cursor-grab p-1 text-gray-400 hover:bg-transparent hover:text-gray-600 active:cursor-grabbing"
          {...attributes}
          {...listeners}
        >
          <GripVerticalIcon size="xs" />
        </Button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate font-medium text-gray-900">
              {question.label || (
                <span className="text-gray-400 italic">{t("jobQuestions.untitledQuestion")}</span>
              )}
            </span>
          </div>
          <div className="mt-0.5 flex items-center gap-2 text-xs text-gray-500">
            <span>{t(`jobQuestions.types.${question.type.toLowerCase()}`)}</span>
            {needsOptions && optionCount > 0 && (
              <>
                <span>&middot;</span>
                <span>{t("jobQuestions.optionsCount", { count: optionCount })}</span>
              </>
            )}
            {question.required && (
              <>
                <span>&middot;</span>
                <span className="text-purple-600">{t("jobQuestions.required")}</span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onToggleExpand}
            className="rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            {isExpanded ? <ChevronUpIcon size="xs" /> : <ChevronDownIcon size="xs" />}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onEdit}
            className="rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <EditIcon size="xs" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onDelete}
            className="rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
          >
            <TrashIcon size="xs" />
          </Button>
        </div>
      </div>

      {isExpanded && (
        <div className="border-t border-gray-100 bg-gray-50/50 px-4 py-3 text-sm text-gray-600">
          <p>
            <span className="font-medium">{t("jobQuestions.typeLabel")}</span>{" "}
            {t(`jobQuestions.types.${question.type.toLowerCase()}`)}
          </p>
          {question.placeholder && (
            <p className="mt-1">
              <span className="font-medium">{t("jobQuestions.placeholderLabel")}</span>{" "}
              {question.placeholder}
            </p>
          )}
          {needsOptions && optionCount > 0 && (
            <div className="mt-2">
              <span className="font-medium">{t("jobQuestions.optionsLabel")}</span>
              <div className="mt-1 flex flex-wrap gap-1">
                {question.options.map((opt) => (
                  <span
                    key={opt.id}
                    className="rounded-full bg-gray-200 px-2 py-0.5 text-xs text-gray-700"
                  >
                    {opt.label}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// Question editor component (inline editing)
function QuestionEditor({
  state,
  onChange,
  onSave,
  onCancel,
  disabled,
}: {
  readonly state: QuestionItemFormState
  readonly onChange: (state: QuestionItemFormState) => void
  readonly onSave: () => void
  readonly onCancel: () => void
  readonly disabled: boolean
}) {
  const t = useTranslations()
  const needsOptions = state.type === "RADIO" || state.type === "DROPDOWN"

  const handleAddOption = () => {
    const newOption: CustomFieldOptionFormState = {
      id: `opt-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      label: "",
      value: "",
    }
    onChange({ ...state, options: [...state.options, newOption] })
  }

  const handleUpdateOption = (optionId: string, label: string) => {
    onChange({
      ...state,
      options: state.options.map((opt) =>
        opt.id === optionId
          ? { ...opt, label, value: label.toLowerCase().replace(/\s+/g, "_") }
          : opt
      ),
    })
  }

  const handleDeleteOption = (optionId: string) => {
    onChange({
      ...state,
      options: state.options.filter((opt) => opt.id !== optionId),
    })
  }

  // Prepare type options for select
  const typeOptions = QUESTION_TYPES.map((type) => ({
    value: type.value,
    label: t(`jobQuestions.types.${type.labelKey}`),
  }))

  return (
    <div className="space-y-4">
      {/* Type selector */}
      <FormField label={t("jobQuestions.typeLabel")} required>
        <Select
          options={typeOptions}
          value={state.type}
          onChange={(e) => onChange({ ...state, type: e.target.value as QuestionType })}
          disabled={disabled}
        />
        <p className="mt-1 text-[11px] text-gray-400">
          {t(`jobQuestions.typeHints.${state.type.toLowerCase()}`)}
        </p>
      </FormField>

      {/* Label */}
      <FormField label={t("jobQuestions.questionLabel")} required>
        <Input
          value={state.label}
          onChange={(e) => onChange({ ...state, label: e.target.value })}
          placeholder={t("jobQuestions.questionLabelPlaceholder")}
          disabled={disabled}
        />
      </FormField>

      {/* Placeholder */}
      <FormField label={t("jobQuestions.placeholderLabel")}>
        <Input
          value={state.placeholder}
          onChange={(e) => onChange({ ...state, placeholder: e.target.value })}
          placeholder={t("jobQuestions.placeholderPlaceholder")}
          disabled={disabled}
        />
        <p className="mt-1 text-[11px] text-gray-400">{t("jobQuestions.placeholderHint")}</p>
      </FormField>

      {/* Required toggle */}
      <div className="flex items-center justify-between">
        <div>
          <Label className="text-sm font-medium text-gray-700">{t("jobQuestions.required")}</Label>
          <p className="text-xs text-gray-500">{t("jobQuestions.requiredHint")}</p>
        </div>
        <Switch
          checked={state.required}
          onChange={(checked) => onChange({ ...state, required: checked })}
          disabled={disabled}
        />
      </div>

      {/* Options (for RADIO/DROPDOWN) */}
      {needsOptions && (
        <div className="space-y-3 border-t border-gray-200 pt-4">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium text-gray-700">
              {t("jobQuestions.optionsLabel")}
            </Label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddOption}
              disabled={disabled}
            >
              <PlusIcon size="xs" className="mr-1" />
              {t("jobQuestions.addOption")}
            </Button>
          </div>

          {state.options.length === 0 ? (
            <p className="py-4 text-center text-sm text-gray-400">
              {t("jobQuestions.noOptionsYet")}
            </p>
          ) : (
            <div className="space-y-2">
              {state.options.map((option, index) => (
                <div key={option.id} className="flex items-center gap-2">
                  <span className="w-6 text-center text-xs text-gray-400">{index + 1}.</span>
                  <Input
                    value={option.label}
                    onChange={(e) => handleUpdateOption(option.id, e.target.value)}
                    placeholder={t("jobQuestions.optionPlaceholder")}
                    className="flex-1"
                    disabled={disabled}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteOption(option.id)}
                    className="text-gray-400 hover:text-red-600"
                    disabled={disabled}
                  >
                    <TrashIcon size="xs" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Editor actions */}
      <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
        <Button type="button" variant="outline" size="sm" onClick={onCancel} disabled={disabled}>
          {t("common.cancel")}
        </Button>
        <Button type="button" size="sm" onClick={onSave} disabled={disabled || !state.label.trim()}>
          {t("common.done")}
        </Button>
      </div>
    </div>
  )
}

// Props for the template
interface JobQuestionGroupFormTemplateProps {
  readonly mode: "create" | "edit"
  readonly groupId?: string
  readonly formState: JobQuestionGroupFormState
  readonly errors: JobQuestionGroupFormErrors
  readonly isLoading: boolean
  readonly isSaving: boolean
  readonly isDirty?: boolean
  readonly onFieldChange: (field: "name" | "description", value: string) => void
  readonly onQuestionsChange: (questions: QuestionItemFormState[]) => void
  readonly onSubmit: (e: React.FormEvent) => void
  readonly onCancel: () => void
}

export function JobQuestionGroupFormTemplate({
  mode,
  formState,
  errors,
  isLoading,
  isSaving,
  isDirty,
  onFieldChange,
  onQuestionsChange,
  onSubmit,
  onCancel,
}: JobQuestionGroupFormTemplateProps) {
  const t = useTranslations()
  const [expandedQuestionId, setExpandedQuestionId] = useState<string | null>(null)
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null)
  const [editingState, setEditingState] = useState<QuestionItemFormState | null>(null)
  const [showHelpModal, setShowHelpModal] = useState(false)

  const isCreateMode = mode === "create"
  const title = isCreateMode ? t("jobQuestions.createGroup") : t("jobQuestions.editGroup")
  const subtitle = isCreateMode
    ? t("jobQuestions.createGroupSubtitle")
    : t("jobQuestions.editGroupSubtitle")

  // DnD sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  // Handle drag end for reordering
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (over && active.id !== over.id) {
      const oldIndex = formState.questions.findIndex((q) => q.id === active.id)
      const newIndex = formState.questions.findIndex((q) => q.id === over.id)
      const reordered = arrayMove(formState.questions, oldIndex, newIndex).map((q, i) => ({
        ...q,
        order: i,
      }))
      onQuestionsChange(reordered)
    }
  }

  // Add a new question
  const handleAddQuestion = () => {
    const newQuestion: QuestionItemFormState = {
      id: `q-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      type: "TEXT",
      label: "",
      placeholder: "",
      required: false,
      options: [],
      order: formState.questions.length,
    }
    onQuestionsChange([...formState.questions, newQuestion])
    setEditingQuestionId(newQuestion.id)
    setEditingState(newQuestion)
  }

  // Start editing a question
  const handleEditQuestion = (questionId: string) => {
    const question = formState.questions.find((q) => q.id === questionId)
    if (question) {
      setEditingQuestionId(questionId)
      setEditingState({ ...question })
      setExpandedQuestionId(null)
    }
  }

  // Save edited question
  const handleSaveEdit = () => {
    if (editingState && editingQuestionId) {
      onQuestionsChange(
        formState.questions.map((q) => (q.id === editingQuestionId ? editingState : q))
      )
      setEditingQuestionId(null)
      setEditingState(null)
    }
  }

  // Cancel editing
  const handleCancelEdit = () => {
    // If it's a new question without a label, remove it
    if (editingState && !editingState.label.trim()) {
      const originalQuestion = formState.questions.find((q) => q.id === editingQuestionId)
      if (originalQuestion && !originalQuestion.label.trim()) {
        onQuestionsChange(formState.questions.filter((q) => q.id !== editingQuestionId))
      }
    }
    setEditingQuestionId(null)
    setEditingState(null)
  }

  // Delete a question
  const handleDeleteQuestion = (questionId: string) => {
    onQuestionsChange(formState.questions.filter((q) => q.id !== questionId))
    if (editingQuestionId === questionId) {
      setEditingQuestionId(null)
      setEditingState(null)
    }
  }

  // Toggle question expansion
  const handleToggleExpand = (questionId: string) => {
    setExpandedQuestionId(expandedQuestionId === questionId ? null : questionId)
  }

  // Get submit button text
  function getSubmitButtonText() {
    if (isSaving) return t("jobQuestions.saving")
    if (isCreateMode) return t("jobQuestions.createGroup")
    return t("common.save")
  }

  // Form ref for triggering submit from header
  const formRef = useRef<HTMLFormElement>(null)

  // Handle save from header
  const handleHeaderSave = () => {
    formRef.current?.requestSubmit()
  }

  // Check if save should be disabled
  const isSaveDisabled =
    isLoading ||
    isSaving ||
    !formState.name.trim() ||
    formState.questions.length === 0 ||
    editingQuestionId !== null ||
    isDirty === false

  // Render questions content based on loading/empty/populated state
  function renderQuestionsContent() {
    if (isLoading) {
      return (
        <div className="space-y-3">
          <SkeletonBox className="h-16 w-full rounded" />
          <SkeletonBox className="h-16 w-full rounded" />
        </div>
      )
    }

    if (formState.questions.length === 0) {
      return (
        <div className="rounded-sm border-2 border-dashed border-gray-200 p-8 text-center">
          <p className="text-sm text-gray-500">{t("jobQuestions.emptyQuestionsHint")}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAddQuestion}
            className="mt-3"
            disabled={isSaving}
          >
            <PlusIcon size="xs" className="mr-1" />
            {t("jobQuestions.addFirstQuestion")}
          </Button>
        </div>
      )
    }

    return (
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext
          items={formState.questions.map((q) => q.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-3">
            {formState.questions.map((question) => (
              <SortableQuestionCard
                key={question.id}
                question={question}
                isExpanded={expandedQuestionId === question.id}
                isEditing={editingQuestionId === question.id}
                onToggleExpand={() => handleToggleExpand(question.id)}
                onEdit={() => handleEditQuestion(question.id)}
                onDelete={() => handleDeleteQuestion(question.id)}
                onSaveEdit={handleSaveEdit}
                onCancelEdit={handleCancelEdit}
                editingState={editingQuestionId === question.id ? editingState : null}
                onEditingStateChange={setEditingState}
                disabled={isSaving}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    )
  }

  return (
    <div className="flex h-[calc(100vh-48px)] flex-col overflow-hidden bg-gray-50">
      {/* Header */}
      <EditorHeader
        title={title}
        subtitle={subtitle}
        onBack={onCancel}
        cancelAction={{
          label: t("common.cancel"),
          variant: "outline",
          onClick: onCancel,
          disabled: isSaving,
        }}
        saveAction={{
          label: getSubmitButtonText(),
          variant: "default",
          onClick: handleHeaderSave,
          disabled: isSaveDisabled,
          isLoading: isSaving,
          loadingLabel: t("jobQuestions.saving"),
        }}
      />

      {/* Scrollable Content */}
      <motion.div
        className="flex-1 overflow-y-auto p-8"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: "easeInOut" }}
      >
        <CardContainer padding="lg" shadow="sm" className="max-w-2xl">
          {/* Form Header with Help Button */}
          <div className="mb-6 flex items-center justify-between border-b border-gray-100 pb-4">
            <div>
              <Heading level={3} size="sm" className="text-gray-900">
                {t("jobQuestions.questionsLabel")}
              </Heading>
              <p className="mt-0.5 text-xs text-gray-500">{t("jobQuestions.questionsHint")}</p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowHelpModal(true)}
              disabled={isLoading}
              className="text-gray-400 hover:text-gray-600"
            >
              <HelpCircleIcon size="sm" />
            </Button>
          </div>

          <Form ref={formRef} onSubmit={onSubmit} spacing="lg">
            {/* Group Name */}
            <FormField
              label={t("jobQuestions.groupName")}
              required
              error={errors.name}
              hint={t("jobQuestions.groupNameHint")}
            >
              <Input
                type="text"
                value={formState.name}
                onChange={(e) => onFieldChange("name", e.target.value)}
                placeholder={t("jobQuestions.groupNamePlaceholder")}
                error={!!errors.name}
                disabled={isLoading || isSaving}
              />
            </FormField>

            {/* Description */}
            <FormField
              label={t("jobQuestions.description")}
              hint={t("jobQuestions.descriptionHint")}
            >
              <Textarea
                value={formState.description}
                onChange={(e) => onFieldChange("description", e.target.value)}
                placeholder={t("jobQuestions.descriptionPlaceholder")}
                className="min-h-[100px]"
                disabled={isLoading || isSaving}
              />
            </FormField>

            {/* Questions Section */}
            <div className="space-y-4 border-t border-gray-100 pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-sm font-medium text-gray-700">
                    {t("jobQuestions.questions")}
                    {formState.questions.length > 0 && (
                      <span className="ml-2 text-gray-400">({formState.questions.length})</span>
                    )}
                  </Label>
                  <p className="text-xs text-gray-500">{t("jobQuestions.questionsHint")}</p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddQuestion}
                  disabled={isLoading || isSaving || editingQuestionId !== null}
                >
                  <PlusIcon size="xs" className="mr-1" />
                  {t("jobQuestions.addQuestion")}
                </Button>
              </div>

              {!isLoading && errors.questions && formState.questions.length === 0 && (
                <p className="text-sm text-red-600">{errors.questions}</p>
              )}

              {renderQuestionsContent()}
            </div>
          </Form>
        </CardContainer>
      </motion.div>

      {/* Help Modal */}
      <QuestionGroupHelpModal isOpen={showHelpModal} onClose={() => setShowHelpModal(false)} />
    </div>
  )
}
