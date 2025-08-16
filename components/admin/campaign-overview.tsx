"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Calendar, Users, BarChart3, Clock, Link2, Trash2, AlertCircle } from "lucide-react"
import { supabase } from "@/lib/supabase/client"
import { toast } from "@/hooks/use-toast"

interface Campaign {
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
  status?: string
  is_active: boolean
  created_at: string
  updated_at: string
  artist_count?: number
  total_votes?: number
  is_registration_open?: boolean
  is_voting_open?: boolean
}

export function CampaignOverview() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [loading, setLoading] = useState(true)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [deletingCampaignId, setDeletingCampaignId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    subtitle: "",
    description: "",
    campaignStartDate: "",
    campaignEndDate: "",
    registrationStartDate: "",
    registrationEndDate: "",
    votingStartDate: "",
    votingEndDate: "",
  })

  const fetchCampaigns = async () => {
    try {
      const { data, error } = await supabase
        .from("campaigns")
        .select(`
          *,
          artists!campaign_id(count)
        `)
        .order("created_at", { ascending: false })

      if (error) throw error

      const campaignsWithCounts =
        data?.map((campaign) => {
          const now = new Date()
          const regStart = campaign.registration_start_date ? new Date(campaign.registration_start_date) : null
          const regEnd = campaign.registration_end_date ? new Date(campaign.registration_end_date) : null
          const voteStart = campaign.voting_start_date ? new Date(campaign.voting_start_date) : null
          const voteEnd = campaign.voting_end_date ? new Date(campaign.voting_end_date) : null

          return {
            ...campaign,
            artist_count: campaign.artists?.[0]?.count || 0,
            total_votes: 0,
            is_registration_open: regStart && regEnd ? now >= regStart && now <= regEnd : false,
            is_voting_open: voteStart && voteEnd ? now >= voteStart && now <= voteEnd : false,
          }
        }) || []

      setCampaigns(campaignsWithCounts)
    } catch (error) {
      console.error("Error fetching campaigns:", error)
      toast({
        title: "Error",
        description: "Failed to load campaigns",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const validateDates = () => {
    const {
      campaignStartDate,
      campaignEndDate,
      registrationStartDate,
      registrationEndDate,
      votingStartDate,
      votingEndDate,
    } = formData

    const campaignStart = new Date(campaignStartDate)
    const campaignEnd = new Date(campaignEndDate)
    const regStart = new Date(registrationStartDate)
    const regEnd = new Date(registrationEndDate)
    const voteStart = new Date(votingStartDate)
    const voteEnd = new Date(votingEndDate)

    if (campaignStart >= campaignEnd) {
      return "Campaign end date must be after start date"
    }

    if (regStart >= regEnd) {
      return "Registration end date must be after start date"
    }

    if (voteStart >= voteEnd) {
      return "Voting end date must be after start date"
    }

    if (regStart < campaignStart || regEnd > campaignEnd) {
      return "Registration period must be within campaign period"
    }

    if (voteStart < campaignStart || voteEnd > campaignEnd) {
      return "Voting period must be within campaign period"
    }

    if (regEnd > voteStart) {
      return "Registration must end before voting starts"
    }

    return null
  }

  const createCampaign = async () => {
    console.log("[v0] Starting campaign creation with form data:", formData)

    if (
      !formData.name ||
      !formData.campaignStartDate ||
      !formData.campaignEndDate ||
      !formData.registrationStartDate ||
      !formData.registrationEndDate ||
      !formData.votingStartDate ||
      !formData.votingEndDate
    ) {
      console.log("[v0] Validation failed - missing required fields")
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    const dateError = validateDates()
    if (dateError) {
      console.log("[v0] Date validation failed:", dateError)
      toast({
        title: "Invalid Dates",
        description: dateError,
        variant: "destructive",
      })
      return
    }

    setIsCreating(true)
    try {
      const campaignData = {
        name: formData.name,
        subtitle: formData.subtitle || null,
        description: formData.description || null,
        start_date: new Date(formData.campaignStartDate).toISOString(),
        end_date: new Date(formData.campaignEndDate).toISOString(),
        registration_start_date: new Date(formData.registrationStartDate).toISOString(),
        registration_end_date: new Date(formData.registrationEndDate).toISOString(),
        voting_start_date: new Date(formData.votingStartDate).toISOString(),
        voting_end_date: new Date(formData.votingEndDate).toISOString(),
        status: "upcoming",
        is_active: true,
      }

      console.log("[v0] Prepared campaign data for insertion:", campaignData)

      const { data, error } = await supabase.from("campaigns").insert(campaignData).select()

      if (error) {
        console.log("[v0] Supabase error:", error)
        throw error
      }

      console.log("[v0] Campaign created successfully:", data)

      toast({
        title: "Success",
        description: "Campaign created successfully with comprehensive timeline!",
      })

      setIsCreateDialogOpen(false)
      setFormData({
        name: "",
        subtitle: "",
        description: "",
        campaignStartDate: "",
        campaignEndDate: "",
        registrationStartDate: "",
        registrationEndDate: "",
        votingStartDate: "",
        votingEndDate: "",
      })
      fetchCampaigns()
    } catch (error) {
      console.error("[v0] Error creating campaign:", error)
      toast({
        title: "Error",
        description: `Failed to create campaign: ${error.message || "Unknown error"}`,
        variant: "destructive",
      })
    } finally {
      setIsCreating(false)
    }
  }

  const deleteCampaign = async (campaignId: string) => {
    if (!confirm("Are you sure you want to delete this campaign? This action cannot be undone.")) {
      return
    }

    setDeletingCampaignId(campaignId)
    try {
      const { error: artistsError } = await supabase.from("artists").delete().eq("campaign_id", campaignId)

      if (artistsError) {
        console.error("Error deleting artists:", artistsError)
      }

      const { error: votesError } = await supabase.from("votes").delete().eq("campaign_id", campaignId)

      if (votesError) {
        console.error("Error deleting votes:", votesError)
      }

      const { error } = await supabase.from("campaigns").delete().eq("id", campaignId)

      if (error) throw error

      toast({
        title: "Success",
        description: "Campaign deleted successfully!",
      })

      fetchCampaigns()
    } catch (error) {
      console.error("Error deleting campaign:", error)
      toast({
        title: "Error",
        description: "Failed to delete campaign",
        variant: "destructive",
      })
    } finally {
      setDeletingCampaignId(null)
    }
  }

  useEffect(() => {
    fetchCampaigns()
  }, [])

  const getStatusColor = (isActive: boolean) => {
    return isActive
      ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      : "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300"
  }

  const copyRegistrationLink = (campaignId: string) => {
    const link = `${window.location.origin}/register-artist?campaign=${campaignId}`
    navigator.clipboard.writeText(link)
    toast({
      title: "Copied!",
      description: "Registration link copied to clipboard",
    })
  }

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
            <BarChart3 className="h-5 w-5 mr-2 text-primary" />
            Campaign Management
          </CardTitle>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="hover-lift">
                <Plus className="h-4 w-4 mr-2" />
                New Campaign
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create New Campaign</DialogTitle>
              </DialogHeader>
              <div className="space-y-6 py-4">
                <div className="space-y-4">
                  <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
                    Basic Information
                  </h4>
                  <div className="space-y-2">
                    <Label htmlFor="name">Campaign Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                      placeholder="e.g., Rising Stars 2025"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="subtitle">Subtitle</Label>
                    <Input
                      id="subtitle"
                      value={formData.subtitle}
                      onChange={(e) => setFormData((prev) => ({ ...prev, subtitle: e.target.value }))}
                      placeholder="e.g., Discover the next generation of talent"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                      placeholder="Campaign description and details"
                      rows={3}
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
                    Campaign Timeline
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="campaignStartDate">Campaign Start *</Label>
                      <Input
                        id="campaignStartDate"
                        type="datetime-local"
                        value={formData.campaignStartDate}
                        onChange={(e) => setFormData((prev) => ({ ...prev, campaignStartDate: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="campaignEndDate">Campaign End *</Label>
                      <Input
                        id="campaignEndDate"
                        type="datetime-local"
                        value={formData.campaignEndDate}
                        onChange={(e) => setFormData((prev) => ({ ...prev, campaignEndDate: e.target.value }))}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
                    Registration Period
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="registrationStartDate">Registration Start *</Label>
                      <Input
                        id="registrationStartDate"
                        type="datetime-local"
                        value={formData.registrationStartDate}
                        onChange={(e) => setFormData((prev) => ({ ...prev, registrationStartDate: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="registrationEndDate">Registration End *</Label>
                      <Input
                        id="registrationEndDate"
                        type="datetime-local"
                        value={formData.registrationEndDate}
                        onChange={(e) => setFormData((prev) => ({ ...prev, registrationEndDate: e.target.value }))}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">Voting Period</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="votingStartDate">Voting Start *</Label>
                      <Input
                        id="votingStartDate"
                        type="datetime-local"
                        value={formData.votingStartDate}
                        onChange={(e) => setFormData((prev) => ({ ...prev, votingStartDate: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="votingEndDate">Voting End *</Label>
                      <Input
                        id="votingEndDate"
                        type="datetime-local"
                        value={formData.votingEndDate}
                        onChange={(e) => setFormData((prev) => ({ ...prev, votingEndDate: e.target.value }))}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-start space-x-2 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
                  <AlertCircle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div className="text-sm text-blue-800 dark:text-blue-200">
                    <p className="font-medium mb-1">Timeline Rules:</p>
                    <ul className="text-xs space-y-1">
                      <li>• Registration and voting periods must be within campaign period</li>
                      <li>• Registration must end before voting starts</li>
                      <li>• All dates must be in chronological order</li>
                    </ul>
                  </div>
                </div>

                <Button onClick={createCampaign} disabled={isCreating} className="w-full">
                  {isCreating ? "Creating Campaign..." : "Create Campaign"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {campaigns.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No campaigns created yet</p>
            </div>
          ) : (
            campaigns.map((campaign) => (
              <div
                key={campaign.id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <div>
                      <h4 className="font-medium">{campaign.name}</h4>
                      {campaign.subtitle && <p className="text-sm text-muted-foreground">{campaign.subtitle}</p>}
                    </div>
                    <Badge className={getStatusColor(campaign.is_active)}>
                      {campaign.is_active ? "Active" : "Inactive"}
                    </Badge>
                    {campaign.is_registration_open && (
                      <Badge variant="outline" className="text-emerald-600">
                        <Clock className="h-3 w-3 mr-1" />
                        Registration Open
                      </Badge>
                    )}
                    {campaign.is_voting_open && (
                      <Badge variant="outline" className="text-blue-600">
                        <BarChart3 className="h-3 w-3 mr-1" />
                        Voting Open
                      </Badge>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground mb-2">
                    <div className="space-y-1">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        Campaign: {new Date(campaign.start_date).toLocaleDateString()} -{" "}
                        {new Date(campaign.end_date).toLocaleDateString()}
                      </div>
                      {campaign.registration_start_date && campaign.registration_end_date && (
                        <div className="flex items-center text-emerald-600">
                          <Clock className="h-4 w-4 mr-1" />
                          Registration: {new Date(campaign.registration_start_date).toLocaleDateString()} -{" "}
                          {new Date(campaign.registration_end_date).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                    <div className="space-y-1">
                      {campaign.voting_start_date && campaign.voting_end_date && (
                        <div className="flex items-center text-blue-600">
                          <BarChart3 className="h-4 w-4 mr-1" />
                          Voting: {new Date(campaign.voting_start_date).toLocaleDateString()} -{" "}
                          {new Date(campaign.voting_end_date).toLocaleDateString()}
                        </div>
                      )}
                      <div className="flex items-center">
                        <Users className="h-4 w-4 mr-1" />
                        {campaign.artist_count} artists
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyRegistrationLink(campaign.id)}
                      className="text-xs"
                    >
                      <Link2 className="h-3 w-3 mr-1" />
                      Copy Registration Link
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => deleteCampaign(campaign.id)}
                      disabled={deletingCampaignId === campaign.id}
                      className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3 w-3 mr-1" />
                      {deletingCampaignId === campaign.id ? "Deleting..." : "Delete"}
                    </Button>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-primary">{campaign.total_votes?.toLocaleString() || 0}</div>
                  <div className="text-sm text-muted-foreground">votes</div>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}
