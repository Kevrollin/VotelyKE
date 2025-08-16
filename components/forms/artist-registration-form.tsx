"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { LoadingSpinner } from "@/components/ui/loading-spinner"
import { useToast } from "@/hooks/use-toast"
import { supabase } from "@/lib/supabase/client"
import { User, FileText, ImageIcon, CheckCircle } from "lucide-react"

interface FormData {
  name: string
  bio: string
  image_url: string
}

interface FormErrors {
  name?: string
  bio?: string
  image_url?: string
}

interface ArtistRegistrationFormProps {
  campaignId?: string
}

export function ArtistRegistrationForm({ campaignId }: ArtistRegistrationFormProps) {
  const [formData, setFormData] = useState<FormData>({
    name: "",
    bio: "",
    image_url: "",
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {}

    if (!formData.name.trim()) {
      newErrors.name = "Artist name is required"
    } else if (formData.name.trim().length < 2) {
      newErrors.name = "Artist name must be at least 2 characters"
    }

    if (!formData.bio.trim()) {
      newErrors.bio = "Bio is required"
    } else if (formData.bio.trim().length < 10) {
      newErrors.bio = "Bio must be at least 10 characters"
    } else if (formData.bio.trim().length > 500) {
      newErrors.bio = "Bio must be less than 500 characters"
    }

    if (!formData.image_url.trim()) {
      newErrors.image_url = "Image URL is required"
    } else {
      try {
        new URL(formData.image_url)
      } catch {
        newErrors.image_url = "Please enter a valid URL"
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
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
        description: "No active campaign available for registration.",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)

    try {
      const { error } = await supabase.from("artists").insert({
        name: formData.name.trim(),
        bio: formData.bio.trim(),
        image_url: formData.image_url.trim(),
        campaign_id: campaignId,
      })

      if (error) throw error

      setIsSuccess(true)
      toast({
        title: "Registration Successful!",
        description: "You've been registered for the current campaign.",
      })

      // Redirect to home page after 3 seconds
      setTimeout(() => {
        router.push("/")
      }, 3000)
    } catch (error) {
      console.error("Registration error:", error)
      toast({
        title: "Registration Failed",
        description: "Failed to register. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (isSuccess) {
    return (
      <Card className="card-glow">
        <CardContent className="p-8 text-center">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-6">
            <CheckCircle className="h-8 w-8 text-primary" />
          </div>
          <h3 className="font-heading text-xl font-semibold mb-3">Registration Successful!</h3>
          <p className="text-muted-foreground mb-6">
            You've been registered for the current campaign. Voting will begin after the registration period ends.
          </p>
          <Button onClick={() => router.push("/")} variant="outline">
            Go to Home Page
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="card-glow">
      <CardHeader>
        <CardTitle className="font-heading text-xl">Artist Information</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Artist Name */}
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-medium flex items-center">
              <User className="h-4 w-4 mr-2 text-primary" />
              Artist Name
            </Label>
            <Input
              id="name"
              type="text"
              placeholder="Enter your artist name"
              value={formData.name}
              onChange={(e) => handleInputChange("name", e.target.value)}
              className={`transition-all ${errors.name ? "border-destructive focus:border-destructive" : "focus:border-primary"}`}
              disabled={isLoading}
            />
            {errors.name && (
              <p className="text-sm text-destructive animate-in slide-in-from-top-1 duration-200">{errors.name}</p>
            )}
          </div>

          {/* Bio */}
          <div className="space-y-2">
            <Label htmlFor="bio" className="text-sm font-medium flex items-center">
              <FileText className="h-4 w-4 mr-2 text-primary" />
              Bio
            </Label>
            <Textarea
              id="bio"
              placeholder="Tell us about yourself, your music style, and what makes you unique..."
              value={formData.bio}
              onChange={(e) => handleInputChange("bio", e.target.value)}
              className={`min-h-[120px] transition-all resize-none ${errors.bio ? "border-destructive focus:border-destructive" : "focus:border-primary"}`}
              disabled={isLoading}
            />
            <div className="flex justify-between items-center">
              {errors.bio && (
                <p className="text-sm text-destructive animate-in slide-in-from-top-1 duration-200">{errors.bio}</p>
              )}
              <p className="text-xs text-muted-foreground ml-auto">{formData.bio.length}/500 characters</p>
            </div>
          </div>

          {/* Image URL */}
          <div className="space-y-2">
            <Label htmlFor="image_url" className="text-sm font-medium flex items-center">
              <ImageIcon className="h-4 w-4 mr-2 text-primary" />
              Profile Image URL
            </Label>
            <Input
              id="image_url"
              type="url"
              placeholder="https://example.com/your-photo.jpg"
              value={formData.image_url}
              onChange={(e) => handleInputChange("image_url", e.target.value)}
              className={`transition-all ${errors.image_url ? "border-destructive focus:border-destructive" : "focus:border-primary"}`}
              disabled={isLoading}
            />
            {errors.image_url && (
              <p className="text-sm text-destructive animate-in slide-in-from-top-1 duration-200">{errors.image_url}</p>
            )}
            <p className="text-xs text-muted-foreground">
              Provide a direct link to your profile image (JPG, PNG, or WebP)
            </p>
          </div>

          {/* Image Preview */}
          {formData.image_url && !errors.image_url && (
            <div className="space-y-2">
              <Label className="text-sm font-medium">Preview</Label>
              <div className="flex justify-center">
                <div className="w-24 h-24 rounded-lg overflow-hidden border-2 border-border">
                  <img
                    src={formData.image_url || "/placeholder.svg"}
                    alt="Profile preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement
                      target.style.display = "none"
                      setErrors((prev) => ({ ...prev, image_url: "Unable to load image from this URL" }))
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <Button type="submit" className="w-full hover-lift" disabled={isLoading} size="lg">
            {isLoading ? (
              <>
                <LoadingSpinner size="sm" className="mr-2" />
                Registering...
              </>
            ) : (
              "Register as Artist"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
