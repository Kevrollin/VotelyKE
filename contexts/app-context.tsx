"use client"

import type React from "react"
import { createContext, useContext, useReducer, useEffect } from "react"
import type { Artist } from "@/lib/api"

interface AppState {
  artists: Artist[]
  isLoading: boolean
  error: string | null
  lastUpdated: number | null
}

type AppAction =
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_ARTISTS"; payload: Artist[] }
  | { type: "SET_ERROR"; payload: string | null }
  | { type: "UPDATE_ARTIST_VOTES"; payload: { artistId: string; votes: number } }
  | { type: "ADD_ARTIST"; payload: Artist }

const initialState: AppState = {
  artists: [],
  isLoading: false,
  error: null,
  lastUpdated: null,
}

const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, isLoading: action.payload }
    case "SET_ARTISTS":
      return {
        ...state,
        artists: action.payload,
        isLoading: false,
        error: null,
        lastUpdated: Date.now(),
      }
    case "SET_ERROR":
      return { ...state, error: action.payload, isLoading: false }
    case "UPDATE_ARTIST_VOTES":
      return {
        ...state,
        artists: state.artists.map((artist) =>
          artist.id === action.payload.artistId ? { ...artist, vote_count: action.payload.votes } : artist,
        ),
      }
    case "ADD_ARTIST":
      return {
        ...state,
        artists: [...state.artists, action.payload],
      }
    default:
      return state
  }
}

const AppContext = createContext<{
  state: AppState
  dispatch: React.Dispatch<AppAction>
} | null>(null)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState)

  // Cache artists data in localStorage
  useEffect(() => {
    if (state.artists.length > 0) {
      localStorage.setItem(
        "votely_artists_cache",
        JSON.stringify({
          artists: state.artists,
          timestamp: state.lastUpdated,
        }),
      )
    }
  }, [state.artists, state.lastUpdated])

  // Load cached data on mount
  useEffect(() => {
    const cached = localStorage.getItem("votely_artists_cache")
    if (cached) {
      try {
        const { artists, timestamp } = JSON.parse(cached)
        // Use cached data if it's less than 5 minutes old
        if (Date.now() - timestamp < 5 * 60 * 1000) {
          dispatch({ type: "SET_ARTISTS", payload: artists })
        }
      } catch (error) {
        console.error("Failed to load cached data:", error)
      }
    }
  }, [])

  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>
}

export function useAppContext() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error("useAppContext must be used within an AppProvider")
  }
  return context
}
