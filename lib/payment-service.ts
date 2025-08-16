// Payment service layer for M-Pesa STK Push integration
// This can be easily replaced with real M-Pesa API when ready

export interface PaymentRequest {
  phoneNumber: string
  amount: number
  accountReference: string
  transactionDesc: string
}

export interface PaymentResponse {
  success: boolean
  transactionId?: string
  checkoutRequestId?: string
  message: string
}

export interface PaymentStatus {
  transactionId: string
  status: "pending" | "success" | "failed" | "cancelled"
  amount: number
  phoneNumber: string
}

// Mock payment service - replace with real M-Pesa integration
export class PaymentService {
  private static readonly VOTE_PRICE = 5 // 5 KSH per vote

  static getVotePrice(): number {
    return this.VOTE_PRICE
  }

  static calculateTotalAmount(votes: number): number {
    return votes * this.VOTE_PRICE
  }

  // Mock STK Push - replace with real Daraja API
  static async initiateSTKPush(request: PaymentRequest): Promise<PaymentResponse> {
    console.log("[v0] Mock STK Push initiated:", request)

    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 2000))

    // Mock successful response - replace with real API call
    return {
      success: true,
      transactionId: `TXN${Date.now()}`,
      checkoutRequestId: `CHK${Date.now()}`,
      message: "STK Push sent successfully. Please check your phone.",
    }
  }

  // Mock payment status check - replace with real API
  static async checkPaymentStatus(checkoutRequestId: string): Promise<PaymentStatus> {
    console.log("[v0] Checking payment status for:", checkoutRequestId)

    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // Mock successful payment - replace with real status check
    return {
      transactionId: `TXN${Date.now()}`,
      status: "success",
      amount: this.VOTE_PRICE,
      phoneNumber: "+254700000000",
    }
  }

  // Format phone number for M-Pesa (254XXXXXXXXX format)
  static formatPhoneNumber(phone: string): string {
    // Remove all non-digits
    const cleaned = phone.replace(/\D/g, "")

    // Handle different formats
    if (cleaned.startsWith("254")) {
      return cleaned
    } else if (cleaned.startsWith("0")) {
      return "254" + cleaned.substring(1)
    } else if (cleaned.length === 9) {
      return "254" + cleaned
    }

    return cleaned
  }

  // Validate phone number for M-Pesa
  static isValidMpesaNumber(phone: string): boolean {
    const formatted = this.formatPhoneNumber(phone)
    // M-Pesa numbers: 254XXXXXXXXX (12 digits total)
    return /^254[17]\d{8}$/.test(formatted)
  }
}
