"use client"

import { useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { LoadingSpinner } from "@/components/ui/loading-spinner"
import { useArtists } from "@/hooks/use-artists"
import { Trophy, TrendingUp, Users } from "lucide-react"

export function ArtistLeaderboard() {
  const { artists, isLoading, refreshArtists } = useArtists()

  useEffect(() => {
    // Set up polling for real-time updates
    const interval = setInterval(() => {
      refreshArtists()
    }, 10000) // Update every 10 seconds
    return () => clearInterval(interval)
  }, [refreshArtists])

  const getRankIcon = (index: number) => {
    switch (index) {
      case 0:
        return <Trophy className="h-5 w-5 text-yellow-500" />
      case 1:
        return <Trophy className="h-5 w-5 text-gray-400" />
      case 2:
        return <Trophy className="h-5 w-5 text-amber-600" />
      default:
        return <span className="text-muted-foreground font-bold">#{index + 1}</span>
    }
  }

  const getProgressPercentage = (votes: number, maxVotes: number) => {
    if (maxVotes === 0) return 0
    return Math.min((votes / maxVotes) * 100, 100)
  }

  const maxVotes = Math.max(...artists.map((a) => a.vote_count || 0), 1)

  if (isLoading) {
    return (
      <Card className="card-glow">
        <CardHeader>
          <CardTitle className="font-heading text-xl flex items-center">
            <TrendingUp className="h-5 w-5 mr-2 text-primary" />
            Live Leaderboard
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center p-8">
            <LoadingSpinner className="mr-2" />
            <span className="text-muted-foreground">Loading leaderboard...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="card-glow">
      <CardHeader>
        <CardTitle className="font-heading text-xl flex items-center">
          <TrendingUp className="h-5 w-5 mr-2 text-primary" />
          Live Leaderboard
        </CardTitle>
        <p className="text-sm text-muted-foreground">Updates every 10 seconds</p>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {artists.length === 0 ? (
            <div className="text-center py-8">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No artists registered yet</p>
            </div>
          ) : (
            artists.map((artist, index) => (
              <div
                key={artist.id}
                className="flex items-center space-x-4 p-4 rounded-lg bg-muted/20 hover:bg-muted/40 transition-colors"
              >
                {/* Rank */}
                <div className="flex-shrink-0 w-8 flex justify-center">{getRankIcon(index)}</div>

                {/* Artist Info */}
                <div className="flex items-center space-x-3 flex-1 min-w-0">
                  <img
                    src={artist.image_url || "/placeholder.svg"}
                    alt={artist.name}
                    className="w-12 h-12 rounded-full object-cover flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium truncate">{artist.name}</h4>
                    <p className="text-sm text-muted-foreground truncate">{artist.bio}</p>
                  </div>
                </div>

                {/* Vote Count & Progress */}
                <div className="flex-shrink-0 text-right">
                  <div className="font-bold text-primary">{artist.vote_count || 0}</div>
                  <div className="text-xs text-muted-foreground">votes</div>

                  {/* Progress Bar */}
                  <div className="w-16 h-2 bg-muted rounded-full mt-1 overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all duration-500 ease-out"
                      style={{
                        width: `${getProgressPercentage(artist.vote_count || 0, maxVotes)}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {artists.length > 0 && (
          <div className="mt-6 p-4 bg-primary/5 rounded-lg">
            <p className="text-sm text-center text-muted-foreground">
              Total votes cast:{" "}
              <span className="font-semibold text-foreground">
                {artists.reduce((sum, artist) => sum + (artist.vote_count || 0), 0)}
              </span>
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
