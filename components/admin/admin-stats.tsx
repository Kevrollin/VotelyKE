"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { LoadingSpinner } from "@/components/ui/loading-spinner"
import { supabase } from "@/lib/supabase/client"
import { Users, Heart, TrendingUp, DollarSign } from "lucide-react"

interface Stats {
  totalArtists: number
  totalVotes: number
  activeVoters: number
  revenue: number
}

export function AdminStats() {
  const [stats, setStats] = useState<Stats>({
    totalArtists: 0,
    totalVotes: 0,
    activeVoters: 0,
    revenue: 0,
  })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadStats()
    // Update stats every 30 seconds
    const interval = setInterval(loadStats, 30000)
    return () => clearInterval(interval)
  }, [])

  const loadStats = async () => {
    try {
      const [artistsResult, votesResult] = await Promise.all([
        supabase.from("artists").select("*"),
        supabase.from("votes").select("vote_count").single(),
      ])

      const artists = artistsResult.data || []
      const totalVotes = artists.reduce((sum, artist) => sum + (artist.vote_count || 0), 0)

      // Get unique voters count
      const { data: uniqueVoters } = await supabase
        .from("votes")
        .select("phone_number", { count: "exact" })
        .neq("phone_number", null)

      setStats({
        totalArtists: artists.length,
        totalVotes,
        activeVoters: uniqueVoters?.length || 0,
        revenue: totalVotes * 0.5, // $0.50 per vote
      })
    } catch (error) {
      console.error("Failed to load stats:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const statCards = [
    {
      title: "Total Artists",
      value: stats.totalArtists,
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-50 dark:bg-blue-950",
    },
    {
      title: "Total Votes",
      value: stats.totalVotes.toLocaleString(),
      icon: Heart,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      title: "Active Voters",
      value: stats.activeVoters.toLocaleString(),
      icon: TrendingUp,
      color: "text-green-600",
      bgColor: "bg-green-50 dark:bg-green-950",
    },
    {
      title: "Revenue",
      value: `$${stats.revenue.toFixed(2)}`,
      icon: DollarSign,
      color: "text-yellow-600",
      bgColor: "bg-yellow-50 dark:bg-yellow-950",
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statCards.map((stat, index) => (
        <Card key={index} className="card-glow hover-lift">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
            <div className={`p-2 rounded-lg ${stat.bgColor}`}>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? <LoadingSpinner size="sm" /> : <div className="text-2xl font-bold">{stat.value}</div>}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
