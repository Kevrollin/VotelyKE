"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { LoadingSpinner } from "@/components/ui/loading-spinner"
import { supabase } from "@/lib/supabase/client"
import { Receipt, Clock } from "lucide-react"

interface Transaction {
  id: string
  artist_id: string
  phone_number: string
  vote_count: number
  created_at: string
  artist?: {
    name: string
  }
}

export function VoteTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadTransactions()
    const subscription = supabase
      .channel("vote_transactions")
      .on("postgres_changes", { event: "*", schema: "public", table: "votes" }, () => {
        loadTransactions()
      })
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const loadTransactions = async () => {
    try {
      const { data: votesData, error } = await supabase
        .from("votes")
        .select(`
          *,
          artist:artists(name)
        `)
        .order("created_at", { ascending: false })
        .limit(20)

      if (error) throw error
      setTransactions(votesData || [])
    } catch (error) {
      console.error("Failed to load transactions:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusColor = (status = "completed") => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
      case "failed":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const maskPhone = (phone: string) => {
    return phone.replace(/(\+\d{1,3})\d{6,10}(\d{4})/, "$1****$2")
  }

  if (isLoading) {
    return (
      <Card className="card-glow">
        <CardHeader>
          <CardTitle className="font-heading text-xl flex items-center">
            <Receipt className="h-5 w-5 mr-2 text-primary" />
            Recent Transactions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center p-8">
            <LoadingSpinner className="mr-2" />
            <span className="text-muted-foreground">Loading transactions...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="card-glow">
      <CardHeader>
        <CardTitle className="font-heading text-xl flex items-center">
          <Receipt className="h-5 w-5 mr-2 text-primary" />
          Recent Transactions
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[600px]">
          <div className="p-6 space-y-4">
            {transactions.length === 0 ? (
              <div className="text-center py-8">
                <Receipt className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No transactions yet</p>
              </div>
            ) : (
              transactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <h4 className="font-medium text-sm truncate">{transaction.artist?.name || "Unknown Artist"}</h4>
                      <Badge className={getStatusColor("completed")}>completed</Badge>
                    </div>
                    <div className="text-xs text-muted-foreground space-y-1">
                      <div>From: {maskPhone(transaction.phone_number)}</div>
                      <div className="flex items-center">
                        <Clock className="h-3 w-3 mr-1" />
                        {formatTime(transaction.created_at)}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-sm">
                      {transaction.vote_count} vote{transaction.vote_count > 1 ? "s" : ""}
                    </div>
                    <div className="text-xs text-muted-foreground">${(transaction.vote_count * 0.5).toFixed(2)}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
