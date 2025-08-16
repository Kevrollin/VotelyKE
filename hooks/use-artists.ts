"use client"

import { useEffect, useCallback } from "react"
import { useAppContext } from "@/contexts/app-context"
import { artistsApi, handleApiError, subscribeToArtistUpdates } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"

export function useArtists() {
  const { state, dispatch } = useAppContext()
  const { toast } = useToast()

  const loadArtists = useCallback(
    async (showLoading = true) => {
      if (showLoading) {
        dispatch({ type: "SET_LOADING", payload: true })
      }

      try {
        const artists = await artistsApi.getArtists()
        dispatch({ type: "SET_ARTISTS", payload: artists })
      } catch (error) {
        const errorMessage = handleApiError(error)
        dispatch({ type: "SET_ERROR", payload: errorMessage })

        if (showLoading) {
          toast({
            title: "Failed to Load Artists",
            description: errorMessage,
            variant: "destructive",
          })
        }
      }
    },
    [dispatch, toast],
  )

  const refreshArtists = useCallback(() => {
    loadArtists(false)
  }, [loadArtists])

  const updateArtistVotes = useCallback(
    (artistId: string, votes: number) => {
      dispatch({ type: "UPDATE_ARTIST_VOTES", payload: { artistId, votes } })
    },
    [dispatch],
  )

  const addArtist = useCallback(
    (artist: any) => {
      dispatch({ type: "ADD_ARTIST", payload: artist })
    },
    [dispatch],
  )

  useEffect(() => {
    const subscription = subscribeToArtistUpdates((updatedArtists) => {
      dispatch({ type: "SET_ARTISTS", payload: updatedArtists })
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [dispatch])

  useEffect(() => {
    const interval = setInterval(() => {
      refreshArtists()
    }, 60000) // Refresh every minute as backup

    return () => clearInterval(interval)
  }, [refreshArtists])

  return {
    artists: state.artists,
    isLoading: state.isLoading,
    error: state.error,
    lastUpdated: state.lastUpdated,
    loadArtists,
    refreshArtists,
    updateArtistVotes,
    addArtist,
  }
}
