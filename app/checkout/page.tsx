"use client"

import { Navbar } from "@/components/navbar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useSearchParams, useRouter } from "next/navigation"
import { useState } from "react"

export default function CheckoutPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [isPaying, setIsPaying] = useState(false)
  const [paymentComplete, setPaymentComplete] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const serviceIds = searchParams.get("serviceIds")?.split(",").map(id => Number(id)) || []
  const serviceTitles = searchParams.get("titles")?.split(",") || []
  const totalCost = searchParams.get("total") || "0.00"

  const handlePayment = async () => {
    setIsPaying(true)
    setError(null)

    try {
      // Step 1: Create order
      const orderResponse = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          serviceIds,
          totalCost: parseFloat(totalCost),
        }),
      })

      if (!orderResponse.ok) {
        const errorData = await orderResponse.json()
        throw new Error(errorData.error || 'Failed to create order')
      }

      const orderData = await orderResponse.json()
      const orderId = orderData.orderId

      // Step 2: Simulate payment processing (dummy payment)
      await new Promise((resolve) => setTimeout(resolve, 2000))

      // Step 3: Process payment
      const paymentResponse = await fetch('/api/checkout/payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          orderId,
        }),
      })

      if (!paymentResponse.ok) {
        const errorData = await paymentResponse.json()
        throw new Error(errorData.error || 'Payment failed')
      }

      setIsPaying(false)
      setPaymentComplete(true)

      // Redirect to status page after payment
      setTimeout(() => {
        router.push(`/status?orderId=${orderId}`)
      }, 1500)
    } catch (err) {
      setIsPaying(false)
      setError(err instanceof Error ? err.message : 'An error occurred')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900">Checkout</h2>
          <p className="mt-2 text-muted-foreground">Complete your service booking</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Order Summary</CardTitle>
            <CardDescription>Review your selected services</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3 border-b pb-4">
              {serviceTitles.map((title, index) => (
                <div key={index} className="flex justify-between items-center">
                  <div>
                    <h3 className="font-semibold">{title}</h3>
                    <p className="text-sm text-muted-foreground">Service ID: #{serviceIds[index]}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">${totalCost}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Tax</span>
                <span className="font-medium">$0.00</span>
              </div>
              <div className="flex justify-between text-lg font-bold border-t pt-2">
                <span>Total</span>
                <span className="text-[#00CDB4]">${totalCost}</span>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-800 font-semibold">Error</p>
                <p className="text-red-600 text-sm mt-1">{error}</p>
              </div>
            )}

            {paymentComplete ? (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                <p className="text-green-800 font-semibold">Payment Successful!</p>
                <p className="text-green-600 text-sm mt-1">Redirecting to service status...</p>
              </div>
            ) : (
              <Button
                onClick={handlePayment}
                disabled={isPaying}
                className="w-full bg-[#00CDB4] text-white hover:bg-[#00B8A0] h-12 text-lg"
              >
                {isPaying ? "Processing Payment..." : "Pay Now"}
              </Button>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
