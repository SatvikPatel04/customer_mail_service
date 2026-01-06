"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Check } from "lucide-react"

interface ServiceCardProps {
  id: number
  title: string
  description: string
  cost: string
  category: string
  isSelected: boolean
  onSelect: (id: number) => void
}

export function ServiceCard({ id, title, description, cost, category, isSelected, onSelect }: ServiceCardProps) {
  return (
    <Card className={`transition-all hover:shadow-md ${isSelected ? "border-2 border-[#00CDB4] shadow-md" : ""}`}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <CardTitle className="text-xl">{title}</CardTitle>
          <Badge className="bg-[#00CDB4] text-white hover:bg-[#00B8A0]">{category}</Badge>
        </div>
        <CardDescription className="mt-2">{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-4 flex items-baseline gap-1">
          <span className="text-3xl font-bold text-[#00CDB4]">${cost}</span>
          <span className="text-muted-foreground">/service</span>
        </div>
        <Button
          onClick={() => onSelect(id)}
          className={`w-full ${
            isSelected
              ? "bg-[#00CDB4] text-white hover:bg-[#00B8A0]"
              : "border-2 border-[#00CDB4] bg-white text-[#00CDB4] hover:bg-gray-50"
          }`}
          variant={isSelected ? "default" : "outline"}
        >
          {isSelected && <Check className="mr-2 h-4 w-4" />}
          {isSelected ? "Selected" : "Select Service"}
        </Button>
      </CardContent>
    </Card>
  )
}

