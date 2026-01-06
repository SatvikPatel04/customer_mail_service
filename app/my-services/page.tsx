"use client"

import { Navbar } from "@/components/navbar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { CheckCircle2, Clock, Wrench, AlertCircle, Calendar } from "lucide-react"
import { useEffect, useState } from "react"

interface ServiceOrder {
  id: string
  serviceName: string
  status: "pending" | "in-progress" | "completed" | "cancelled"
  orderDate: string
  completionDate?: string
  estimatedCompletion: string
  cost: number
  technician: string
  progress: number
}

export default function MyServicesPage() {
  const router = useRouter()
  const [orders, setOrders] = useState<ServiceOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch orders from API
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetch('/api/my-services')
        if (!response.ok) {
          throw new Error('Failed to fetch orders')
        }

        const data = await response.json()
        setOrders(data)
        setError(null)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load orders')
        // Fallback to empty array on error
        setOrders([])
      } finally {
        setLoading(false)
      }
    }

    fetchOrders()
  }, [])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500"
      case "in-progress":
        return "bg-[#00CDB4]"
      case "pending":
        return "bg-yellow-500"
      case "cancelled":
        return "bg-red-500"
      default:
        return "bg-gray-300"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return CheckCircle2
      case "in-progress":
        return Wrench
      case "pending":
        return Clock
      case "cancelled":
        return AlertCircle
      default:
        return Clock
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "completed":
        return "Completed"
      case "in-progress":
        return "In Progress"
      case "pending":
        return "Pending"
      case "cancelled":
        return "Cancelled"
      default:
        return "Unknown"
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center py-12">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-gray-300 border-t-[#00CDB4]" />
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900">My Services</h2>
          <p className="mt-2 text-muted-foreground">View and track all your service orders</p>
        </div>

        {error && (
          <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-yellow-800 text-sm">{error}</p>
          </div>
        )}

        {orders.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Calendar className="h-12 w-12 text-gray-400 mb-4" />
              <p className="text-lg font-medium text-gray-900 mb-2">No services found</p>
              <p className="text-sm text-muted-foreground mb-6">You haven't ordered any services yet</p>
              <Button onClick={() => router.push("/")} className="bg-[#00CDB4] hover:bg-[#00B39F]">
                Browse Services
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => {
              const StatusIcon = getStatusIcon(order.status)
              return (
                <Card key={order.id} className="overflow-hidden">
                  <CardHeader className="bg-gray-50/50">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-xl">{order.serviceName}</CardTitle>
                        <CardDescription className="mt-1 flex items-center gap-2">
                          <span>Order ID: {order.id}</span>
                          <span>•</span>
                          <span>Ordered on {new Date(order.orderDate).toLocaleDateString()}</span>
                        </CardDescription>
                      </div>
                      <Badge className={`${getStatusColor(order.status)} text-white`}>
                        {getStatusText(order.status)}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Service Cost</p>
                        <p className="text-2xl font-bold text-[#00CDB4]">${order.cost.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Estimated Completion</p>
                        <p className="text-lg font-semibold">{order.estimatedCompletion}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Assigned Technician</p>
                        <p className="text-lg font-medium">{order.technician}</p>
                      </div>
                    </div>

                    {order.status === "in-progress" && (
                      <div className="mb-4">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-sm font-medium">Service Progress</p>
                          <p className="text-sm text-muted-foreground">{order.progress}%</p>
                        </div>
                        <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#00CDB4] transition-all duration-500"
                            style={{ width: `${order.progress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${getStatusColor(order.status)}`}
                      >
                        <StatusIcon className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">
                          {order.status === "completed" && "Service completed successfully"}
                          {order.status === "in-progress" && "Our technician is working on your vehicle"}
                          {order.status === "pending" && "Service is scheduled and waiting to start"}
                          {order.status === "cancelled" && "This service has been cancelled"}
                        </p>
                        {order.completionDate && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Completed on {new Date(order.completionDate).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}

        <Button onClick={() => router.push("/")} variant="outline" className="mt-6 w-full md:w-auto">
          Book Another Service
        </Button>
      </main>
    </div>
  )
}
