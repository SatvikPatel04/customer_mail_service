"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { ServiceCard } from "@/components/service-card"
import { Button } from "@/components/ui/button"

const services = [
  {
    id: 1,
    title: "Oil Change",
    description:
      "Complete oil change service with synthetic or conventional oil, oil filter replacement, and fluid level check.",
    cost: "49.99",
    category: "Maintenance",
  },
  {
    id: 2,
    title: "Tire Rotation & Balance",
    description: "Professional tire rotation and balancing to ensure even tire wear and smooth ride.",
    cost: "79.99",
    category: "Maintenance",
  },
  {
    id: 3,
    title: "Brake Service",
    description: "Complete brake inspection, pad replacement, rotor resurfacing, and brake fluid flush.",
    cost: "299.99",
    category: "Repair",
  },
  {
    id: 4,
    title: "Engine Diagnostics",
    description: "Advanced computer diagnostics to identify engine issues and optimize performance.",
    cost: "129.99",
    category: "Diagnostics",
  },
  {
    id: 5,
    title: "AC Service",
    description: "Air conditioning system inspection, refrigerant recharge, and leak detection.",
    cost: "149.99",
    category: "Climate",
  },
  {
    id: 6,
    title: "Battery Replacement",
    description: "Battery testing, replacement with premium battery, and electrical system check.",
    cost: "179.99",
    category: "Electrical",
  },
  {
    id: 7,
    title: "Transmission Service",
    description: "Transmission fluid change, filter replacement, and complete system inspection.",
    cost: "249.99",
    category: "Maintenance",
  },
  {
    id: 8,
    title: "Wheel Alignment",
    description: "Four-wheel alignment service to improve handling, tire wear, and fuel efficiency.",
    cost: "99.99",
    category: "Maintenance",
  },
]

export default function Page() {
  const [selectedServices, setSelectedServices] = useState<number[]>([])
  const router = useRouter()

  const handleSelectService = (id: number) => {
    setSelectedServices((prev) => (prev.includes(id) ? prev.filter((serviceId) => serviceId !== id) : [...prev, id]))
  }

  const handleCheckout = () => {
    const selected = services.filter((s) => selectedServices.includes(s.id))
    const serviceIds = selected.map((s) => s.id).join(",")
    const titles = selected.map((s) => s.title).join(",")
    const total = selected.reduce((sum, s) => sum + Number.parseFloat(s.cost), 0).toFixed(2)

    router.push(`/checkout?serviceIds=${serviceIds}&titles=${encodeURIComponent(titles)}&total=${total}`)
  }

  const totalCost = services
    .filter((s) => selectedServices.includes(s.id))
    .reduce((sum, s) => sum + Number.parseFloat(s.cost), 0)
    .toFixed(2)

  return (
    <div className="min-h-screen bg-gray-50 pb-32">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <h2 className="text-4xl font-bold tracking-tight text-gray-900">Automobile Services</h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Professional automotive care and maintenance services for your vehicle
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {services.map((service) => (
            <ServiceCard
              key={service.id}
              id={service.id}
              title={service.title}
              description={service.description}
              cost={service.cost}
              category={service.category}
              isSelected={selectedServices.includes(service.id)}
              onSelect={handleSelectService}
            />
          ))}
        </div>
      </main>

      {selectedServices.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 border-t border-gray-200 bg-white shadow-lg">
          <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  {selectedServices.length} service{selectedServices.length > 1 ? "s" : ""} selected
                </p>
                <p className="text-2xl font-bold text-[#00CDB4]">${totalCost}</p>
              </div>
              <Button onClick={handleCheckout} className="bg-[#00CDB4] px-8 py-6 text-lg text-white hover:bg-[#00B8A0]">
                Checkout
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
