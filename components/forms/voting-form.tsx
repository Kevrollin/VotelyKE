"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { LoadingSpinner } from "@/components/ui/loading-spinner"
import { useToast } from "@/hooks/use-toast"
import { supabase } from "@/lib/supabase/client"
import { PaymentService } from "@/lib/payment-service"
import { Phone, Heart, CheckCircle, Users, CreditCard, AlertCircle } from "lucide-react"

interface FormData {
  artist_id: string
  phone_number: string
  votes: number
}

interface FormErrors {
  artist_id?: string
  phone_number?: string
  votes?: string
}

interface Artist {
  id: string
  name: string
  bio: string
  image_url: string
  vote_count: number
}

interface VotingFormProps {
  campaignId?: string
}

export function VotingForm({ campaignId }: VotingFormProps) {
  const [artists, setArtists] = useState<Artist[]>([])
  const [isLoadingArtists, setIsLoadingArtists] = useState(true)
  const [selectedArtist, setSelectedArtist] = useState<Artist | null>(null)
  const [formData, setFormData] = useState<FormData>({
    artist_id: "",
    phone_number: "",
    votes: 1,
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [isProcessingPayment, setIsProcessingPayment] = useState(false)
  const [paymentStep, setPaymentStep] = useState<"form" | "payment" | "success">("form")
  const [checkoutRequestId, setCheckoutRequestId] = useState<string>("")
  const { toast } = useToast()
  const [countdown, setCountdown] = useState(0)

  const loadArtists = async () => {
    if (!campaignId) return

    try {
      setIsLoadingArtists(true)
      const { data, error } = await supabase
        .from("artists")
        .select("*")
        .eq("campaign_id", campaignId)
        .order("vote_count", { ascending: false })

      if (error) throw error

      setArtists(data || [])
    } catch (error) {
      console.error("Error loading artists:", error)
      toast({
        title: "Error",
        description: "Failed to load artists",
        variant: "destructive",
      })
    } finally {
      setIsLoadingArtists(false)
    }
  }

  useEffect(() => {
    loadArtists()
  }, [campaignId])

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (countdown > 0) {
      interval = setInterval(() => {
        setCountdown((prev) => prev - 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [countdown])

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {}

    if (!formData.artist_id) {
      newErrors.artist_id = "Please select an artist"
    }

    if (!formData.phone_number.trim()) {
      newErrors.phone_number = "Phone number is required"
    } else {
      if (!PaymentService.isValidMpesaNumber(formData.phone_number)) {
        newErrors.phone_number = "Please enter a valid M-Pesa number (07XXXXXXXX or 01XXXXXXXX)"
      }
    }

    if (formData.votes < 1) {
      newErrors.votes = "Minimum 1 vote required"
    } else if (formData.votes > 100) {
      newErrors.votes = "Maximum 100 votes per transaction"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleArtistSelect = (artistId: string) => {
    const artist = artists.find((a) => a.id === artistId)
    setSelectedArtist(artist || null)
    setFormData((prev) => ({ ...prev, artist_id: artistId }))
    if (errors.artist_id) {
      setErrors((prev) => ({ ...prev, artist_id: undefined }))
    }
  }

  const handleInputChange = (field: keyof FormData, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const processPayment = async (): Promise<boolean> => {
    try {
      setIsProcessingPayment(true)

      const totalAmount = PaymentService.calculateTotalAmount(formData.votes)
      const formattedPhone = PaymentService.formatPhoneNumber(formData.phone_number)

      const paymentRequest = {
        phoneNumber: formattedPhone,
        amount: totalAmount,
        accountReference: `VOTE-${selectedArtist?.name?.substring(0, 10) || "ARTIST"}`,
        transactionDesc: `Vote for ${selectedArtist?.name} - ${formData.votes} votes`,
      }

      console.log("[v0] Initiating payment:", paymentRequest)

      const response = await PaymentService.initiateSTKPush(paymentRequest)

      if (response.success && response.checkoutRequestId) {
        setCheckoutRequestId(response.checkoutRequestId)
        setPaymentStep("payment")

        toast({
          title: "Payment Initiated",
          description: response.message,
        })

        setTimeout(async () => {
          try {
            const status = await PaymentService.checkPaymentStatus(response.checkoutRequestId!)

            if (status.status === "success") {
              return true
            } else {
              throw new Error("Payment failed or was cancelled")
            }
          } catch (error) {
            console.error("[v0] Payment status check failed:", error)
            throw error
          }
        }, 3000)

        return true
      } else {
        throw new Error(response.message || "Payment initiation failed")
      }
    } catch (error) {
      console.error("[v0] Payment error:", error)
      toast({
        title: "Payment Failed",
        description: "Failed to process payment. Please try again.",
        variant: "destructive",
      })
      return false
    } finally {
      setIsProcessingPayment(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      toast({
        title: "Validation Error",
        description: "Please fix the errors below and try again.",
        variant: "destructive",
      })
      return
    }

    if (!campaignId) {
      toast({
        title: "Error",
        description: "No active campaign available for voting.",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)

    try {
      console.log("[v0] Starting vote submission with payment")

      // For now, skip payment in testing mode
      // const paymentSuccess = await processPayment()
      // if (!paymentSuccess) {
      //   setIsLoading(false)
      //   return
      // }

      const { error } = await supabase.from("votes").insert({
        artist_id: formData.artist_id,
        phone_number: PaymentService.formatPhoneNumber(formData.phone_number),
        vote_count: formData.votes,
        campaign_id: campaignId,
      })

      if (error) throw error

      setIsSuccess(true)
      setPaymentStep("success")
      setCountdown(30)

      toast({
        title: "Vote Successful!",
        description: `${formData.votes} vote${formData.votes > 1 ? "s" : ""} cast for ${selectedArtist?.name}`,
      })

      setTimeout(() => {
        setIsSuccess(false)
        setPaymentStep("form")
        setFormData({ artist_id: "", phone_number: "", votes: 1 })
        setSelectedArtist(null)
        setCheckoutRequestId("")
        setCountdown(0)
        loadArtists()
      }, 30000)
    } catch (error) {
      console.error("Vote error:", error)
      toast({
        title: "Vote Failed",
        description: "Failed to cast vote. Please try again.",
        variant: "destructive",
      })
      setPaymentStep("form")
    } finally {
      setIsLoading(false)
    }
  }

  if (!campaignId) {
    return (
      <Card className="card-glow">
        <CardContent className="p-8 text-center">
          <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-6">
            <Users className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="font-heading text-xl font-semibold mb-3">No Active Campaign</h3>
          <p className="text-muted-foreground">There is no active voting campaign at the moment. Check back later!</p>
        </CardContent>
      </Card>
    )
  }

  if (paymentStep === "payment") {
    return (
      <Card className="card-glow">
        <CardContent className="p-8 text-center">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-6">
            {isProcessingPayment ? <LoadingSpinner size="sm" /> : <CreditCard className="h-8 w-8 text-primary" />}
          </div>
          <h3 className="font-heading text-xl font-semibold mb-3">Processing Payment</h3>
          <p className="text-muted-foreground mb-4">Please check your phone for the M-Pesa STK Push notification.</p>
          <div className="bg-muted/30 rounded-lg p-4 mb-4">
            <div className="text-sm space-y-1">
              <div className="flex justify-between">
                <span>Votes:</span>
                <span className="font-medium">{formData.votes}</span>
              </div>
              <div className="flex justify-between">
                <span>Price per vote:</span>
                <span className="font-medium">KSH {PaymentService.getVotePrice()}</span>
              </div>
              <div className="flex justify-between border-t pt-1 font-semibold">
                <span>Total:</span>
                <span>KSH {PaymentService.calculateTotalAmount(formData.votes)}</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">Enter your M-Pesa PIN when prompted to complete the payment.</p>
        </CardContent>
      </Card>
    )
  }

  if (isSuccess) {
    return (
      <Card className="card-glow">
        <CardContent className="p-8 text-center">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-6">
            <CheckCircle className="h-8 w-8 text-primary" />
          </div>
          <h3 className="font-heading text-xl font-semibold mb-3">Vote Successful!</h3>
          <p className="text-muted-foreground mb-4">
            Your {formData.votes} vote{formData.votes > 1 ? "s" : ""} for <strong>{selectedArtist?.name}</strong> have
            been recorded.
          </p>
          <div className="bg-muted/30 rounded-lg p-4 mb-4">
            <div className="text-2xl font-bold text-primary mb-2">{countdown}</div>
            <p className="text-sm text-muted-foreground">
              You can vote again in {countdown} second{countdown !== 1 ? "s" : ""}
            </p>
          </div>
          <p className="text-xs text-muted-foreground">Thank you for supporting your favorite artist!</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="card-glow">
      <CardHeader>
        <CardTitle className="font-heading text-xl flex items-center">
          <Heart className="h-5 w-5 mr-2 text-primary" />
          Cast Your Vote
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="artist" className="text-sm font-medium flex items-center">
              <Users className="h-4 w-4 mr-2 text-primary" />
              Select Artist
            </Label>
            {isLoadingArtists ? (
              <div className="flex items-center justify-center p-4 border rounded-md">
                <LoadingSpinner size="sm" className="mr-2" />
                <span className="text-sm text-muted-foreground">Loading artists...</span>
              </div>
            ) : artists.length === 0 ? (
              <div className="flex items-center justify-center p-4 border rounded-md text-muted-foreground">
                <span className="text-sm">No artists registered for this campaign yet</span>
              </div>
            ) : (
              <Select onValueChange={handleArtistSelect} disabled={isLoading}>
                <SelectTrigger
                  className={`transition-all ${errors.artist_id ? "border-destructive" : "focus:border-primary"}`}
                >
                  <SelectValue placeholder="Choose an artist to support" />
                </SelectTrigger>
                <SelectContent>
                  {artists.map((artist) => (
                    <SelectItem key={artist.id} value={artist.id}>
                      <div className="flex items-center space-x-3">
                        <img
                          src={artist.image_url || "/placeholder.svg"}
                          alt={artist.name}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                        <div>
                          <div className="font-medium">{artist.name}</div>
                          <div className="text-xs text-muted-foreground">{artist.vote_count || 0} votes</div>
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {errors.artist_id && (
              <p className="text-sm text-destructive animate-in slide-in-from-top-1 duration-200">{errors.artist_id}</p>
            )}
          </div>

          {selectedArtist && (
            <div className="p-4 bg-muted/30 rounded-lg">
              <div className="flex items-center space-x-4">
                <img
                  src={selectedArtist.image_url || "/placeholder.svg"}
                  alt={selectedArtist.name}
                  className="w-16 h-16 rounded-lg object-cover"
                />
                <div>
                  <h4 className="font-heading font-semibold">{selectedArtist.name}</h4>
                  <p className="text-sm text-muted-foreground line-clamp-2">{selectedArtist.bio}</p>
                  <p className="text-sm text-primary font-medium mt-1">
                    Current votes: {selectedArtist.vote_count || 0}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="phone" className="text-sm font-medium flex items-center">
              <Phone className="h-4 w-4 mr-2 text-primary" />
              M-Pesa Number
            </Label>
            <Input
              id="phone"
              type="tel"
              placeholder="07XXXXXXXX or 01XXXXXXXX"
              value={formData.phone_number}
              onChange={(e) => handleInputChange("phone_number", e.target.value)}
              className={`transition-all ${errors.phone_number ? "border-destructive focus:border-destructive" : "focus:border-primary"}`}
              disabled={isLoading}
            />
            {errors.phone_number && (
              <p className="text-sm text-destructive animate-in slide-in-from-top-1 duration-200">
                {errors.phone_number}
              </p>
            )}
            <p className="text-xs text-muted-foreground">You'll receive an M-Pesa STK Push to complete payment</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="votes" className="text-sm font-medium">
              Number of Votes
            </Label>
            <Input
              id="votes"
              type="number"
              min="1"
              max="100"
              value={formData.votes}
              onChange={(e) => handleInputChange("votes", Number.parseInt(e.target.value) || 1)}
              className={`transition-all ${errors.votes ? "border-destructive focus:border-destructive" : "focus:border-primary"}`}
              disabled={isLoading}
            />
            {errors.votes && (
              <p className="text-sm text-destructive animate-in slide-in-from-top-1 duration-200">{errors.votes}</p>
            )}
            <div className="bg-muted/30 rounded-lg p-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Cost per vote:</span>
                <span className="font-medium">KSH {PaymentService.getVotePrice()}</span>
              </div>
              <div className="flex items-center justify-between text-sm font-semibold border-t pt-2 mt-2">
                <span>Total amount:</span>
                <span className="text-primary">KSH {PaymentService.calculateTotalAmount(formData.votes)}</span>
              </div>
            </div>
          </div>

          <div className="flex items-start space-x-3 p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <AlertCircle className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
            <div className="text-sm">
              <p className="font-medium text-blue-900 dark:text-blue-100 mb-1">Payment via M-Pesa</p>
              <p className="text-blue-700 dark:text-blue-300">
                You'll receive an STK Push notification on your phone to complete the payment of KSH{" "}
                {PaymentService.calculateTotalAmount(formData.votes)}.
              </p>
            </div>
          </div>

          <Button
            type="submit"
            className="w-full hover-lift"
            disabled={isLoading || isLoadingArtists || artists.length === 0}
            size="lg"
          >
            {isLoading ? (
              <>
                <LoadingSpinner size="sm" className="mr-2" />
                Processing Vote...
              </>
            ) : (
              <>
                <CreditCard className="h-4 w-4 mr-2" />
                Pay KSH {PaymentService.calculateTotalAmount(formData.votes)} & Vote
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
