"use client"

import { useEffect, useRef, useState } from "react"

import { Avatar } from "@/components/ui-v3/atoms/avatar"
import { useAuth } from "@/contexts/auth"

interface UserMenuProps {
  readonly user: {
    name?: string | null
    email: string
    image?: string | null
  }
}

export function UserMenu({ user }: UserMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const { logout } = useAuth()

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleSignOut = () => {
    logout()
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 rounded-full p-1 transition-colors hover:bg-gray-100"
      >
        <Avatar
          src={user.image}
          alt={user.name || user.email}
          fallback={user.name?.[0] || user.email[0]}
          size="md"
        />
      </button>

      {isOpen && (
        <div className="animate-in fade-in slide-in-from-top-2 absolute right-0 z-50 mt-2 w-64 origin-top-right duration-200">
          <div className="ring-opacity-5 rounded-xl border border-gray-200 bg-white shadow-lg ring-1 ring-black">
            <div className="p-4">
              <p className="font-primary text-sm font-medium text-gray-900">{user.name}</p>
              <p className="text-xs text-gray-500">{user.email}</p>
            </div>
            <div className="border-t border-gray-100 py-1">
              <button
                onClick={handleSignOut}
                className="font-secondary flex w-full items-center px-4 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-gray-50"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
