"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Upload, FileText, X } from "lucide-react"
import { cn } from "@/lib/utils"

interface FileUploadProps {
  onFileAnalyzed: (result: any) => void
  isAnalyzing: boolean
}

export function FileUpload({ onFileAnalyzed, isAnalyzing }: FileUploadProps) {
  const [dragActive, setDragActive] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    const files = e.dataTransfer.files
    if (files && files[0]) {
      handleFile(files[0])
    }
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files[0]) {
      handleFile(files[0])
    }
  }

  const handleFile = (file: File) => {
    const validTypes = ["text/plain", "text/csv", "application/csv"]
    const validExtensions = [".txt", ".csv"]

    const hasValidType = validTypes.includes(file.type)
    const hasValidExtension = validExtensions.some((ext) => file.name.toLowerCase().endsWith(ext))

    if (!hasValidType && !hasValidExtension) {
      alert("Please upload a .txt or .csv file")
      return
    }

    setUploadedFile(file)
  }

  const analyzeFile = async () => {
    if (!uploadedFile) return

    try {
      const text = await uploadedFile.text()
      const fileType = uploadedFile.name.toLowerCase().endsWith(".csv") ? "csv" : "txt"

      const response = await fetch("/api/analyze-file", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: text,
          fileType: fileType,
          fileName: uploadedFile.name,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to analyze file")
      }

      const result = await response.json()
      onFileAnalyzed(result)
    } catch (error) {
      console.error("Error analyzing file:", error)
      alert("Error analyzing file. Please try again.")
    }
  }

  const removeFile = () => {
    setUploadedFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          File Analysis
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!uploadedFile ? (
          <div
            className={cn(
              "border-2 border-dashed rounded-lg p-8 text-center transition-colors",
              dragActive
                ? "border-primary bg-primary/5"
                : "border-muted-foreground/25 hover:border-muted-foreground/50",
            )}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-sm text-muted-foreground mb-2">Drag and drop your file here, or click to browse</p>
            <p className="text-xs text-muted-foreground mb-4">Supports .txt and .csv files</p>
            <Button variant="outline" onClick={() => fileInputRef.current?.click()} disabled={isAnalyzing}>
              Choose File
            </Button>
            <input ref={fileInputRef} type="file" accept=".txt,.csv" onChange={handleFileInput} className="hidden" />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                <span className="text-sm font-medium">{uploadedFile.name}</span>
                <span className="text-xs text-muted-foreground">({(uploadedFile.size / 1024).toFixed(1)} KB)</span>
              </div>
              <Button variant="ghost" size="sm" onClick={removeFile} disabled={isAnalyzing}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex gap-2">
              <Button onClick={analyzeFile} disabled={isAnalyzing} className="flex-1">
                {isAnalyzing ? "Analyzing..." : "Analyze File"}
              </Button>
              <Button variant="outline" onClick={() => fileInputRef.current?.click()} disabled={isAnalyzing}>
                Change File
              </Button>
            </div>
            <input ref={fileInputRef} type="file" accept=".txt,.csv" onChange={handleFileInput} className="hidden" />
          </div>
        )}

        <div className="text-xs text-muted-foreground">
          <p>
            <strong>TXT files:</strong> Each line will be analyzed as a separate review
          </p>
          <p>
            <strong>CSV files:</strong> First text column will be used for analysis
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
