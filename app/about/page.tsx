import { Header } from "@/components/layout/header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  PulseEventsLogo,
  TalentHouseLogo,
  StarConnectLogo,
  VibeFMLogo,
  StageLightLogo,
} from "@/components/sponsors/sponsor-logos"
import { Building2, Heart, Network, Radio, HighlighterIcon as Spotlight } from "lucide-react"

export default function AboutPage() {
  const sponsors = [
    {
      component: PulseEventsLogo,
      name: "Pulse Events Africa",
      role: "Official Entertainment Partner",
      description:
        "Leading entertainment company connecting artists with audiences across Africa through innovative events and digital platforms.",
      icon: Building2,
      color: "emerald",
    },
    {
      component: TalentHouseLogo,
      name: "TalentHouse Foundation",
      role: "Supporting Young Artists",
      description:
        "Non-profit organization dedicated to nurturing and supporting emerging talent in the creative industries.",
      icon: Heart,
      color: "blue",
    },
    {
      component: StarConnectLogo,
      name: "Star Connect Network",
      role: "Connectivity Partner",
      description:
        "Technology network providing seamless connectivity solutions for digital platforms and mobile services.",
      icon: Network,
      color: "yellow",
    },
    {
      component: VibeFMLogo,
      name: "Vibe FM 99.3",
      role: "Media Partner",
      description:
        "Premier radio station broadcasting the latest music trends and supporting local artists across the region.",
      icon: Radio,
      color: "gray",
    },
    {
      component: StageLightLogo,
      name: "StageLight Africa",
      role: "Talent Growth Partner",
      description:
        "Professional talent development agency helping artists build sustainable careers in the entertainment industry.",
      icon: Spotlight,
      color: "slate",
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mx-auto max-w-4xl">
          {/* Header Section */}
          <div className="text-center mb-12">
            <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl mb-4">About Votely</h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              The modern fintech platform empowering music lovers to support their favorite artists through secure
              mobile money voting.
            </p>
          </div>

          {/* Mission Section */}
          <Card className="card-glow mb-12">
            <CardContent className="p-8">
              <h2 className="font-heading text-2xl font-bold mb-4">Our Mission</h2>
              <p className="text-muted-foreground leading-relaxed">
                Votely bridges the gap between artists and their fans through innovative fintech solutions. We believe
                in democratizing music support by making it easy, secure, and accessible for everyone to vote for their
                favorite artists using mobile money. Our platform creates meaningful connections while providing artists
                with the recognition and support they deserve.
              </p>
            </CardContent>
          </Card>

          {/* Partners Section */}
          <div className="mb-12">
            <div className="text-center mb-8">
              <h2 className="font-heading text-2xl font-bold mb-4">Partners & Supporters</h2>
              <p className="text-muted-foreground">
                We're proud to work with industry leaders who share our vision of supporting artists and innovation.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {sponsors.map((sponsor, index) => {
                const IconComponent = sponsor.icon
                const colorClasses = {
                  emerald: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
                  blue: "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
                  yellow: "bg-yellow-50 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300",
                  gray: "bg-gray-50 text-gray-700 dark:bg-gray-950 dark:text-gray-300",
                  slate: "bg-slate-50 text-slate-700 dark:bg-slate-950 dark:text-slate-300",
                }

                return (
                  <Card key={index} className="card-glow hover-lift">
                    <CardHeader>
                      <div className="flex items-center justify-between mb-2">
                        <sponsor.component />
                        <Badge className={colorClasses[sponsor.color as keyof typeof colorClasses]}>
                          <IconComponent className="h-3 w-3 mr-1" />
                          {sponsor.role}
                        </Badge>
                      </div>
                      <CardTitle className="text-lg">{sponsor.name}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground leading-relaxed">{sponsor.description}</p>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>

          {/* How It Works Section */}
          <Card className="card-glow">
            <CardHeader>
              <CardTitle className="font-heading text-xl">How Votely Works</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="mx-auto w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                    <span className="text-primary font-bold text-lg">1</span>
                  </div>
                  <h3 className="font-medium mb-2">Campaign Registration</h3>
                  <p className="text-sm text-muted-foreground">
                    Artists register during campaign periods to participate in voting competitions.
                  </p>
                </div>
                <div className="text-center">
                  <div className="mx-auto w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                    <span className="text-primary font-bold text-lg">2</span>
                  </div>
                  <h3 className="font-medium mb-2">Secure Voting</h3>
                  <p className="text-sm text-muted-foreground">
                    Fans vote using mobile money during designated voting periods with full transparency.
                  </p>
                </div>
                <div className="text-center">
                  <div className="mx-auto w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                    <span className="text-primary font-bold text-lg">3</span>
                  </div>
                  <h3 className="font-medium mb-2">Winner Recognition</h3>
                  <p className="text-sm text-muted-foreground">
                    Winners are determined transparently and celebrated across our partner network.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
