"use client"

import { cn } from "@/lib/utils"

interface SponsorLogoProps {
  className?: string
  variant?: "color" | "monochrome"
}

export function PulseEventsLogo({ className, variant = "color" }: SponsorLogoProps) {
  const isMonochrome = variant === "monochrome"

  return (
    <div className={cn("flex items-center space-x-3", className)}>
      <div className="relative">
        <svg width="40" height="40" viewBox="0 0 40 40" className="transition-all duration-200">
          <defs>
            <linearGradient id="pulseGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isMonochrome ? "#6b7280" : "#059669"} />
              <stop offset="100%" stopColor={isMonochrome ? "#4b5563" : "#047857"} />
            </linearGradient>
          </defs>
          <rect width="40" height="40" rx="8" fill="url(#pulseGradient)" />
          <circle cx="20" cy="20" r="14" stroke="white" strokeWidth="1.5" fill="none" opacity="0.3" />
          <path
            d="M12 20h2l2-6 2 12 2-8 2 4 2-2h2"
            stroke="white"
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="20" cy="20" r="2" fill="white" opacity="0.8" />
        </svg>
      </div>
      <div className="flex flex-col">
        <span className={cn("font-bold text-base tracking-tight", isMonochrome ? "text-gray-600" : "text-gray-900")}>
          PULSE
        </span>
        <span className={cn("text-xs font-medium tracking-wide", isMonochrome ? "text-gray-500" : "text-emerald-600")}>
          EVENTS AFRICA
        </span>
      </div>
    </div>
  )
}

export function TalentHouseLogo({ className, variant = "color" }: SponsorLogoProps) {
  const isMonochrome = variant === "monochrome"

  return (
    <div className={cn("flex items-center space-x-3", className)}>
      <div className="relative">
        <svg width="40" height="40" viewBox="0 0 40 40" className="transition-all duration-200">
          <defs>
            <linearGradient id="talentGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isMonochrome ? "#6b7280" : "#3b82f6"} />
              <stop offset="100%" stopColor={isMonochrome ? "#4b5563" : "#1d4ed8"} />
            </linearGradient>
          </defs>
          <rect width="40" height="40" rx="8" fill="url(#talentGradient)" />
          <path d="M8 28h24l-3-8H11l-3 8z" fill="white" />
          <path d="M14 20V14l6-3 6 3v6" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" />
          <circle cx="20" cy="12" r="1.5" fill="white" />
          <path d="M16 24h8" stroke={isMonochrome ? "#4b5563" : "#1d4ed8"} strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
      <div className="flex flex-col">
        <span className={cn("font-bold text-base tracking-tight", isMonochrome ? "text-gray-600" : "text-gray-900")}>
          TalentHouse
        </span>
        <span className={cn("text-xs font-medium", isMonochrome ? "text-gray-500" : "text-blue-600")}>FOUNDATION</span>
      </div>
    </div>
  )
}

export function NairobiMusicHubLogo({ className, variant = "color" }: SponsorLogoProps) {
  const isMonochrome = variant === "monochrome"

  return (
    <div className={cn("flex items-center space-x-3", className)}>
      <div className="relative">
        <svg width="40" height="40" viewBox="0 0 40 40" className="transition-all duration-200">
          <defs>
            <linearGradient id="musicGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isMonochrome ? "#6b7280" : "#dc2626"} />
              <stop offset="100%" stopColor={isMonochrome ? "#4b5563" : "#991b1b"} />
            </linearGradient>
          </defs>
          <rect width="40" height="40" rx="8" fill="url(#musicGradient)" />
          <circle cx="20" cy="20" r="12" stroke="white" strokeWidth="1" fill="none" opacity="0.3" />
          <path d="M15 12v16l10-4V8l-10 4z" fill="white" />
          <circle cx="15" cy="26" r="2" fill="white" />
          <circle cx="25" cy="22" r="2" fill="white" />
        </svg>
      </div>
      <div className="flex flex-col">
        <span className={cn("font-bold text-base tracking-tight", isMonochrome ? "text-gray-600" : "text-gray-900")}>
          Nairobi
        </span>
        <span className={cn("text-xs font-medium", isMonochrome ? "text-gray-500" : "text-red-600")}>MUSIC HUB</span>
      </div>
    </div>
  )
}

export function EastAfricaCreativeLogo({ className, variant = "color" }: SponsorLogoProps) {
  const isMonochrome = variant === "monochrome"

  return (
    <div className={cn("flex items-center space-x-3", className)}>
      <div className="relative">
        <svg width="40" height="40" viewBox="0 0 40 40" className="transition-all duration-200">
          <defs>
            <linearGradient id="creativeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isMonochrome ? "#6b7280" : "#7c3aed"} />
              <stop offset="100%" stopColor={isMonochrome ? "#4b5563" : "#5b21b6"} />
            </linearGradient>
          </defs>
          <rect width="40" height="40" rx="8" fill="url(#creativeGradient)" />
          <path d="M20 8l8 8-8 8-8-8 8-8z" fill="white" opacity="0.9" />
          <path d="M20 12l4 4-4 4-4-4 4-4z" fill={isMonochrome ? "#4b5563" : "#5b21b6"} />
          <circle cx="12" cy="12" r="2" fill="white" opacity="0.7" />
          <circle cx="28" cy="12" r="2" fill="white" opacity="0.7" />
          <circle cx="12" cy="28" r="2" fill="white" opacity="0.7" />
          <circle cx="28" cy="28" r="2" fill="white" opacity="0.7" />
        </svg>
      </div>
      <div className="flex flex-col">
        <span className={cn("font-bold text-base tracking-tight", isMonochrome ? "text-gray-600" : "text-gray-900")}>
          East Africa
        </span>
        <span className={cn("text-xs font-medium", isMonochrome ? "text-gray-500" : "text-purple-600")}>CREATIVE</span>
      </div>
    </div>
  )
}

export function StarConnectLogo({ className, variant = "color" }: SponsorLogoProps) {
  const isMonochrome = variant === "monochrome"

  return (
    <div className={cn("flex items-center space-x-3", className)}>
      <div className="relative">
        <svg width="40" height="40" viewBox="0 0 40 40" className="transition-all duration-200">
          <defs>
            <linearGradient id="starGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isMonochrome ? "#6b7280" : "#f59e0b"} />
              <stop offset="100%" stopColor={isMonochrome ? "#4b5563" : "#d97706"} />
            </linearGradient>
          </defs>
          <rect width="40" height="40" rx="8" fill="url(#starGradient)" />
          <path d="M20 10l3 6h6l-5 4 2 6-6-4-6 4 2-6-5-4h6l3-6z" fill="white" />
          <circle cx="10" cy="20" r="1.5" fill="white" opacity="0.8" />
          <circle cx="30" cy="20" r="1.5" fill="white" opacity="0.8" />
          <line x1="12" y1="20" x2="16" y2="20" stroke="white" strokeWidth="1.5" opacity="0.8" />
          <line x1="24" y1="20" x2="28" y2="20" stroke="white" strokeWidth="1.5" opacity="0.8" />
        </svg>
      </div>
      <div className="flex flex-col">
        <span className={cn("font-bold text-base tracking-tight", isMonochrome ? "text-gray-600" : "text-gray-900")}>
          StarConnect
        </span>
        <span className={cn("text-xs font-medium", isMonochrome ? "text-gray-500" : "text-amber-600")}>NETWORK</span>
      </div>
    </div>
  )
}

export function VibeFMLogo({ className, variant = "color" }: SponsorLogoProps) {
  const isMonochrome = variant === "monochrome"

  return (
    <div className={cn("flex items-center space-x-3", className)}>
      <div className="relative">
        <svg width="40" height="40" viewBox="0 0 40 40" className="transition-all duration-200">
          <rect width="40" height="40" rx="8" fill={isMonochrome ? "#6b7280" : "#000000"} />
          <circle
            cx="20"
            cy="20"
            r="12"
            stroke={isMonochrome ? "#d1d5db" : "#10b981"}
            strokeWidth="2"
            fill="none"
            opacity="0.6"
          />
          <circle
            cx="20"
            cy="20"
            r="8"
            stroke={isMonochrome ? "#d1d5db" : "#10b981"}
            strokeWidth="2"
            fill="none"
            opacity="0.8"
          />
          <circle cx="20" cy="20" r="4" fill={isMonochrome ? "#d1d5db" : "#10b981"} />
          <path d="M8 15h4v10H8z" fill={isMonochrome ? "#d1d5db" : "#10b981"} opacity="0.7" />
          <path d="M28 18h4v4h-4z" fill={isMonochrome ? "#d1d5db" : "#10b981"} opacity="0.7" />
        </svg>
      </div>
      <div className="flex flex-col">
        <span className={cn("font-bold text-base tracking-tight", isMonochrome ? "text-gray-600" : "text-gray-900")}>
          VIBE FM
        </span>
        <span className={cn("text-xs font-medium", isMonochrome ? "text-gray-500" : "text-emerald-600")}>99.3</span>
      </div>
    </div>
  )
}

export function StageLightLogo({ className, variant = "color" }: SponsorLogoProps) {
  const isMonochrome = variant === "monochrome"

  return (
    <div className={cn("flex items-center space-x-3", className)}>
      <div className="relative">
        <svg width="40" height="40" viewBox="0 0 40 40" className="transition-all duration-200">
          <defs>
            <linearGradient id="stageGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isMonochrome ? "#6b7280" : "#374151"} />
              <stop offset="100%" stopColor={isMonochrome ? "#4b5563" : "#1f2937"} />
            </linearGradient>
          </defs>
          <rect width="40" height="40" rx="8" fill="url(#stageGradient)" />
          <path d="M20 8L10 20h20L20 8z" fill={isMonochrome ? "#d1d5db" : "#fbbf24"} opacity="0.9" />
          <path d="M14 20h12v12h-12V20z" fill={isMonochrome ? "#d1d5db" : "#e5e7eb"} />
          <circle cx="20" cy="14" r="2" fill={isMonochrome ? "#4b5563" : "#374151"} />
          <path d="M18 26h4" stroke={isMonochrome ? "#4b5563" : "#374151"} strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
      <div className="flex flex-col">
        <span className={cn("font-bold text-base tracking-tight", isMonochrome ? "text-gray-600" : "text-gray-900")}>
          StageLight
        </span>
        <span className={cn("text-xs font-medium", isMonochrome ? "text-gray-500" : "text-gray-600")}>AFRICA</span>
      </div>
    </div>
  )
}

interface SponsorGridProps {
  variant?: "color" | "monochrome"
  className?: string
  sponsors?: ("pulse" | "talenthouse" | "nairobi" | "eastafrica" | "starconnect" | "vibefm" | "stagelight")[]
  layout?: "grid" | "hero" | "footer"
}

export function SponsorGrid({ variant = "color", className, sponsors, layout = "grid" }: SponsorGridProps) {
  const allSponsors = sponsors || [
    "pulse",
    "talenthouse",
    "nairobi",
    "eastafrica",
    "starconnect",
    "vibefm",
    "stagelight",
  ]

  const getLayoutClasses = () => {
    switch (layout) {
      case "hero":
        return "flex flex-wrap justify-center items-center gap-6 md:gap-8"
      case "footer":
        return "grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 items-center"
      default:
        return "grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 items-center"
    }
  }

  return (
    <div className={cn(getLayoutClasses(), className)}>
      {allSponsors.includes("pulse") && (
        <div className="hover:scale-105 transition-transform duration-200">
          <PulseEventsLogo variant={variant} />
        </div>
      )}
      {allSponsors.includes("talenthouse") && (
        <div className="hover:scale-105 transition-transform duration-200">
          <TalentHouseLogo variant={variant} />
        </div>
      )}
      {allSponsors.includes("nairobi") && (
        <div className="hover:scale-105 transition-transform duration-200">
          <NairobiMusicHubLogo variant={variant} />
        </div>
      )}
      {allSponsors.includes("eastafrica") && (
        <div className="hover:scale-105 transition-transform duration-200">
          <EastAfricaCreativeLogo variant={variant} />
        </div>
      )}
      {allSponsors.includes("starconnect") && (
        <div className="hover:scale-105 transition-transform duration-200">
          <StarConnectLogo variant={variant} />
        </div>
      )}
      {allSponsors.includes("vibefm") && (
        <div className="hover:scale-105 transition-transform duration-200">
          <VibeFMLogo variant={variant} />
        </div>
      )}
      {allSponsors.includes("stagelight") && (
        <div className="hover:scale-105 transition-transform duration-200">
          <StageLightLogo variant={variant} />
        </div>
      )}
    </div>
  )
}
