"use client"

import { useState, useEffect } from "react"
import { Header } from "@/components/layout/header"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { ArrowRight, Users, Zap, Shield, TrendingUp, Calendar, Clock, AlertCircle } from "lucide-react"
import { campaignsApi, type Campaign } from "@/lib/api"
import { SponsorGrid } from "@/components/sponsors/sponsor-logos"

export default function HomePage() {
  const [campaign, setCampaign] = useState<Campaign | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCampaign = async () => {
      try {
        const currentCampaign = await campaignsApi.getCurrentCampaign()
        setCampaign(currentCampaign)
      } catch (error) {
        console.error("Error fetching campaign:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchCampaign()
  }, [])

  const isRegistrationOpen = (campaign: Campaign) => {
    const now = new Date()
    const registrationDeadline = new Date(campaign.registration_deadline || campaign.end_date)
    return campaign.is_active && now < registrationDeadline
  }

  const isVotingOpen = (campaign: Campaign) => {
    const now = new Date()
    const registrationDeadline = new Date(campaign.registration_deadline || campaign.start_date)
    const endDate = new Date(campaign.end_date)
    return campaign.is_active && now >= registrationDeadline && now < endDate
  }

  const getTimeUntil = (targetDate: string) => {
    const now = new Date()
    const target = new Date(targetDate)
    const diff = target.getTime() - now.getTime()

    if (diff <= 0) return null

    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))

    if (days > 0) return `${days}d ${hours}h`
    if (hours > 0) return `${hours}h ${minutes}m`
    return `${minutes}m`
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {!loading && (
        <section className="border-b bg-muted/30">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
            {campaign ? (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center space-x-4">
                  <div>
                    <h3 className="font-heading font-semibold text-lg">{campaign.title}</h3>
                    {campaign.subtitle && <p className="text-sm text-muted-foreground">{campaign.subtitle}</p>}
                  </div>
                  <div className="flex items-center space-x-2">
                    {isRegistrationOpen(campaign) && (
                      <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300">
                        <Clock className="h-3 w-3 mr-1" />
                        Registration Open
                      </Badge>
                    )}
                    {isVotingOpen(campaign) && (
                      <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
                        <TrendingUp className="h-3 w-3 mr-1" />
                        Voting Open
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                  {isRegistrationOpen(campaign) && campaign.registration_deadline && (
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      Registration ends: {new Date(campaign.registration_deadline).toLocaleDateString()}
                    </div>
                  )}
                  {isVotingOpen(campaign) && (
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      Voting ends: {new Date(campaign.end_date).toLocaleDateString()}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center space-x-2 text-muted-foreground">
                <AlertCircle className="h-4 w-4" />
                <span className="text-sm">No active campaign at the moment. Check back soon!</span>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 sm:py-32">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="font-heading text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
              Vote for Your
              <span className="text-primary block mt-2">Favorite Artists</span>
            </h1>
            <p className="mt-6 text-lg leading-8 text-muted-foreground sm:text-xl max-w-2xl mx-auto">
              The modern fintech platform that lets you support artists with mobile money. Fast, secure, and built for
              the next generation of music lovers.
            </p>

            <div className="mt-10 mb-8">
              <div className="text-center mb-6">
                <span className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                  Trusted by Leading Organizations
                </span>
              </div>
              <SponsorGrid
                layout="hero"
                sponsors={["pulse", "talenthouse", "nairobi", "eastafrica", "starconnect"]}
                className="justify-center"
              />
            </div>

            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              {campaign && isVotingOpen(campaign) ? (
                <Button asChild size="lg" className="hover-lift text-lg px-8 py-6">
                  <Link href="/vote">
                    Vote Now
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
              ) : (
                <Button disabled size="lg" className="text-lg px-8 py-6">
                  {campaign && isRegistrationOpen(campaign) ? "Voting Opens Soon" : "No Active Voting"}
                </Button>
              )}

              {campaign && isRegistrationOpen(campaign) ? (
                <Button asChild variant="outline" size="lg" className="hover-lift text-lg px-8 py-6 bg-transparent">
                  <Link href="/register-artist">Register as Artist</Link>
                </Button>
              ) : (
                <Button disabled variant="outline" size="lg" className="text-lg px-8 py-6 bg-transparent">
                  {campaign ? "Registration Closed" : "No Active Campaign"}
                </Button>
              )}
            </div>

            {campaign && (
              <div className="mt-8 p-4 bg-muted/50 rounded-lg max-w-md mx-auto">
                {isRegistrationOpen(campaign) && campaign.registration_deadline && (
                  <p className="text-sm text-muted-foreground">
                    <Clock className="h-4 w-4 inline mr-1" />
                    Registration closes in:{" "}
                    <span className="font-mono font-medium">
                      {getTimeUntil(campaign.registration_deadline) || "Soon"}
                    </span>
                  </p>
                )}
                {isVotingOpen(campaign) && (
                  <p className="text-sm text-muted-foreground">
                    <TrendingUp className="h-4 w-4 inline mr-1" />
                    Voting ends in:{" "}
                    <span className="font-mono font-medium">{getTimeUntil(campaign.end_date) || "Soon"}</span>
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Background decoration */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute left-1/2 top-0 -translate-x-1/2 blur-3xl opacity-20">
            <div className="aspect-[1155/678] w-[72.1875rem] bg-gradient-to-tr from-primary to-primary/50 rotate-[30deg]" />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 sm:py-32 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center mb-16">
            <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">Why Choose Votely?</h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Built for the digital generation with cutting-edge fintech technology
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="card-glow hover-lift border-0 bg-card/50 backdrop-blur">
              <CardContent className="p-6 text-center">
                <div className="mx-auto w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Zap className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-heading text-lg font-semibold mb-2">Lightning Fast</h3>
                <p className="text-sm text-muted-foreground">
                  Vote in seconds with our optimized mobile money integration
                </p>
              </CardContent>
            </Card>

            <Card className="card-glow hover-lift border-0 bg-card/50 backdrop-blur">
              <CardContent className="p-6 text-center">
                <div className="mx-auto w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Shield className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-heading text-lg font-semibold mb-2">Secure & Safe</h3>
                <p className="text-sm text-muted-foreground">Bank-grade security protects every transaction and vote</p>
              </CardContent>
            </Card>

            <Card className="card-glow hover-lift border-0 bg-card/50 backdrop-blur">
              <CardContent className="p-6 text-center">
                <div className="mx-auto w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-heading text-lg font-semibold mb-2">Community Driven</h3>
                <p className="text-sm text-muted-foreground">
                  Join thousands of music lovers supporting their favorite artists
                </p>
              </CardContent>
            </Card>

            <Card className="card-glow hover-lift border-0 bg-card/50 backdrop-blur">
              <CardContent className="p-6 text-center">
                <div className="mx-auto w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <TrendingUp className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-heading text-lg font-semibold mb-2">Campaign Based</h3>
                <p className="text-sm text-muted-foreground">
                  Participate in time-limited campaigns with clear registration and voting periods
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 sm:py-32">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center mb-16">
            <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">How It Works</h2>
            <p className="mt-4 text-lg text-muted-foreground">Three simple steps to support your favorite artists</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="mx-auto w-16 h-16 bg-primary rounded-full flex items-center justify-center mb-6 text-primary-foreground font-bold text-xl">
                1
              </div>
              <h3 className="font-heading text-xl font-semibold mb-3">Choose Your Artist</h3>
              <p className="text-muted-foreground">
                Browse through active campaigns and select the artist you want to support
              </p>
            </div>

            <div className="text-center">
              <div className="mx-auto w-16 h-16 bg-primary rounded-full flex items-center justify-center mb-6 text-primary-foreground font-bold text-xl">
                2
              </div>
              <h3 className="font-heading text-xl font-semibold mb-3">Enter Your Details</h3>
              <p className="text-muted-foreground">Provide your mobile number and choose how many votes to cast</p>
            </div>

            <div className="text-center">
              <div className="mx-auto w-16 h-16 bg-primary rounded-full flex items-center justify-center mb-6 text-primary-foreground font-bold text-xl">
                3
              </div>
              <h3 className="font-heading text-xl font-semibold mb-3">Vote & Support</h3>
              <p className="text-muted-foreground">
                Complete your vote with mobile money and watch the results update live
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 sm:py-32 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
              Ready to Make Your Voice Heard?
            </h2>
            <p className="mt-4 text-lg opacity-90">
              Join the movement and support the artists shaping the future of music
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              {campaign && isVotingOpen(campaign) ? (
                <Button asChild size="lg" variant="secondary" className="hover-lift text-lg px-8 py-6">
                  <Link href="/vote">
                    Start Voting Now
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
              ) : (
                <Button disabled size="lg" variant="secondary" className="text-lg px-8 py-6">
                  {campaign && isRegistrationOpen(campaign) ? "Voting Opens Soon" : "No Active Voting"}
                </Button>
              )}

              {campaign && isRegistrationOpen(campaign) ? (
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="hover-lift text-lg px-8 py-6 border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary bg-transparent"
                >
                  <Link href="/register-artist">Join as Artist</Link>
                </Button>
              ) : (
                <Button
                  disabled
                  variant="outline"
                  size="lg"
                  className="text-lg px-8 py-6 border-primary-foreground text-primary-foreground bg-transparent"
                >
                  {campaign ? "Registration Closed" : "No Active Campaign"}
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                  <span className="text-primary-foreground font-bold text-lg">V</span>
                </div>
                <span className="font-heading text-xl font-bold">Votely</span>
              </div>
              <p className="text-muted-foreground max-w-md">
                The modern fintech platform empowering music lovers to support their favorite artists through secure
                mobile money voting.
              </p>
            </div>

            <div>
              <h4 className="font-heading font-semibold mb-4">Platform</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="/vote" className="hover:text-foreground transition-colors">
                    Vote
                  </Link>
                </li>
                <li>
                  <Link href="/register-artist" className="hover:text-foreground transition-colors">
                    Register Artist
                  </Link>
                </li>
                <li>
                  <Link href="/admin" className="hover:text-foreground transition-colors">
                    Admin
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-heading font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="#" className="hover:text-foreground transition-colors">
                    Help Center
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-foreground transition-colors">
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-foreground transition-colors">
                    Privacy Policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
            <p>&copy; 2024 Votely. All rights reserved. Built for the next generation of music lovers.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
