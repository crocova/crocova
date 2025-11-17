"use client"

import { BrandIdentity } from "../molecules/brand-identity"
import { LanguageSwitcher } from "../atoms/language-switcher"

export function PageHeader() {
  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto max-w-7xl px-8 py-2">
        <div className="flex items-center justify-between">
          <BrandIdentity size="sm" />
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  )
}
