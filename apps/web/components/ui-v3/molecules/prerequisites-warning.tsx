"use client"

import Link from "next/link"

import { CheckIcon } from "../atoms/icons"
import { List, ListItem } from "../atoms/list"

interface PrerequisiteItem {
  readonly label: string
  readonly met: boolean
  readonly createHref?: string
  readonly createLabel?: string
}

interface PrerequisitesWarningProps {
  readonly title: string
  readonly items: PrerequisiteItem[]
}

export function PrerequisitesWarning({ title, items }: PrerequisitesWarningProps) {
  return (
    <div className="mt-6 w-full max-w-md rounded-sm border-2 border-dashed border-gray-300 bg-white p-5 transition-all hover:border-gray-400">
      <p className="mb-4 text-sm text-gray-500">{title}</p>
      <List spacing="sm" className="space-y-0">
        {items.map((item, index) => (
          <ListItem key={item.label}>
            <div className="flex items-center justify-between py-2">
              <div className="flex items-center gap-3">
                {item.met ? (
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-green-100">
                    <CheckIcon size="xs" className="text-green-600" />
                  </div>
                ) : (
                  <div className="h-5 w-5 rounded-full border-2 border-dashed border-gray-300" />
                )}
                <span className={item.met ? "text-gray-400 line-through" : "text-gray-700"}>
                  {item.label}
                </span>
              </div>
              {!item.met && item.createHref && (
                <Link
                  href={item.createHref}
                  className="text-sm font-medium text-[#a800b7] transition-colors hover:text-[#8a0096]"
                >
                  {item.createLabel || "Create"} →
                </Link>
              )}
            </div>
            {index < items.length - 1 && <div className="border-b border-dashed border-gray-200" />}
          </ListItem>
        ))}
      </List>
    </div>
  )
}
