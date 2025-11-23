"use client"

import { useSession } from "@/hooks/use-session"
import { useTranslations } from "@/lib/i18n"
import { CardContainer } from "@/components/ui-v3/molecules/card-container"

export default function DashboardPage() {
  const t = useTranslations()
  const { user } = useSession()

  return (
    <div className="mx-auto max-w-7xl px-8 py-16">
      <div className="mb-8">
        <h1 className="font-primary text-4xl font-bold text-gray-900">{t("dashboard.title")}</h1>
        <p className="font-secondary mt-2 text-xl text-gray-600">
          {t("dashboard.welcome").replace("{name}", user?.name || "User")}
        </p>
      </div>

      <div className="grid gap-6">
        <CardContainer className="p-8">
          <div className="flex items-start gap-6">
            <div className="flex-1">
              <h2 className="font-primary text-2xl font-bold text-gray-900">
                {t("dashboard.description")}
              </h2>
              <p className="font-secondary mt-4 text-base text-gray-600">
                Your AI-powered recruitment platform. Manage candidates, conduct interviews, and
                find the best talent faster.
              </p>

              <div className="mt-6 flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100">
                    <svg
                      className="h-5 w-5 text-purple-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                  </div>
                  <div>
                    <p className="font-secondary text-sm font-medium text-gray-900">
                      {user?.name || "User"}
                    </p>
                    <p className="font-secondary text-sm text-gray-500">{user?.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100">
                    <svg
                      className="h-5 w-5 text-purple-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                      />
                    </svg>
                  </div>
                  <div>
                    <p className="font-secondary text-sm font-medium text-gray-900">Role</p>
                    <p className="font-secondary text-sm text-gray-500">{user?.role || "USER"}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100">
                    <svg
                      className="h-5 w-5 text-green-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <div>
                    <p className="font-secondary text-sm font-medium text-gray-900">Status</p>
                    <p className="font-secondary text-sm text-green-600">
                      {user?.status || "ACTIVE"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContainer>
      </div>
    </div>
  )
}
