"use client"

import { cn } from "@/lib/utils"

interface LoadingSpinnerProps {
  size?: number
  className?: string
}

export function LoadingSpinner({ size = 48, className }: LoadingSpinnerProps) {
  return (
    <div
      className={cn("inline-block", className)}
      style={{ width: size, height: size }}
      role="status"
      aria-label="Loading"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 200 200"
        xmlns="http://www.w3.org/2000/svg"
        className="animate-spin-pulse"
      >
        <g transform="translate(100, 100)">
          <g className="spinner-petals">
            {/* Petal 1 - Bright Tone 1 */}
            <path
              fill="#c725d9"
              d="M -15 -80 C -30 -60, -30 0, 0 20 C 30 0, 30 -60, 15 -80 Z"
              transform="rotate(0)"
            />

            {/* Petal 2 - Bright Tone 2 */}
            <path
              fill="#b817cb"
              d="M -15 -80 C -30 -60, -30 0, 0 20 C 30 0, 30 -60, 15 -80 Z"
              transform="rotate(60)"
            />

            {/* Petal 3 - Base Tone */}
            <path
              fill="#a800b7"
              d="M -15 -80 C -30 -60, -30 0, 0 20 C 30 0, 30 -60, 15 -80 Z"
              transform="rotate(120)"
            />

            {/* Petal 4 - Lighter Tone */}
            <path
              fill="#d549e3"
              d="M -15 -80 C -30 -60, -30 0, 0 20 C 30 0, 30 -60, 15 -80 Z"
              transform="rotate(180)"
            />

            {/* Petal 5 - Lightest Tone */}
            <path
              fill="#e368f0"
              d="M -15 -80 C -30 -60, -30 0, 0 20 C 30 0, 30 -60, 15 -80 Z"
              transform="rotate(240)"
            />

            {/* Petal 6 - Darker Tone */}
            <path
              fill="#9900a6"
              d="M -15 -80 C -30 -60, -30 0, 0 20 C 30 0, 30 -60, 15 -80 Z"
              transform="rotate(300)"
            />
          </g>
        </g>
      </svg>
      <style jsx>{`
        @keyframes spin-pulse {
          0% {
            transform: rotate(0deg) scale(1);
          }
          50% {
            transform: rotate(180deg) scale(1.08);
          }
          100% {
            transform: rotate(360deg) scale(1);
          }
        }

        .animate-spin-pulse {
          animation: spin-pulse 8s ease-in-out infinite;
          transform-origin: center;
        }

        .spinner-petals {
          transform-origin: 0 0;
        }
      `}</style>
    </div>
  )
}
