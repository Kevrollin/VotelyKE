"use client"

import { useState, useEffect } from "react"
import { Header } from "@/components/layout/header"
import { VotingForm } from "@/components/forms/voting-form"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { campaignsApi } from "@/lib/api"
import { Calendar, Clock, AlertCircle, BarChart3, Timer, Users } from "lucide-react"
import { SponsorGrid } from "@/components/sponsors/sponsor-logos"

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

export default function VotePage() {
  const [campaign, setCampaign] = useState<CampaignWithStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [timeLeft, setTimeLeft] = useState<string>("")

  useEffect(() => {
    const fetchCampaign = async () => {
      try {
        const campaignData = await campaignsApi.getCurrentCampaignWithStatus()

        if (campaignData) {
          if (campaignData.voting_status === "not_started") {
            const votingStartDate = campaignData.voting_start_date
              ? new Date(campaignData.voting_start_date).toLocaleDateString()
              : "TBD"
            setError(
              `Voting has not started yet. ${
                campaignData.registration_status === "open"
                  ? "Artist registration is still open."
                  : `Voting starts on ${votingStartDate}.`
              }`,
            )
            return
          }

          if (campaignData.voting_status === "closed") {
            setError("Voting period has ended for this campaign")
            return
          }

          if (campaignData.voting_status !== "open") {
            setError("Voting is not currently available")
            return
          }

          setCampaign(campaignData)
        } else {
          setError("No active voting campaign available")
        }
      } catch (err) {
        console.error("Error fetching campaign:", err)
        setError("Failed to load campaign information")
      } finally {
        setLoading(false)
      }
    }

    fetchCampaign()
  }, [])

  useEffect(() => {
    if (!campaign || !campaign.voting_end_date) return

    const updateCountdown = () => {
      const now = new Date().getTime()
      const endTime = new Date(campaign.voting_end_date!).getTime()
      const difference = endTime - now

      if (difference > 0) {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24))
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60))
        const seconds = Math.floor((difference % (1000 * 60)) / 1000)

        if (days > 0) {
          setTimeLeft(`${days}d ${hours}h ${minutes}m ${seconds}s`)
        } else if (hours > 0) {
          setTimeLeft(`${hours}h ${minutes}m ${seconds}s`)
        } else if (minutes > 0) {
          setTimeLeft(`${minutes}m ${seconds}s`)
        } else {
          setTimeLeft(`${seconds}s`)
        }
      } else {
        setTimeLeft("Voting ended")
        setError("Voting period has ended")
      }
    }

    updateCountdown()
    const interval = setInterval(updateCountdown, 1000)

    return () => clearInterval(interval)
  }, [campaign])

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="mx-auto max-w-6xl">
            <div className="animate-pulse space-y-8">
              <div className="h-8 bg-muted rounded w-3/4 mx-auto"></div>
              <div className="h-4 bg-muted rounded w-1/2 mx-auto"></div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="h-96 bg-muted rounded"></div>
                <div className="h-96 bg-muted rounded"></div>
              </div>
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
                <h3 className="font-heading text-xl font-semibold mb-3">Voting Not Available</h3>
                <p className="text-lg text-muted-foreground mb-6">{error}</p>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>• Voting opens after artist registration closes</p>
                  <p>• Check back when the voting period begins</p>
                  <p>• Follow our updates for campaign announcements</p>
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
        <div className="mx-auto max-w-4xl">
          {/* Header Section */}
          <div className="text-center mb-8">
            <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl mb-4">
              Vote for Your Favorite Artist
            </h1>
            <p className="text-lg text-muted-foreground">
              Support your favorite artists with secure mobile money voting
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
                  <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
                    <BarChart3 className="h-3 w-3 mr-1" />
                    Voting Open
                  </Badge>
                </div>

                {campaign.description && <p className="text-sm text-muted-foreground mb-4">{campaign.description}</p>}

                <div className="space-y-3 text-sm mb-4">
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
                        <div className="flex items-center text-gray-600">
                          <Users className="h-4 w-4 mr-2" />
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
                          <BarChart3 className="h-4 w-4 mr-2" />
                          <span>
                            Voting: {new Date(campaign.voting_start_date).toLocaleDateString()} -{" "}
                            {new Date(campaign.voting_end_date).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {timeLeft && timeLeft !== "Voting ended" && (
                  <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
                    <div className="flex items-center justify-center space-x-2">
                      <Timer className="h-5 w-5 text-blue-600" />
                      <p className="text-blue-700 dark:text-blue-300 font-medium">
                        Voting ends in: <span className="font-mono text-lg">{timeLeft}</span>
                      </p>
                    </div>
                  </div>
                )}

                {campaign.registration_status === "closed" && (
                  <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-950 rounded-lg">
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-2 text-gray-600" />
                      <p className="text-sm text-gray-700 dark:text-gray-300">
                        Artist registration has closed. Voting is now open for registered artists.
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Voting Form */}
          <div className="max-w-2xl mx-auto">
            <VotingForm campaignId={campaign?.id} />
          </div>

          {/* Info Section */}
          <div className="mt-12 p-6 bg-muted/30 rounded-lg">
            <h3 className="font-heading text-lg font-semibold mb-3">How Voting Works</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-muted-foreground">
              <div className="flex items-start">
                <span className="text-primary mr-2 font-bold">1.</span>
                <div>
                  <strong className="text-foreground">Choose Artist:</strong> Select from registered campaign
                  participants
                </div>
              </div>
              <div className="flex items-start">
                <span className="text-primary mr-2 font-bold">2.</span>
                <div>
                  <strong className="text-foreground">Enter Details:</strong> Provide mobile number and vote count
                </div>
              </div>
              <div className="flex items-start">
                <span className="text-primary mr-2 font-bold">3.</span>
                <div>
                  <strong className="text-foreground">Secure Payment:</strong> Complete via mobile money during voting
                  period
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-muted">
              <h4 className="font-medium text-sm mb-2">Voting Period Rules:</h4>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>• Voting is only available during the designated voting period</li>
                <li>• Only artists registered during the registration period can receive votes</li>
                <li>• All votes are final and cannot be changed once submitted</li>
                <li>• Results will be announced after the voting period ends</li>
              </ul>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h4 className="text-sm font-medium text-muted-foreground mb-4">Our Partners</h4>
            <SponsorGrid variant="monochrome" className="justify-center max-w-2xl mx-auto" />
          </div>
        </div>
      </footer>
    </div>
  )
}
