"use client"

import { useState } from "react"

import { ChevronIcon } from "@/components/ui-v3/atoms/icons"
import { cn } from "@/lib/utils"

interface FAQItem {
  question: string
  answer: string
}

interface FAQCategory {
  title?: string
  items: FAQItem[]
}

interface FAQProps {
  readonly categories: FAQCategory[]
  readonly allowMultiple?: boolean
  readonly className?: string
}

function FAQItemComponent({
  item,
  isOpen,
  onToggle,
}: {
  readonly item: FAQItem
  readonly isOpen: boolean
  readonly onToggle: () => void
}) {
  return (
    <div className="border-b border-gray-100 last:border-b-0">
      <button
        onClick={onToggle}
        className={cn(
          "flex w-full items-center justify-between px-6 py-5 text-left",
          "transition-colors duration-200 hover:bg-gray-50",
          "focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:ring-offset-2 focus-visible:outline-none"
        )}
        aria-expanded={isOpen}
      >
        <span className="font-primary pr-4 text-base font-medium text-gray-900">
          {item.question}
        </span>
        <ChevronIcon
          size="sm"
          direction={isOpen ? "up" : "down"}
          className="shrink-0 text-gray-400 transition-transform duration-300"
        />
      </button>
      <div
        className={cn(
          "overflow-hidden transition-all duration-300 ease-out",
          isOpen ? "max-h-[2000px] opacity-100" : "max-h-0 opacity-0"
        )}
      >
        <div className="px-6 pb-6">
          <p className="text-base leading-relaxed text-gray-600">{item.answer}</p>
        </div>
      </div>
    </div>
  )
}

export function FAQ({ categories, allowMultiple = true, className }: FAQProps) {
  const [openItems, setOpenItems] = useState<Set<string>>(new Set())

  const toggleItem = (id: string) => {
    setOpenItems((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        if (!allowMultiple) {
          next.clear()
        }
        next.add(id)
      }
      return next
    })
  }

  return (
    <div className={cn("not-prose", className)}>
      {categories.map((category, categoryIndex) => (
        <div key={categoryIndex} className={cn(categoryIndex > 0 && "mt-10")}>
          {category.title && (
            <h3 className="font-primary mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900">
              <span className="h-5 w-1 rounded-full bg-[#80018a]" />
              {category.title}
            </h3>
          )}
          <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
            {category.items.map((item, itemIndex) => {
              const id = `${categoryIndex}-${itemIndex}`
              return (
                <FAQItemComponent
                  key={id}
                  item={item}
                  isOpen={openItems.has(id)}
                  onToggle={() => toggleItem(id)}
                />
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
