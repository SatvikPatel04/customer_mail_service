"use client"

import { Navbar } from "@/components/navbar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useSearchParams, useRouter } from "next/navigation"
import { CheckCircle2, Clock, Wrench, Package, Car, Search, Settings } from "lucide-react"
import { useEffect, useState } from "react"

interface StatusUpdate {
  _id: string
  step: string
  stepLabel: string
  status: string
  description: string
  timestamp: string
}

interface Order {
  _id: string
  orderNumber: string
  services: Array<{
    serviceName: string
    cost: number
  }>
  totalCost: number
  status: string
  technicianName?: string
}

export default function StatusPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const orderId = searchParams.get("orderId")

  const [order, setOrder] = useState<Order | null>(null)
  const [statusUpdates, setStatusUpdates] = useState<StatusUpdate[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch order status
  const fetchStatus = async () => {
    if (!orderId) {
      setError("Order ID is required")
      setLoading(false)
      return
    }

    try {
      const response = await fetch(`/api/status/${orderId}`)
      if (!response.ok) {
        throw new Error("Failed to fetch status")
      }

      const data = await response.json()
      setOrder(data.order)
      setStatusUpdates(data.statusUpdates || [])
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load status")
    } finally {
      setLoading(false)
    }
  }

  // Auto-progress status every 10 seconds
  useEffect(() => {
    if (!orderId) return

    // Initial fetch
    fetchStatus()

    // Set up auto-progression
    const progressionInterval = setInterval(async () => {
      try {
        const response = await fetch(`/api/status/${orderId}`, {
          method: "POST",
        })

        if (response.ok) {
          // Refresh status after progression
          await fetchStatus()
        }
      } catch (err) {
        console.error("Status progression error:", err)
      }
    }, 10000) // Every 10 seconds

    return () => clearInterval(progressionInterval)
  }, [orderId])

  // Define status steps for display - show selected services
  const getStatusSteps = () => {
    if (!order || !order.services || order.services.length === 0) {
      return []
    }

    // Start with payment confirmed and car collected
    const initialSteps = [
      { step: "payment_confirmed", label: "Payment Confirmed", icon: CheckCircle2, status: "completed" },
      { step: "car_collected", label: "Car Has Been Collected for Service", icon: Car, status: "completed" },
    ]

    // Get service completion status from status updates
    const serviceSteps = order.services.map((service: any, index: number) => {
      // Check if this service has a completion status update
      const serviceUpdate = statusUpdates.find(
        (u) => u.step === `service_${index}_completed` || 
               (u.metadata?.serviceIndex === index && u.status === 'completed')
      )

      // Also check the service's own status
      const isCompleted = service.status === 'completed' || serviceUpdate !== undefined

      return {
        step: `service_${index}`,
        label: service.serviceName,
        icon: isCompleted ? CheckCircle2 : Wrench,
        status: isCompleted ? "completed" : "pending",
        serviceIndex: index,
      }
    })

    // Add final completion step if all services are done
    const allServicesCompleted = order.services.every((s: any) => s.status === 'completed')
    const finalStep = allServicesCompleted
      ? [{ step: "service_completed", label: "Car Service Completed", icon: Package, status: "completed" }]
      : []

    return [...initialSteps, ...serviceSteps, ...finalStep]
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500"
      case "in-progress":
        return "bg-[#00CDB4]"
      case "pending":
        return "bg-gray-300"
      default:
        return "bg-gray-300"
    }
  }

  const getCurrentStatus = () => {
    if (!order) return "pending"
    if (order.status === "service_completed") return "completed"
    if (order.status.includes("progress") || order.status === "in-progress") return "in-progress"
    return "pending"
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center py-12">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-gray-300 border-t-[#00CDB4]" />
          </div>
        </main>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-red-600">{error || "Order not found"}</p>
              <Button onClick={() => router.push("/")} className="mt-4">
                Back to Services
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    )
  }

  const statusSteps = getStatusSteps()
  const currentStatus = getCurrentStatus()
  const serviceTitles = order.services.map((s) => s.serviceName)

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900">Service Status</h2>
          <p className="mt-2 text-muted-foreground">Track your service progress in real-time</p>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-2xl">
                    {serviceTitles.length > 1 ? "Multiple Services" : serviceTitles[0]}
                  </CardTitle>
                  <CardDescription className="mt-2">
                    {serviceTitles.length > 1
                      ? `${serviceTitles.length} services booked`
                      : `Order: ${order.orderNumber}`}
                  </CardDescription>
                </div>
                <Badge className={`${
                  currentStatus === "completed" ? "bg-green-500" :
                  currentStatus === "in-progress" ? "bg-[#00CDB4]" :
                  "bg-yellow-500"
                } text-white`}>
                  {currentStatus === "completed" ? "Completed" :
                   currentStatus === "in-progress" ? "In Progress" :
                   "Pending"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {serviceTitles.length > 1 && (
                <div className="mb-6 space-y-2 rounded-lg border bg-gray-50 p-4">
                  <p className="font-semibold text-sm text-muted-foreground">Selected Services:</p>
                  <ul className="space-y-1">
                    {serviceTitles.map((title, index) => (
                      <li key={index} className="flex items-center gap-2 text-sm">
                        <div className="h-1.5 w-1.5 rounded-full bg-[#00CDB4]" />
                        {title}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <p className="text-sm text-muted-foreground">Amount Paid</p>
                  <p className="text-xl font-bold text-[#00CDB4]">${order.totalCost.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Order Number</p>
                  <p className="text-xl font-semibold">{order.orderNumber}</p>
                </div>
                {order.technicianName && (
                  <div className="col-span-2">
                    <p className="text-sm text-muted-foreground">Assigned Technician</p>
                    <p className="text-lg font-medium">{order.technicianName}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Progress Timeline</CardTitle>
              <CardDescription>Current status of your service (updates every 10 seconds)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {statusSteps.map((step, index) => {
                  const Icon = step.icon
                  const isCompleted = step.status === "completed"
                  const isInProgress = step.status === "in-progress"
                  
                  return (
                    <div key={step.step || index} className="flex items-start gap-4">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                          isCompleted
                            ? "bg-green-500"
                            : isInProgress
                            ? "bg-[#00CDB4]"
                            : "bg-gray-300"
                        }`}
                      >
                        <Icon className="h-5 w-5 text-white" />
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold">{step.label}</p>
                        <p className="text-sm text-muted-foreground">
                          {isCompleted
                            ? "Completed"
                            : isInProgress
                            ? "Currently working on this"
                            : "Pending"}
                        </p>
                      </div>
                      {isCompleted && <CheckCircle2 className="h-5 w-5 text-green-500" />}
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          <Button onClick={() => router.push("/")} variant="outline" className="w-full">
            Back to Services
          </Button>
        </div>
      </main>
    </div>
  )
}
