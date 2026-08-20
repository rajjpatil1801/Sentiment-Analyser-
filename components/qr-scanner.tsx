"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { QrCode, Camera, Upload, MapPin } from "lucide-react"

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

interface QRScannerProps {
  onScan: (data: ParkingData) => void
}

export function QRScanner({ onScan }: QRScannerProps) {
  const [isScanning, setIsScanning] = useState(false)
  const [manualCode, setManualCode] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const { toast } = useToast()

  const mockParkingData: Record<string, ParkingData> = {
    PARK001: {
      location: "Downtown Mall - Level 2",
      areas: [
        {
          name: "Zone A",
          totalSpaces: 50,
          occupiedSpaces: 15,
          parkedCars: [
            { position: "A1-15", licensePlate: "ABC-123", timeParked: "2 hours ago" },
            { position: "A3-07", licensePlate: "GHI-321", timeParked: "30 minutes ago" },
            { position: "A2-33", licensePlate: "LMN-555", timeParked: "1 hour ago" },
          ],
        },
        {
          name: "Zone B",
          totalSpaces: 40,
          occupiedSpaces: 8,
          parkedCars: [
            { position: "B2-08", licensePlate: "XYZ-789", timeParked: "45 minutes ago" },
            { position: "B1-22", licensePlate: "DEF-456", timeParked: "1.5 hours ago" },
          ],
        },
        {
          name: "Zone C",
          totalSpaces: 30,
          occupiedSpaces: 12,
          parkedCars: [
            { position: "C1-05", licensePlate: "PQR-888", timeParked: "3 hours ago" },
            { position: "C2-18", licensePlate: "STU-999", timeParked: "25 minutes ago" },
          ],
        },
      ],
      features: ["Covered", "Security Cameras", "EV Charging", "24/7 Access"],
    },
    PARK002: {
      location: "City Center Plaza",
      areas: [
        {
          name: "Level 1",
          totalSpaces: 60,
          occupiedSpaces: 25,
          parkedCars: [
            { position: "L1-A05", licensePlate: "JKL-654", timeParked: "3 hours ago" },
            { position: "L1-B12", licensePlate: "MNO-987", timeParked: "1 hour ago" },
            { position: "L1-C18", licensePlate: "VWX-111", timeParked: "2 hours ago" },
          ],
        },
        {
          name: "Level 2",
          totalSpaces: 55,
          occupiedSpaces: 18,
          parkedCars: [
            { position: "L2-C03", licensePlate: "PQR-147", timeParked: "20 minutes ago" },
            { position: "L2-D15", licensePlate: "YZA-222", timeParked: "1.5 hours ago" },
          ],
        },
      ],
      features: ["Valet Service", "Covered", "Reserved Spots"],
    },
    PARK003: {
      location: "Airport Terminal A",
      areas: [
        {
          name: "Short-term Zone",
          totalSpaces: 80,
          occupiedSpaces: 45,
          parkedCars: [
            { position: "ST-A-R5-S12", licensePlate: "STU-258", timeParked: "6 hours ago" },
            { position: "ST-B-R2-S08", licensePlate: "VWX-369", timeParked: "4 hours ago" },
            { position: "ST-A-R3-S25", licensePlate: "YZA-741", timeParked: "2.5 hours ago" },
          ],
        },
        {
          name: "Long-term Zone",
          totalSpaces: 120,
          occupiedSpaces: 67,
          parkedCars: [
            { position: "LT-C-R1-S03", licensePlate: "BCD-852", timeParked: "1 day ago" },
            { position: "LT-B-R7-S18", licensePlate: "EFG-963", timeParked: "3 days ago" },
            { position: "LT-D-R4-S22", licensePlate: "HIJ-444", timeParked: "2 days ago" },
          ],
        },
        {
          name: "Premium Zone",
          totalSpaces: 25,
          occupiedSpaces: 8,
          parkedCars: [{ position: "PR-A-S05", licensePlate: "KLM-777", timeParked: "2 hours ago" }],
        },
      ],
      features: ["Shuttle Service", "Long-term Parking", "Security"],
    },
  }

  const handleScanSimulation = () => {
    setIsScanning(true)

    // Simulate scanning delay
    setTimeout(() => {
      const codes = Object.keys(mockParkingData)
      const randomCode = codes[Math.floor(Math.random() * codes.length)]
      const parkingData = mockParkingData[randomCode]

      onScan(parkingData)
      setIsScanning(false)

      toast({
        title: "QR Code Scanned Successfully",
        description: `Found parking data for ${parkingData.location}`,
      })
    }, 2000)
  }

  const handleManualEntry = () => {
    const code = manualCode.toUpperCase()
    const parkingData = mockParkingData[code]

    if (parkingData) {
      onScan(parkingData)
      setManualCode("")
      toast({
        title: "Code Processed Successfully",
        description: `Found parking data for ${parkingData.location}`,
      })
    } else {
      toast({
        title: "Invalid Code",
        description: "Please check the code and try again.",
        variant: "destructive",
      })
    }
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      // Simulate QR code reading from image
      setTimeout(() => {
        const codes = Object.keys(mockParkingData)
        const randomCode = codes[Math.floor(Math.random() * codes.length)]
        const parkingData = mockParkingData[randomCode]

        onScan(parkingData)

        toast({
          title: "QR Code Read from Image",
          description: `Found parking data for ${parkingData.location}`,
        })
      }, 1500)
    }
  }

  const startCamera = async () => {
    try {
      if (stream) return
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError("Camera not supported on this device/browser.")
        toast({
          title: "Camera Unavailable",
          description: "Your device does not support camera access.",
          variant: "destructive",
        })
        return
      }
      const media = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      })
      setStream(media)
      if (videoRef.current) {
        videoRef.current.srcObject = media
        await videoRef.current.play()
      }
      setCameraError(null)
      toast({ title: "Camera Started", description: "Point the camera at a QR code to scan." })
    } catch (err) {
      setCameraError("Camera permission denied or unavailable.")
      toast({ title: "Camera Error", description: "Permission denied or camera unavailable.", variant: "destructive" })
    }
  }

  const stopCamera = () => {
    try {
      stream?.getTracks().forEach((t) => t.stop())
      setStream(null)
      if (videoRef.current) {
        videoRef.current.srcObject = null
      }
      toast({ title: "Camera Stopped", description: "Camera feed has been turned off." })
    } catch {}
  }

  useEffect(() => {
    return () => {
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [stream])

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">QR Code Scanner</h2>
        <p className="text-gray-600 dark:text-gray-300">Scan a parking QR code to view available spots and pricing</p>
      </div>

      {/* Camera Scanner */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Camera className="w-5 h-5" />
            <span>Camera Scanner</span>
          </CardTitle>
          <CardDescription>Use your device camera to scan QR codes</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-4 text-center">
            {stream ? (
              <div className="space-y-2">
                <video
                  ref={videoRef}
                  className="w-full h-64 object-cover rounded-md bg-black"
                  autoPlay
                  muted
                  playsInline
                  aria-label="Live camera preview"
                />
                <p className="text-xs text-gray-600 dark:text-gray-300">
                  Align the QR within the frame, then tap "Scan QR Now".
                </p>
              </div>
            ) : isScanning ? (
              <div className="space-y-4 py-6">
                <div className="w-16 h-16 mx-auto border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-gray-600 dark:text-gray-300">Scanning for QR code...</p>
              </div>
            ) : (
              <div className="space-y-4 py-6">
                <QrCode className="w-16 h-16 mx-auto text-gray-400" />
                <p className="text-gray-600 dark:text-gray-300">Position the QR code within the camera frame</p>
              </div>
            )}
          </div>

          {!stream ? (
            <Button onClick={startCamera} className="w-full">
              Start Camera Scan
            </Button>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <Button onClick={handleScanSimulation} className="w-full" disabled={isScanning}>
                {isScanning ? "Scanning..." : "Scan QR Now"}
              </Button>
              <Button variant="outline" onClick={stopCamera} className="w-full bg-transparent">
                Stop Camera
              </Button>
            </div>
          )}

          {cameraError && (
            <p className="text-sm text-red-600 dark:text-red-400" role="alert">
              {cameraError}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Upload Image */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Upload className="w-5 h-5" />
            <span>Upload QR Image</span>
          </CardTitle>
          <CardDescription>Upload an image containing a QR code</CardDescription>
        </CardHeader>
        <CardContent>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
          <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="w-full">
            <Upload className="w-4 h-4 mr-2" />
            Choose Image File
          </Button>
        </CardContent>
      </Card>

      {/* Manual Entry */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <MapPin className="w-5 h-5" />
            <span>Manual Code Entry</span>
          </CardTitle>
          <CardDescription>Enter the parking code manually if scanning isn't working</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="manual-code">Parking Code</Label>
            <Input
              id="manual-code"
              placeholder="Enter code (e.g., PARK001)"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              className="uppercase"
            />
          </div>
          <Button onClick={handleManualEntry} className="w-full" disabled={!manualCode.trim()}>
            Process Code
          </Button>
        </CardContent>
      </Card>

      {/* Sample Codes */}
      <Card className="bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
        <CardHeader>
          <CardTitle className="text-blue-900 dark:text-blue-100">Demo Codes</CardTitle>
          <CardDescription className="text-blue-700 dark:text-blue-300">
            Try these sample codes to test the system
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {Object.keys(mockParkingData).map((code) => (
              <Button
                key={code}
                variant="outline"
                size="sm"
                onClick={() => {
                  setManualCode(code)
                  handleManualEntry()
                }}
                className="text-xs"
              >
                {code}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
