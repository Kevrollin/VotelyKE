"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Trophy, Calendar, Crown, Medal, Award } from "lucide-react"
import { campaignsApi } from "@/lib/api"
import { toast } from "@/hooks/use-toast"
import { StarConnectLogo, VibeFMLogo } from "@/components/sponsors/sponsor-logos"

interface EndedCampaign {
  id: string
  name: string
  subtitle?: string
  description: string | null
  start_date: string
  end_date: string
  status: string
  winner?: {
    id: string
    name: string
    bio: string
    image_url: string
  }
}

export function CampaignResults() {
  const [endedCampaigns, setEndedCampaigns] = useState<EndedCampaign[]>([])
  const [loading, setLoading] = useState(true)
  const [processingCleanup, setProcessingCleanup] = useState(false)

  const fetchEndedCampaigns = async () => {
    try {
      const campaigns = await campaignsApi.getEndedCampaigns()
      setEndedCampaigns(campaigns)
    } catch (error) {
      console.error("Error fetching ended campaigns:", error)
      toast({
        title: "Error",
        description: "Failed to load campaign results",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const processEndedCampaigns = async () => {
    setProcessingCleanup(true)
    try {
      await campaignsApi.processEndedCampaigns()
      toast({
        title: "Success",
        description: "Processed ended campaigns and determined winners",
      })
      fetchEndedCampaigns()
    } catch (error) {
      console.error("Error processing ended campaigns:", error)
      toast({
        title: "Error",
        description: "Failed to process ended campaigns",
        variant: "destructive",
      })
    } finally {
      setProcessingCleanup(false)
    }
  }

  useEffect(() => {
    fetchEndedCampaigns()
  }, [])

  if (loading) {
    return (
      <Card className="card-glow">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-1/4"></div>
            <div className="h-20 bg-muted rounded"></div>
            <div className="h-20 bg-muted rounded"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="card-glow">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="font-heading text-xl flex items-center">
            <Trophy className="h-5 w-5 mr-2 text-primary" />
            Campaign Results
          </CardTitle>
          <Button onClick={processEndedCampaigns} disabled={processingCleanup} size="sm" variant="outline">
            {processingCleanup ? "Processing..." : "Process Ended Campaigns"}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {endedCampaigns.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Trophy className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No ended campaigns yet</p>
            </div>
          ) : (
            endedCampaigns.map((campaign) => (
              <div
                key={campaign.id}
                className="flex items-center justify-between p-4 border rounded-lg bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-950 dark:to-orange-950"
              >
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <div>
                      <h4 className="font-medium flex items-center">
                        <Crown className="h-4 w-4 mr-2 text-yellow-600" />
                        {campaign.name}
                      </h4>
                      {campaign.subtitle && <p className="text-sm text-muted-foreground">{campaign.subtitle}</p>}
                    </div>
                    <Badge className="bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300">
                      <Award className="h-3 w-3 mr-1" />
                      Ended
                    </Badge>
                  </div>

                  <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-3">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      Ended: {new Date(campaign.end_date).toLocaleDateString()}
                    </div>
                  </div>

                  {campaign.winner ? (
                    <div className="flex items-center space-x-3 p-3 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
                      <div className="w-10 h-10 bg-yellow-200 dark:bg-yellow-800 rounded-full flex items-center justify-center">
                        <Medal className="h-5 w-5 text-yellow-700 dark:text-yellow-300" />
                      </div>
                      <div>
                        <p className="font-medium text-yellow-800 dark:text-yellow-200">
                          Winner: {campaign.winner.name}
                        </p>
                        <p className="text-sm text-yellow-700 dark:text-yellow-300">{campaign.winner.bio}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 bg-gray-100 dark:bg-gray-900 rounded-lg">
                      <p className="text-sm text-gray-600 dark:text-gray-400">No winner determined</p>
                    </div>
                  )}
                </div>

                <div className="text-right ml-4">
                  <div className="flex items-center text-yellow-600">
                    <Trophy className="h-4 w-4 mr-1" />
                    <span className="text-sm font-medium">Campaign Complete</span>
                  </div>
                </div>
              </div>
            ))
          )}

          {endedCampaigns.length > 0 && (
            <div className="mt-6 pt-6 border-t text-center">
              <p className="text-sm text-muted-foreground mb-4">This contest is brought to you by</p>
              <div className="flex items-center justify-center space-x-6">
                <StarConnectLogo className="hover:scale-105 transition-transform duration-200" />
                <VibeFMLogo className="hover:scale-105 transition-transform duration-200" />
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
