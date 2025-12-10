"use client"

import { useTranslations } from "@/lib/i18n"

import { Button } from "../../atoms/button"
import { Heading } from "../../atoms/heading"
import {
  BrainIcon,
  CheckCircleIcon,
  PhoneIcon,
  TriggerIcon,
  UsersIcon,
  VideoIcon,
} from "../../atoms/icons"
import { Modal, ModalBody } from "../../molecules/modal"

interface JourneyHelpModalProps {
  isOpen: boolean
  onClose: () => void
}

export function JourneyHelpModal({ isOpen, onClose }: JourneyHelpModalProps) {
  const t = useTranslations()

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t("journeys.help.title")} size="lg">
      <ModalBody>
        <div className="space-y-6">
          {/* Introduction */}
          <p className="text-gray-600">{t("journeys.help.description")}</p>

          {/* Flow visualization */}
          <div className="rounded-sm bg-gray-50 p-4">
            <Heading level={4} size="sm" className="mb-3 text-gray-900">
              {t("journeys.help.flowTitle")}
            </Heading>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <div className="flex items-center gap-1.5 rounded bg-purple-100 px-2 py-1 text-purple-700">
                <TriggerIcon size="xs" />
                <span>{t("journeys.trigger.type")}</span>
              </div>
              <span className="text-gray-400">→</span>
              <div className="flex items-center gap-1.5 rounded bg-amber-100 px-2 py-1 text-amber-700">
                <BrainIcon size="xs" />
                <span>{t("journeys.help.step1")}</span>
              </div>
              <span className="text-gray-400">→</span>
              <div className="flex items-center gap-1.5 rounded bg-blue-100 px-2 py-1 text-blue-700">
                <PhoneIcon size="xs" />
                <span>{t("journeys.help.step2")}</span>
              </div>
              <span className="text-gray-400">→</span>
              <span className="text-gray-500">...</span>
              <span className="text-gray-400">→</span>
              <div className="flex items-center gap-1.5 rounded bg-gray-200 px-2 py-1 text-gray-700">
                <CheckCircleIcon size="xs" />
                <span>{t("journeys.help.endJourney")}</span>
              </div>
            </div>
          </div>

          {/* Step explanations */}
          <div className="space-y-3">
            <Heading level={4} size="sm" className="text-gray-900">
              {t("journeys.help.availableSteps")}
            </Heading>

            <div className="grid gap-2">
              <div className="flex items-start gap-3 rounded-sm border border-gray-200 p-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-amber-100 text-amber-700">
                  <BrainIcon size="sm" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{t("journeys.help.analyzeCV")}</p>
                  <p className="text-sm text-gray-500">{t("journeys.help.analyzeCVDesc")}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-sm border border-gray-200 p-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-blue-100 text-blue-700">
                  <PhoneIcon size="sm" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{t("journeys.help.aiPhoneScreen")}</p>
                  <p className="text-sm text-gray-500">{t("journeys.help.aiPhoneScreenDesc")}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-sm border border-gray-200 p-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-cyan-100 text-cyan-700">
                  <VideoIcon size="sm" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{t("journeys.help.aiVideoScreen")}</p>
                  <p className="text-sm text-gray-500">{t("journeys.help.aiVideoScreenDesc")}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-sm border border-gray-200 p-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-green-100 text-green-700">
                  <UsersIcon size="sm" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">
                    {t("journeys.help.hiringManagerScreen")}
                  </p>
                  <p className="text-sm text-gray-500">
                    {t("journeys.help.hiringManagerScreenDesc")}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-sm border border-gray-200 p-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-gray-100 text-gray-700">
                  <CheckCircleIcon size="sm" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{t("journeys.help.endJourney")}</p>
                  <p className="text-sm text-gray-500">{t("journeys.help.endJourneyDesc")}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </ModalBody>

      <div className="mt-6 flex justify-end">
        <Button variant="default" size="sm" onClick={onClose}>
          {t("journeys.help.gotIt")}
        </Button>
      </div>
    </Modal>
  )
}
