"use client"

import { Header } from "@/components/layout/header"
import { AdminStats } from "@/components/admin/admin-stats"
import { ArtistManagement } from "@/components/admin/artist-management"
import { VoteTransactions } from "@/components/admin/vote-transactions"
import { CampaignOverview } from "@/components/admin/campaign-overview"
import { CampaignResults } from "@/components/admin/campaign-results"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { isAdminAuthenticatedClient } from "@/lib/admin-auth-client"

export default function AdminPage() {
  const router = useRouter()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const authenticated = isAdminAuthenticatedClient()
    if (!authenticated) {
      router.push("/admin/login")
    } else {
      setIsAuthenticated(true)
    }
    setIsLoading(false)
  }, [router])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Checking authentication...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mx-auto max-w-7xl">
          {/* Header Section */}
          <div className="mb-8">
            <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl mb-2">Admin Dashboard</h1>
            <p className="text-lg text-muted-foreground">Manage campaigns, artists, and monitor voting activity</p>
          </div>

          {/* Stats Overview */}
          <div className="mb-8">
            <AdminStats />
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            {/* Left Column - Campaign & Artists */}
            <div className="xl:col-span-2 space-y-8">
              <CampaignOverview />
              <CampaignResults />
              <ArtistManagement />
            </div>

            {/* Right Column - Transactions */}
            <div className="xl:col-span-1">
              <VoteTransactions />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
