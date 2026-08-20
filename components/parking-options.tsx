"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { MapPin, Car, Shield, Zap, Camera, Navigation, CheckCircle, Clock, Search, Gavel as Label } from "lucide-react"

interface ParkingData {
  location: string
  areas: Array<{
    name: string
    totalSpaces: number
    occupiedSpaces: number
    parkedCars: Array<{
      position: string
      licensePlate: string
      timeParked: string
    }>
  }>
  features: string[]
}

interface ParkingOptionsProps {
  data: ParkingData
}

export function ParkingOptions({ data }: ParkingOptionsProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedArea, setSelectedArea] = useState<string>("all")
  const { toast } = useToast()

  const getFeatureIcon = (feature: string) => {
    switch (feature.toLowerCase()) {
      case "security cameras":
      case "security":
        return <Camera className="w-4 h-4" />
      case "ev charging":
        return <Zap className="w-4 h-4" />
      case "covered":
        return <Shield className="w-4 h-4" />
      default:
        return <CheckCircle className="w-4 h-4" />
    }
  }

  const filteredCars = data.areas
    .filter((area) => selectedArea === "all" || area.name === selectedArea)
    .flatMap((area) => area.parkedCars)
    .filter(
      (car) =>
        car.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
        car.licensePlate.toLowerCase().includes(searchTerm.toLowerCase()),
    )

  const totalSpaces = data.areas.reduce((sum, area) => sum + area.totalSpaces, 0)
  const totalOccupied = data.areas.reduce((sum, area) => sum + area.occupiedSpaces, 0)
  const totalAvailable = totalSpaces - totalOccupied

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Parking Information</h2>
        <p className="text-gray-600 dark:text-gray-300">View parking areas, availability, and exact car positions</p>
      </div>

      {/* Location Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <MapPin className="w-5 h-5 text-blue-600" />
            <span>{data.location}</span>
          </CardTitle>
          <CardDescription>Overall parking statistics and area breakdown</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{totalSpaces}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Total Spaces</div>
            </div>
            <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <div className="text-2xl font-bold text-red-600 dark:text-red-400">{totalOccupied}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Occupied</div>
            </div>
            <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">{totalAvailable}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Available</div>
            </div>
          </div>

          {/* Features */}
          <div className="space-y-3">
            <h4 className="font-medium text-gray-900 dark:text-white">Available Features</h4>
            <div className="grid grid-cols-2 gap-2">
              {data.features.map((feature, index) => (
                <div key={index} className="flex items-center space-x-2 text-sm">
                  {getFeatureIcon(feature)}
                  <span className="text-gray-700 dark:text-gray-300">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Car className="w-5 h-5 text-purple-600" />
            <span>Parking Areas</span>
          </CardTitle>
          <CardDescription>Breakdown by parking zones and availability</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {data.areas.map((area, index) => {
            const occupancyRate = Math.round((area.occupiedSpaces / area.totalSpaces) * 100)
            const available = area.totalSpaces - area.occupiedSpaces

            return (
              <div key={index} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <h5 className="font-semibold text-gray-900 dark:text-white">{area.name}</h5>
                  <Badge variant={occupancyRate > 80 ? "destructive" : occupancyRate > 60 ? "default" : "secondary"}>
                    {occupancyRate}% Full
                  </Badge>
                </div>

                <div className="grid grid-cols-3 gap-3 text-sm">
                  <div className="text-center">
                    <div className="font-medium text-gray-900 dark:text-white">{area.totalSpaces}</div>
                    <div className="text-gray-500 dark:text-gray-400">Total</div>
                  </div>
                  <div className="text-center">
                    <div className="font-medium text-red-600 dark:text-red-400">{area.occupiedSpaces}</div>
                    <div className="text-gray-500 dark:text-gray-400">Occupied</div>
                  </div>
                  <div className="text-center">
                    <div className="font-medium text-green-600 dark:text-green-400">{available}</div>
                    <div className="text-gray-500 dark:text-gray-400">Available</div>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-3">
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        occupancyRate > 80 ? "bg-red-500" : occupancyRate > 60 ? "bg-yellow-500" : "bg-green-500"
                      }`}
                      style={{ width: `${occupancyRate}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            )
          })}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Car className="w-5 h-5 text-green-600" />
            <span>Parked Vehicles</span>
          </CardTitle>
          <CardDescription>Exact positions of currently parked cars by area</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <h4 className="font-medium text-gray-900 dark:text-white">Filter & Search</h4>

            {/* Area Filter */}
            <div className="space-y-2">
              <Label htmlFor="area-filter">Filter by Area</Label>
              <select
                id="area-filter"
                value={selectedArea}
                onChange={(e) => setSelectedArea(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Areas</option>
                {data.areas.map((area) => (
                  <option key={area.name} value={area.name}>
                    {area.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search by position or license plate..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Parked Cars List */}
          <div className="space-y-3">
            <h4 className="font-medium text-gray-900 dark:text-white">
              Current Vehicles ({filteredCars.length}){selectedArea !== "all" && ` in ${selectedArea}`}
            </h4>
            {filteredCars.length > 0 ? (
              <div className="space-y-3">
                {filteredCars.map((car, index) => {
                  // Find which area this car belongs to
                  const carArea = data.areas.find((area) => area.parkedCars.some((c) => c.position === car.position))

                  return (
                    <div
                      key={index}
                      className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
                    >
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <div className="font-semibold text-gray-900 dark:text-white">Position: {car.position}</div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">License: {car.licensePlate}</div>
                          <div className="text-xs text-purple-600 dark:text-purple-400">Area: {carArea?.name}</div>
                          <div className="flex items-center space-x-1 text-xs text-gray-500 dark:text-gray-500">
                            <Clock className="w-3 h-3" />
                            <span>Parked {car.timeParked}</span>
                          </div>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          Occupied
                        </Badge>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-lg">
                <p className="font-medium">No vehicles found</p>
                <p className="text-sm">Try adjusting your search terms or area filter</p>
              </div>
            )}
          </div>

          {/* Action Button */}
          <div className="pt-4">
            <Button className="w-full flex items-center space-x-2">
              <Navigation className="w-4 h-4" />
              <span>Get Directions to Location</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
