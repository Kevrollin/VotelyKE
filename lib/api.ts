import { supabase, type Database } from "./supabase/client"

export type Artist = Database["public"]["Tables"]["artists"]["Row"]
export type Campaign = Database["public"]["Tables"]["campaigns"]["Row"]
export type Vote = Database["public"]["Tables"]["votes"]["Row"]

export interface ArtistRegistration {
  name: string
  bio: string
  image_url: string
  campaign_id?: string
}

export interface VoteData {
  artist_id: string
  phone_number: string
  votes: number
}

export interface VoteResponse {
  success: boolean
  message: string
  transaction_id?: string
}

export const artistsApi = {
  // Get all active artists with vote counts
  getArtists: async (): Promise<Artist[]> => {
    const { data, error } = await supabase
      .from("artists")
      .select(`
        *,
        campaigns!inner(*)
      `)
      .eq("campaigns.is_active", true)
      .order("vote_count", { ascending: false })

    if (error) {
      console.error("Error fetching artists:", error)
      throw new Error(error.message)
    }

    return data || []
  },

  // Register new artist
  registerArtist: async (artistData: ArtistRegistration): Promise<Artist> => {
    // Get the active campaign if no campaign_id provided
    let campaignId = artistData.campaign_id

    if (!campaignId) {
      const { data: campaigns } = await supabase.from("campaigns").select("id").eq("is_active", true).limit(1).single()

      campaignId = campaigns?.id
    }

    const { data, error } = await supabase
      .from("artists")
      .insert([
        {
          ...artistData,
          campaign_id: campaignId,
        },
      ])
      .select()
      .single()

    if (error) {
      console.error("Error registering artist:", error)
      throw new Error(error.message)
    }

    return data
  },

  // Get artist by ID
  getArtistById: async (id: string): Promise<Artist> => {
    const { data, error } = await supabase.from("artists").select("*").eq("id", id).single()

    if (error) {
      console.error("Error fetching artist:", error)
      throw new Error(error.message)
    }

    return data
  },
}

export const votesApi = {
  // Cast votes for an artist
  castVote: async (voteData: VoteData): Promise<VoteResponse> => {
    const { data, error } = await supabase
      .from("votes")
      .insert([
        {
          artist_id: voteData.artist_id,
          phone_number: voteData.phone_number,
          vote_count: voteData.votes,
          amount: voteData.votes * 10, // 10 units per vote
          status: "completed",
          transaction_id: `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        },
      ])
      .select()
      .single()

    if (error) {
      console.error("Error casting vote:", error)
      throw new Error(error.message)
    }

    return {
      success: true,
      message: `Successfully cast ${voteData.votes} vote(s) for the artist!`,
      transaction_id: data.transaction_id || undefined,
    }
  },

  // Get vote history (for admin)
  getVoteHistory: async (): Promise<any[]> => {
    const { data, error } = await supabase
      .from("votes")
      .select(`
        *,
        artists(name, image_url)
      `)
      .order("created_at", { ascending: false })
      .limit(100)

    if (error) {
      console.error("Error fetching vote history:", error)
      throw new Error(error.message)
    }

    return data || []
  },

  // Get vote statistics
  getVoteStats: async () => {
    const { data, error } = await supabase.from("votes").select("vote_count, amount")

    if (error) {
      console.error("Error fetching vote stats:", error)
      throw new Error(error.message)
    }

    const totalVotes = data?.reduce((sum, vote) => sum + vote.vote_count, 0) || 0
    const totalAmount = data?.reduce((sum, vote) => sum + (vote.amount || 0), 0) || 0

    return {
      totalVotes,
      totalAmount,
      totalTransactions: data?.length || 0,
    }
  },
}

export const campaignsApi = {
  getCurrentCampaign: async (): Promise<Campaign | null> => {
    const now = new Date().toISOString()

    const { data, error } = await supabase
      .from("campaigns")
      .select("*")
      .eq("is_active", true)
      .lte("start_date", now)
      .gte("end_date", now)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle()

    if (error) {
      console.error("Error fetching current campaign:", error)
      throw new Error(error.message)
    }

    return data
  },

  getCurrentCampaignWithStatus: async (): Promise<
    | (Campaign & {
        registration_status: "not_started" | "open" | "closed" | "no_campaign"
        voting_status: "not_started" | "open" | "closed"
        time_until_registration_end?: string
        time_until_voting_end?: string
      })
    | null
  > => {
    const now = new Date()

    const { data, error } = await supabase
      .from("campaigns")
      .select("*")
      .eq("is_active", true)
      .lte("start_date", now.toISOString())
      .gte("end_date", now.toISOString())
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle()

    if (error) {
      console.error("Error fetching current campaign:", error)
      throw new Error(error.message)
    }

    if (!data) {
      return null
    }

    // Determine registration status
    let registration_status: "not_started" | "open" | "closed" | "no_campaign" = "no_campaign"
    let voting_status: "not_started" | "open" | "closed" = "not_started"
    let time_until_registration_end: string | undefined
    let time_until_voting_end: string | undefined

    if (data.registration_start_date && data.registration_end_date) {
      const regStart = new Date(data.registration_start_date)
      const regEnd = new Date(data.registration_end_date)

      if (now < regStart) {
        registration_status = "not_started"
      } else if (now >= regStart && now <= regEnd) {
        registration_status = "open"
        const timeLeft = regEnd.getTime() - now.getTime()
        const daysLeft = Math.ceil(timeLeft / (1000 * 60 * 60 * 24))
        const hoursLeft = Math.ceil(timeLeft / (1000 * 60 * 60))
        time_until_registration_end = daysLeft > 1 ? `${daysLeft} days` : `${hoursLeft} hours`
      } else {
        registration_status = "closed"
      }
    }

    if (data.voting_start_date && data.voting_end_date) {
      const voteStart = new Date(data.voting_start_date)
      const voteEnd = new Date(data.voting_end_date)

      if (now < voteStart) {
        voting_status = "not_started"
      } else if (now >= voteStart && now <= voteEnd) {
        voting_status = "open"
        const timeLeft = voteEnd.getTime() - now.getTime()
        const daysLeft = Math.ceil(timeLeft / (1000 * 60 * 60 * 24))
        const hoursLeft = Math.ceil(timeLeft / (1000 * 60 * 60))
        time_until_voting_end = daysLeft > 1 ? `${daysLeft} days` : `${hoursLeft} hours`
      } else {
        voting_status = "closed"
      }
    }

    return {
      ...data,
      registration_status,
      voting_status,
      time_until_registration_end,
      time_until_voting_end,
    }
  },

  determineWinner: async (campaignId: string): Promise<{ winner: Artist | null; totalVotes: number }> => {
    // Get all artists for this campaign with their vote counts
    const { data: artists, error: artistsError } = await supabase
      .from("artists")
      .select(`
        *,
        votes!inner(vote_count)
      `)
      .eq("campaign_id", campaignId)

    if (artistsError) {
      console.error("Error fetching artists for winner determination:", artistsError)
      throw new Error(artistsError.message)
    }

    if (!artists || artists.length === 0) {
      return { winner: null, totalVotes: 0 }
    }

    // Calculate total votes for each artist
    const artistsWithVotes = artists.map((artist) => {
      const totalVotes = artist.votes?.reduce((sum: number, vote: any) => sum + vote.vote_count, 0) || 0
      return { ...artist, totalVotes }
    })

    // Find the winner (artist with most votes)
    const winner = artistsWithVotes.reduce((prev, current) => (current.totalVotes > prev.totalVotes ? current : prev))

    const totalCampaignVotes = artistsWithVotes.reduce((sum, artist) => sum + artist.totalVotes, 0)

    return {
      winner: winner.totalVotes > 0 ? winner : null,
      totalVotes: totalCampaignVotes,
    }
  },

  endCampaign: async (campaignId: string): Promise<void> => {
    try {
      // Determine winner first
      const { winner } = await campaignsApi.determineWinner(campaignId)

      // Update campaign with winner and mark as ended
      const { error: updateError } = await supabase
        .from("campaigns")
        .update({
          winner_id: winner?.id || null,
          status: "ended",
          is_active: false,
          updated_at: new Date().toISOString(),
        })
        .eq("id", campaignId)

      if (updateError) throw updateError

      console.log(`Campaign ${campaignId} ended successfully with winner: ${winner?.name || "No winner"}`)
    } catch (error) {
      console.error("Error ending campaign:", error)
      throw new Error("Failed to end campaign")
    }
  },

  cleanupEndedCampaign: async (campaignId: string): Promise<void> => {
    try {
      // Delete all votes for this campaign
      const { error: votesError } = await supabase.from("votes").delete().eq("campaign_id", campaignId)

      if (votesError) {
        console.error("Error deleting votes:", votesError)
      }

      // Delete all artists for this campaign
      const { error: artistsError } = await supabase.from("artists").delete().eq("campaign_id", campaignId)

      if (artistsError) {
        console.error("Error deleting artists:", artistsError)
      }

      console.log(`Cleaned up data for campaign ${campaignId}`)
    } catch (error) {
      console.error("Error cleaning up campaign:", error)
      throw new Error("Failed to cleanup campaign data")
    }
  },

  processEndedCampaigns: async (): Promise<void> => {
    const now = new Date().toISOString()

    // Find campaigns that should be ended
    const { data: endedCampaigns, error } = await supabase
      .from("campaigns")
      .select("*")
      .eq("is_active", true)
      .lt("end_date", now)

    if (error) {
      console.error("Error fetching ended campaigns:", error)
      return
    }

    if (!endedCampaigns || endedCampaigns.length === 0) {
      return
    }

    // Process each ended campaign
    for (const campaign of endedCampaigns) {
      try {
        await campaignsApi.endCampaign(campaign.id)
        // Wait a bit before cleanup to ensure winner is recorded
        setTimeout(async () => {
          await campaignsApi.cleanupEndedCampaign(campaign.id)
        }, 2000)
      } catch (error) {
        console.error(`Error processing ended campaign ${campaign.id}:`, error)
      }
    }
  },

  getEndedCampaigns: async (): Promise<(Campaign & { winner?: Artist })[]> => {
    const { data, error } = await supabase
      .from("campaigns")
      .select(`
        *,
        winner:artists!winner_id(*)
      `)
      .eq("status", "ended")
      .order("end_date", { ascending: false })

    if (error) {
      console.error("Error fetching ended campaigns:", error)
      throw new Error(error.message)
    }

    return data || []
  },

  getCampaignResults: async (
    campaignId: string,
  ): Promise<{
    campaign: Campaign
    winner: Artist | null
    totalVotes: number
    participantCount: number
  }> => {
    // Get campaign details
    const { data: campaign, error: campaignError } = await supabase
      .from("campaigns")
      .select(`
        *,
        winner:artists!winner_id(*)
      `)
      .eq("id", campaignId)
      .single()

    if (campaignError) {
      console.error("Error fetching campaign results:", campaignError)
      throw new Error(campaignError.message)
    }

    // Get vote statistics (if any votes still exist)
    const { data: voteStats } = await supabase.from("votes").select("vote_count").eq("campaign_id", campaignId)

    const totalVotes = voteStats?.reduce((sum, vote) => sum + vote.vote_count, 0) || 0

    // Get participant count (if any artists still exist)
    const { count: participantCount } = await supabase
      .from("artists")
      .select("*", { count: "exact", head: true })
      .eq("campaign_id", campaignId)

    return {
      campaign,
      winner: campaign.winner || null,
      totalVotes,
      participantCount: participantCount || 0,
    }
  },

  createCampaign: async (campaignData: {
    title: string
    subtitle?: string
    description?: string
    start_date: string
    end_date: string
    registration_deadline: string
  }): Promise<Campaign> => {
    // Generate unique registration token
    const registrationToken = `REG_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    const { data, error } = await supabase
      .from("campaigns")
      .insert([
        {
          ...campaignData,
          registration_token: registrationToken,
          is_active: true,
        },
      ])
      .select()
      .single()

    if (error) {
      console.error("Error creating campaign:", error)
      throw new Error(error.message)
    }

    return data
  },

  // Get active campaigns
  getActiveCampaigns: async (): Promise<Campaign[]> => {
    const { data, error } = await supabase
      .from("campaigns")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching campaigns:", error)
      throw new Error(error.message)
    }

    return data || []
  },

  getAllCampaigns: async (): Promise<Campaign[]> => {
    const { data, error } = await supabase.from("campaigns").select("*").order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching all campaigns:", error)
      throw new Error(error.message)
    }

    return data || []
  },

  // Get campaign with artists
  getCampaignWithArtists: async (campaignId: string) => {
    const { data, error } = await supabase
      .from("campaigns")
      .select(`
        *,
        artists(*)
      `)
      .eq("id", campaignId)
      .single()

    if (error) {
      console.error("Error fetching campaign with artists:", error)
      throw new Error(error.message)
    }

    return data
  },

  validateRegistrationToken: async (token: string): Promise<Campaign | null> => {
    const now = new Date().toISOString()

    const { data, error } = await supabase
      .from("campaigns")
      .select("*")
      .eq("registration_token", token)
      .eq("is_active", true)
      .gte("registration_deadline", now)
      .maybeSingle()

    if (error) {
      console.error("Error validating registration token:", error)
      return null
    }

    return data
  },
}

// Error handling utility
export const handleApiError = (error: any): string => {
  if (error.message) {
    return error.message
  }
  return "An unexpected error occurred"
}

export const subscribeToArtistUpdates = (callback: (artists: Artist[]) => void) => {
  return supabase
    .channel("artists-changes")
    .on("postgres_changes", { event: "*", schema: "public", table: "artists" }, async () => {
      // Refetch artists when changes occur
      const artists = await artistsApi.getArtists()
      callback(artists)
    })
    .subscribe()
}

export const subscribeToVoteUpdates = (callback: () => void) => {
  return supabase
    .channel("votes-changes")
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "votes" }, () => callback())
    .subscribe()
}
