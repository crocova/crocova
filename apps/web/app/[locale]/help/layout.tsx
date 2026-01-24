"use client"

import { HelpSearchModal, HelpSearchProvider } from "@/components/help-search"
import { HELP_NAV_HEIGHT, HelpNavigation } from "@/components/help/HelpNavigation"
import { HelpSidebar } from "@/components/help/HelpSidebar"
import { useTranslations } from "@/lib/i18n"

export default function HelpLayout({ children }: { readonly children: React.ReactNode }) {
  const t = useTranslations()

  return (
    <HelpSearchProvider>
      <div className="min-h-screen bg-gray-50">
        {/* Navigation Header */}
        <HelpNavigation />

        {/* Main Content - with padding for fixed header */}
        <div className="px-6 py-6 lg:px-12" style={{ paddingTop: HELP_NAV_HEIGHT + 24 }}>
          <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
            <div className="flex h-[calc(100vh-7rem)]">
              {/* Sidebar - Desktop */}
              <aside className="hidden w-72 flex-shrink-0 border-r border-gray-200 lg:block">
                <div className="sticky top-[4.5rem] max-h-[calc(100vh-5.5rem)] overflow-y-auto">
                  <HelpSidebar />
                </div>
              </aside>

              {/* Content + Footer wrapper */}
              <div className="flex min-w-0 flex-1 flex-col">
                {/* Content */}
                <main className="flex-1 overflow-y-auto">
                  <article className="prose prose-sm prose-gray prose-headings:scroll-mt-20 prose-headings:font-primary prose-a:text-[#80018a] prose-a:no-underline hover:prose-a:underline prose-img:rounded-sm prose-pre:bg-gray-900 max-w-none p-8 lg:p-10">
                    <div className="max-w-[66%]">{children}</div>
                  </article>
                </main>

                {/* Footer - integrated */}
                <footer className="border-t border-gray-100 px-8 py-5 lg:px-10">
                  <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-gray-500">
                        {t("help.common.footer.needHelp")}
                      </span>
                      <a
                        href="mailto:support@crocova.com"
                        className="text-sm font-medium text-[#80018a] hover:text-[#6a0172]"
                      >
                        support@crocova.com
                      </a>
                    </div>
                    <p className="text-sm text-gray-400">{t("help.common.footer.copyright")}</p>
                  </div>
                </footer>
              </div>
            </div>
          </div>
        </div>

        {/* Search Modal */}
        <HelpSearchModal />
      </div>
    </HelpSearchProvider>
  )
}
