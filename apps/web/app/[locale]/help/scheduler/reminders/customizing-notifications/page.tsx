"use client"

import {
  ArticleHeader,
  Breadcrumbs,
  Callout,
  ComparisonTable,
  NextPrevNavigation,
  StepCard,
} from "@/components/help"
import { CheckIcon, MailIcon } from "@/components/ui-v3/atoms/icons"
import { useTranslations } from "@/lib/i18n"

export default function CustomizingNotificationsPage() {
  const t = useTranslations()

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: t("help.common.navigation.items.welcome"), href: "/help" },
          { label: t("help.common.navigation.sections.scheduler"), href: "/help/scheduler" },
          { label: t("help.reminders.customizingNotifications.title") },
        ]}
      />

      <ArticleHeader
        icon={<MailIcon size="lg" />}
        title={t("help.reminders.customizingNotifications.title")}
        description={t("help.reminders.customizingNotifications.lead")}
      />

      <div className="space-y-8">
        {/* Step 1: Notification Types */}
        <StepCard
          stepNumber={1}
          title={t("help.reminders.customizingNotifications.notificationTypes.title")}
        >
          <ComparisonTable
            className="mt-4"
            headers={[
              t("help.reminders.customizingNotifications.notificationTypes.headers.notification"),
              t("help.reminders.customizingNotifications.notificationTypes.headers.recipient"),
              t("help.reminders.customizingNotifications.notificationTypes.headers.trigger"),
            ]}
            rows={[
              [
                t(
                  "help.reminders.customizingNotifications.notificationTypes.schedulingInvitation.notification"
                ),
                t(
                  "help.reminders.customizingNotifications.notificationTypes.schedulingInvitation.recipient"
                ),
                t(
                  "help.reminders.customizingNotifications.notificationTypes.schedulingInvitation.trigger"
                ),
              ],
              [
                t(
                  "help.reminders.customizingNotifications.notificationTypes.bookingConfirmation.notification"
                ),
                t(
                  "help.reminders.customizingNotifications.notificationTypes.bookingConfirmation.recipient"
                ),
                t(
                  "help.reminders.customizingNotifications.notificationTypes.bookingConfirmation.trigger"
                ),
              ],
              [
                t(
                  "help.reminders.customizingNotifications.notificationTypes.interviewReminder.notification"
                ),
                t(
                  "help.reminders.customizingNotifications.notificationTypes.interviewReminder.recipient"
                ),
                t(
                  "help.reminders.customizingNotifications.notificationTypes.interviewReminder.trigger"
                ),
              ],
              [
                t(
                  "help.reminders.customizingNotifications.notificationTypes.rescheduleNotice.notification"
                ),
                t(
                  "help.reminders.customizingNotifications.notificationTypes.rescheduleNotice.recipient"
                ),
                t(
                  "help.reminders.customizingNotifications.notificationTypes.rescheduleNotice.trigger"
                ),
              ],
              [
                t(
                  "help.reminders.customizingNotifications.notificationTypes.cancellationNotice.notification"
                ),
                t(
                  "help.reminders.customizingNotifications.notificationTypes.cancellationNotice.recipient"
                ),
                t(
                  "help.reminders.customizingNotifications.notificationTypes.cancellationNotice.trigger"
                ),
              ],
              [
                t(
                  "help.reminders.customizingNotifications.notificationTypes.interviewerAssignment.notification"
                ),
                t(
                  "help.reminders.customizingNotifications.notificationTypes.interviewerAssignment.recipient"
                ),
                t(
                  "help.reminders.customizingNotifications.notificationTypes.interviewerAssignment.trigger"
                ),
              ],
              [
                t(
                  "help.reminders.customizingNotifications.notificationTypes.interviewerReminder.notification"
                ),
                t(
                  "help.reminders.customizingNotifications.notificationTypes.interviewerReminder.recipient"
                ),
                t(
                  "help.reminders.customizingNotifications.notificationTypes.interviewerReminder.trigger"
                ),
              ],
              [
                t(
                  "help.reminders.customizingNotifications.notificationTypes.feedbackRequest.notification"
                ),
                t(
                  "help.reminders.customizingNotifications.notificationTypes.feedbackRequest.recipient"
                ),
                t(
                  "help.reminders.customizingNotifications.notificationTypes.feedbackRequest.trigger"
                ),
              ],
            ]}
          />
        </StepCard>

        {/* Step 2: Customizing Email Content */}
        <StepCard
          stepNumber={2}
          title={t("help.reminders.customizingNotifications.customizingContent.title")}
        >
          {/* Accessing Templates subsection */}
          <div className="mt-4 rounded-sm border border-gray-200 bg-gray-50 p-4">
            <h4 className="font-medium text-gray-900">
              {t(
                "help.reminders.customizingNotifications.customizingContent.accessingTemplates.title"
              )}
            </h4>
            <ol className="mt-2 list-inside list-decimal space-y-2 text-sm text-gray-700">
              <li>
                {t(
                  "help.reminders.customizingNotifications.customizingContent.accessingTemplates.steps.goToSettings"
                )}
              </li>
              <li>
                {t(
                  "help.reminders.customizingNotifications.customizingContent.accessingTemplates.steps.selectType"
                )}
              </li>
              <li>
                {t(
                  "help.reminders.customizingNotifications.customizingContent.accessingTemplates.steps.editContent"
                )}
              </li>
              <li>
                {t(
                  "help.reminders.customizingNotifications.customizingContent.accessingTemplates.steps.preview"
                )}
              </li>
              <li>
                {t(
                  "help.reminders.customizingNotifications.customizingContent.accessingTemplates.steps.save"
                )}
              </li>
            </ol>
          </div>

          {/* What You Can Customize grid */}
          <div className="mt-4">
            <h4 className="font-medium text-gray-900">
              {t(
                "help.reminders.customizingNotifications.customizingContent.whatYouCanCustomize.title"
              )}
            </h4>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {["subjectLine", "bodyContent", "greeting", "signOff", "buttonText"].map((item) => (
                <div key={item} className="flex items-start gap-2">
                  <CheckIcon size="sm" className="mt-0.5 flex-shrink-0 text-green-500" />
                  <span className="text-sm text-gray-700">
                    {t(
                      `help.reminders.customizingNotifications.customizingContent.whatYouCanCustomize.${item}`
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </StepCard>

        {/* Step 3: Using Variables */}
        <StepCard
          stepNumber={3}
          title={t("help.reminders.customizingNotifications.usingVariables.title")}
          description={t("help.reminders.customizingNotifications.usingVariables.description")}
        >
          <ComparisonTable
            className="mt-4"
            headers={[
              t("help.reminders.customizingNotifications.usingVariables.headers.variable"),
              t("help.reminders.customizingNotifications.usingVariables.headers.outputs"),
            ]}
            rows={[
              [
                t("help.reminders.customizingNotifications.usingVariables.candidateName.variable"),
                t("help.reminders.customizingNotifications.usingVariables.candidateName.outputs"),
              ],
              [
                t(
                  "help.reminders.customizingNotifications.usingVariables.interviewerName.variable"
                ),
                t("help.reminders.customizingNotifications.usingVariables.interviewerName.outputs"),
              ],
              [
                t("help.reminders.customizingNotifications.usingVariables.jobTitle.variable"),
                t("help.reminders.customizingNotifications.usingVariables.jobTitle.outputs"),
              ],
              [
                t("help.reminders.customizingNotifications.usingVariables.interviewDate.variable"),
                t("help.reminders.customizingNotifications.usingVariables.interviewDate.outputs"),
              ],
              [
                t("help.reminders.customizingNotifications.usingVariables.interviewTime.variable"),
                t("help.reminders.customizingNotifications.usingVariables.interviewTime.outputs"),
              ],
              [
                t(
                  "help.reminders.customizingNotifications.usingVariables.interviewDuration.variable"
                ),
                t(
                  "help.reminders.customizingNotifications.usingVariables.interviewDuration.outputs"
                ),
              ],
              [
                t("help.reminders.customizingNotifications.usingVariables.meetingLink.variable"),
                t("help.reminders.customizingNotifications.usingVariables.meetingLink.outputs"),
              ],
              [
                t("help.reminders.customizingNotifications.usingVariables.companyName.variable"),
                t("help.reminders.customizingNotifications.usingVariables.companyName.outputs"),
              ],
            ]}
          />
          <Callout variant="note" title={t("help.common.ui.important")} className="mt-4">
            {t("help.reminders.customizingNotifications.usingVariables.important")}
          </Callout>
        </StepCard>

        {/* Step 4: Branding Your Emails */}
        <StepCard
          stepNumber={4}
          title={t("help.reminders.customizingNotifications.branding.title")}
        >
          {/* Visual Branding checklist */}
          <div className="mt-4">
            <h4 className="font-medium text-gray-900">
              {t("help.reminders.customizingNotifications.branding.visualBranding.title")}
            </h4>
            <div className="mt-3 space-y-2">
              {["companyLogo", "brandColors", "footer"].map((item) => (
                <div key={item} className="flex items-start gap-2">
                  <CheckIcon size="sm" className="mt-0.5 flex-shrink-0 text-green-500" />
                  <span className="text-sm text-gray-700">
                    {t(`help.reminders.customizingNotifications.branding.visualBranding.${item}`)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Setting Up Branding steps */}
          <div className="mt-4 rounded-sm border border-gray-200 bg-gray-50 p-4">
            <h4 className="font-medium text-gray-900">
              {t("help.reminders.customizingNotifications.branding.settingUpBranding.title")}
            </h4>
            <ol className="mt-2 list-inside list-decimal space-y-2 text-sm text-gray-700">
              <li>
                {t(
                  "help.reminders.customizingNotifications.branding.settingUpBranding.steps.goToSettings"
                )}
              </li>
              <li>
                {t(
                  "help.reminders.customizingNotifications.branding.settingUpBranding.steps.uploadLogo"
                )}
              </li>
              <li>
                {t(
                  "help.reminders.customizingNotifications.branding.settingUpBranding.steps.setPrimaryColor"
                )}
              </li>
              <li>
                {t(
                  "help.reminders.customizingNotifications.branding.settingUpBranding.steps.addCompanyInfo"
                )}
              </li>
              <li>
                {t(
                  "help.reminders.customizingNotifications.branding.settingUpBranding.steps.saveChanges"
                )}
              </li>
            </ol>
          </div>
        </StepCard>

        {/* Step 5: Testing Your Templates */}
        <StepCard
          stepNumber={5}
          title={t("help.reminders.customizingNotifications.testingTemplates.title")}
        >
          <ol className="mt-3 list-inside list-decimal space-y-2 text-sm text-gray-700">
            <li>
              {t("help.reminders.customizingNotifications.testingTemplates.steps.clickSendTest")}
            </li>
            <li>
              {t("help.reminders.customizingNotifications.testingTemplates.steps.enterEmail")}
            </li>
            <li>
              {t("help.reminders.customizingNotifications.testingTemplates.steps.reviewInbox")}
            </li>
            <li>
              {t("help.reminders.customizingNotifications.testingTemplates.steps.checkMobile")}
            </li>
            <li>
              {t("help.reminders.customizingNotifications.testingTemplates.steps.verifyVariables")}
            </li>
          </ol>
        </StepCard>

        {/* Step 6: Best Practices */}
        <StepCard
          stepNumber={6}
          title={t("help.reminders.customizingNotifications.bestPractices.title")}
        >
          <div className="mt-3 rounded-sm border border-gray-200 bg-gray-50 p-4">
            <ul className="space-y-3">
              {[
                "keepConcise",
                "clearCta",
                "mobileFriendly",
                "professionalTone",
                "includeEssentials",
                "testRegularly",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckIcon size="sm" className="mt-0.5 flex-shrink-0 text-green-500" />
                  <span className="text-sm text-gray-700">
                    {t(`help.reminders.customizingNotifications.bestPractices.${item}`)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </StepCard>
      </div>

      <NextPrevNavigation
        previous={{
          title: t("help.common.navigation.items.settingUpReminders"),
          href: "/help/scheduler/reminders/setting-up-reminders",
        }}
        next={{
          title: t("help.common.navigation.items.commonIssues"),
          href: "/help/scheduler/troubleshooting/common-issues",
        }}
      />
    </div>
  )
}
