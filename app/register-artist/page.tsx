"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { Header } from "@/components/layout/header"
import { ArtistRegistrationForm } from "@/components/forms/artist-registration-form"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { campaignsApi } from "@/lib/api"
import { Calendar, Clock, Users, AlertCircle, Timer, CheckCircle } from "lucide-react"

interface CampaignWithStatus {
  id: string
  name: string
  subtitle?: string
  description: string | null
  start_date: string
  end_date: string
  registration_start_date?: string
  registration_end_date?: string
  voting_start_date?: string
  voting_end_date?: string
  registration_status: "not_started" | "open" | "closed" | "no_campaign"
  voting_status: "not_started" | "open" | "closed"
  time_until_registration_end?: string
  time_until_voting_end?: string
}

export default function RegisterArtistPage() {
  const [campaign, setCampaign] = useState<CampaignWithStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const searchParams = useSearchParams()
  const campaignParam = searchParams.get("campaign")

  useEffect(() => {
    const fetchCampaign = async () => {
      try {
        const campaignData = await campaignsApi.getCurrentCampaignWithStatus()

        if (campaignData) {
          // Validate campaign ID if provided in URL
          if (campaignParam && campaignData.id !== campaignParam) {
            setError("Invalid campaign link or campaign not found")
            return
          }

          // Check registration status
          if (campaignData.registration_status === "not_started") {
            setError(
              `Registration has not started yet. Registration opens on ${new Date(campaignData.registration_start_date!).toLocaleDateString()}`,
            )
            return
          }

          if (campaignData.registration_status === "closed") {
            setError(
              `Registration period has ended. Registration closed on ${new Date(campaignData.registration_end_date!).toLocaleDateString()}`,
            )
            return
          }

          if (campaignData.registration_status !== "open") {
            setError("Registration is not currently available")
            return
          }

          setCampaign(campaignData)
        } else {
          setError("No active campaign available for registration")
        }
      } catch (err) {
        console.error("Error fetching campaign:", err)
        setError("Failed to load campaign information")
      } finally {
        setLoading(false)
      }
    }

    fetchCampaign()
  }, [campaignParam])

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="mx-auto max-w-2xl">
            <div className="animate-pulse space-y-8">
              <div className="h-8 bg-muted rounded w-3/4 mx-auto"></div>
              <div className="h-4 bg-muted rounded w-1/2 mx-auto"></div>
              <div className="h-64 bg-muted rounded"></div>
            </div>
          </div>
        </main>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="mx-auto max-w-2xl">
            <Card className="card-glow">
              <CardContent className="p-8 text-center">
                <div className="mx-auto w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mb-6">
                  <AlertCircle className="h-8 w-8 text-destructive" />
                </div>
                <h3 className="font-heading text-xl font-semibold mb-3">Registration Not Available</h3>
                <p className="text-muted-foreground mb-6">{error}</p>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>• Check back during the registration period</p>
                  <p>• Follow our social media for campaign announcements</p>
                  <p>• Contact support if you believe this is an error</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mx-auto max-w-2xl">
          <div className="text-center mb-8">
            <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl mb-4">Register as an Artist</h1>
            <p className="text-lg text-muted-foreground">
              Join the current campaign and let your fans support you through voting
            </p>
          </div>

          {campaign && (
            <Card className="card-glow mb-8">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-heading text-xl font-semibold mb-2">{campaign.name}</h3>
                    {campaign.subtitle && <p className="text-muted-foreground mb-3">{campaign.subtitle}</p>}
                  </div>
                  <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Registration Open
                  </Badge>
                </div>

                {campaign.description && <p className="text-sm text-muted-foreground mb-4">{campaign.description}</p>}

                <div className="space-y-3 text-sm">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center text-muted-foreground">
                        <Calendar className="h-4 w-4 mr-2 text-primary" />
                        <span>
                          Campaign: {new Date(campaign.start_date).toLocaleDateString()} -{" "}
                          {new Date(campaign.end_date).toLocaleDateString()}
                        </span>
                      </div>
                      {campaign.registration_start_date && campaign.registration_end_date && (
                        <div className="flex items-center text-emerald-600">
                          <Clock className="h-4 w-4 mr-2" />
                          <span>
                            Registration: {new Date(campaign.registration_start_date).toLocaleDateString()} -{" "}
                            {new Date(campaign.registration_end_date).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="space-y-2">
                      {campaign.voting_start_date && campaign.voting_end_date && (
                        <div className="flex items-center text-blue-600">
                          <Users className="h-4 w-4 mr-2" />
                          <span>
                            Voting: {new Date(campaign.voting_start_date).toLocaleDateString()} -{" "}
                            {new Date(campaign.voting_end_date).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {campaign.time_until_registration_end && (
                  <div className="mt-4 p-3 bg-emerald-50 dark:bg-emerald-950 rounded-lg">
                    <div className="flex items-center">
                      <Timer className="h-4 w-4 mr-2 text-emerald-600" />
                      <p className="text-sm text-emerald-700 dark:text-emerald-300 font-medium">
                        Registration closes in: {campaign.time_until_registration_end}
                      </p>
                    </div>
                  </div>
                )}

                {campaign.voting_status === "not_started" && campaign.voting_start_date && (
                  <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-2 text-blue-600" />
                      <p className="text-sm text-blue-700 dark:text-blue-300">
                        Voting starts on: {new Date(campaign.voting_start_date).toLocaleDateString()} at{" "}
                        {new Date(campaign.voting_start_date).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          <ArtistRegistrationForm campaignId={campaign?.id} />

          <div className="mt-12 p-6 bg-muted/30 rounded-lg">
            <h3 className="font-heading text-lg font-semibold mb-3">Campaign Timeline</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start">
                <span className="text-primary mr-2">1.</span>
                <span>
                  <strong>Registration Phase:</strong> Artists register during the registration period
                </span>
              </li>
              <li className="flex items-start">
                <span className="text-primary mr-2">2.</span>
                <span>
                  <strong>Voting Phase:</strong> Public voting opens after registration closes
                </span>
              </li>
              <li className="flex items-start">
                <span className="text-primary mr-2">3.</span>
                <span>
                  <strong>Results:</strong> Winners announced after voting period ends
                </span>
              </li>
              <li className="flex items-start">
                <span className="text-primary mr-2">4.</span>
                <span>
                  <strong>Cleanup:</strong> Campaign data is archived for historical viewing
                </span>
              </li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  )
}
