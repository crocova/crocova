"use client"

import * as React from "react"

import { useTranslations } from "@/lib/i18n"

import { Button } from "../atoms/button"
import { Label } from "../atoms/label"
import { Textarea } from "../atoms/textarea"
import { Modal, ModalBody, ModalFooter } from "./modal"

export type ApprovalAction = "approve" | "reject"

interface ApprovalDialogProps {
  readonly isOpen: boolean
  readonly onClose: () => void
  readonly onConfirm: (notes: string) => void
  readonly action: ApprovalAction
  readonly applicantName: string
  readonly isLoading?: boolean
}

export function ApprovalDialog({
  isOpen,
  onClose,
  onConfirm,
  action,
  applicantName,
  isLoading = false,
}: ApprovalDialogProps) {
  const t = useTranslations()
  const [notes, setNotes] = React.useState("")
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)

  // Reset notes when dialog opens
  React.useEffect(() => {
    if (isOpen) {
      setNotes("")
    }
  }, [isOpen])

  const handleConfirm = () => {
    onConfirm(notes)
  }

  const title =
    action === "approve"
      ? t("journeys.applications.approveTitle")
      : t("journeys.applications.rejectTitle")

  const description =
    action === "approve"
      ? t("journeys.applications.approveDescription", { name: applicantName })
      : t("journeys.applications.rejectDescription", { name: applicantName })

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <ModalBody>
        <p className="mb-4 text-sm text-gray-600">{description}</p>

        <div>
          <Label htmlFor="approval-notes" className="mb-1.5 block">
            {t("journeys.applications.notesLabel")}
          </Label>
          <Textarea
            ref={textareaRef}
            id="approval-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t("journeys.applications.notesPlaceholder")}
            rows={3}
            disabled={isLoading}
          />
        </div>
      </ModalBody>

      <ModalFooter>
        <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
          {t("common.cancel")}
        </Button>
        <Button
          type="button"
          variant="default"
          onClick={handleConfirm}
          disabled={isLoading}
          className={
            action === "reject" ? "bg-red-600 hover:bg-red-700 active:bg-red-800" : undefined
          }
        >
          {isLoading
            ? t("common.processing")
            : action === "approve"
              ? t("common.approve")
              : t("common.reject")}
        </Button>
      </ModalFooter>
    </Modal>
  )
}
