"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { LoadingSpinner } from "@/components/ui/loading-spinner"
import { supabase } from "@/lib/supabase/client"
import { Users, Eye, Edit, Trash2 } from "lucide-react"

interface Artist {
  id: string
  name: string
  bio: string
  image_url: string | null
  campaign_id: string
  vote_count: number
  created_at: string
}

export function ArtistManagement() {
  const [artists, setArtists] = useState<Artist[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadArtists()
  }, [])

  const loadArtists = async () => {
    try {
      const { data: artistsData, error } = await supabase
        .from("artists")
        .select("*")
        .order("vote_count", { ascending: false })

      if (error) throw error
      setArtists(artistsData || [])
    } catch (error) {
      console.error("Failed to load artists:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const getVoteLevel = (votes: number) => {
    if (votes >= 100)
      return { label: "High", color: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300" }
    if (votes >= 50)
      return { label: "Medium", color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300" }
    return { label: "Low", color: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300" }
  }

  if (isLoading) {
    return (
      <Card className="card-glow">
        <CardHeader>
          <CardTitle className="font-heading text-xl flex items-center">
            <Users className="h-5 w-5 mr-2 text-primary" />
            Artist Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center p-8">
            <LoadingSpinner className="mr-2" />
            <span className="text-muted-foreground">Loading artists...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="card-glow">
      <CardHeader>
        <CardTitle className="font-heading text-xl flex items-center">
          <Users className="h-5 w-5 mr-2 text-primary" />
          Artist Management
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {artists.length === 0 ? (
            <div className="text-center py-8">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No artists registered yet</p>
            </div>
          ) : (
            artists.map((artist) => {
              const voteLevel = getVoteLevel(artist.vote_count || 0)
              return (
                <div
                  key={artist.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center space-x-4 flex-1">
                    <img
                      src={artist.image_url || "/placeholder.svg"}
                      alt={artist.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-medium truncate">{artist.name}</h4>
                        <Badge className={voteLevel.color}>{voteLevel.label}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground truncate">{artist.bio}</p>
                      <div className="flex items-center space-x-4 mt-1 text-xs text-muted-foreground">
                        <span>Votes: {artist.vote_count || 0}</span>
                        <span>Campaign: {artist.campaign_id}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button size="sm" variant="ghost" className="hover-lift">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="ghost" className="hover-lift">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="ghost" className="hover-lift text-destructive hover:text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </CardContent>
    </Card>
  )
}
