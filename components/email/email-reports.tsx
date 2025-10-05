"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Mail, CheckCircle, AlertCircle } from "lucide-react"

interface EmailReportsProps {
  className?: string
}

export function EmailReports({ className }: EmailReportsProps) {
  const [email, setEmail] = useState("")
  const [language, setLanguage] = useState("English")
  const [sections, setSections] = useState({
    "Seasonal/Festival Offers": true,
    "Stock & Inventory Insights": true,
    "Pricing & Category Strategy": true,
  })
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<{ type: "success" | "error", message: string } | null>(null)

  const handleSectionChange = (section: string, checked: boolean) => {
    setSections(prev => ({
      ...prev,
      [section]: checked
    }))
  }

  const handleGenerateReport = async () => {
    if (!email) {
      setResult({ type: "error", message: "Please enter an email address" })
      return
    }

    const selectedSections = Object.entries(sections)
      .filter(([_, isSelected]) => isSelected)
      .map(([section, _]) => section)

    if (selectedSections.length === 0) {
      setResult({ type: "error", message: "Please select at least one report section" })
      return
    }

    setIsLoading(true)
    setResult(null)

    try {
      const response = await fetch("http://localhost:5000/generate-report", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          language,
          sections: selectedSections,
        }),
      })

      const data = await response.json()

      if (data.success) {
        setResult({ type: "success", message: data.message })
      } else {
        setResult({ type: "error", message: data.error || "Failed to generate report" })
      }
    } catch (error) {
      setResult({ 
        type: "error", 
        message: "Network error. Please try again." 
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mail className="h-5 w-5" />
          AI-Powered Email Reports
        </CardTitle>
        <CardDescription>
          Generate and send AI-powered sales suggestions to your email
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Email Input */}
        <div className="space-y-2">
          <Label htmlFor="email">Email Address</Label>
          <Input
            id="email"
            type="email"
            placeholder="your-email@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        {/* Language Selection */}
        <div className="space-y-3">
          <Label>Report Language</Label>
          <RadioGroup value={language} onValueChange={setLanguage}>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="English" id="english" />
              <Label htmlFor="english">English</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="Hindi" id="hindi" />
              <Label htmlFor="hindi">Hindi</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="Kannada" id="kannada" />
              <Label htmlFor="kannada">Kannada</Label>
            </div>
          </RadioGroup>
        </div>

        {/* Report Sections */}
        <div className="space-y-3">
          <Label>Report Sections</Label>
          <div className="space-y-2">
            {Object.entries(sections).map(([section, isSelected]) => (
              <div key={section} className="flex items-center space-x-2">
                <Checkbox
                  id={section}
                  checked={isSelected}
                  onCheckedChange={(checked) => 
                    handleSectionChange(section, checked as boolean)
                  }
                />
                <Label htmlFor={section} className="text-sm">
                  {section}
                </Label>
              </div>
            ))}
          </div>
        </div>

        {/* Result Alert */}
        {result && (
          <Alert variant={result.type === "error" ? "destructive" : "default"}>
            {result.type === "success" ? (
              <CheckCircle className="h-4 w-4" />
            ) : (
              <AlertCircle className="h-4 w-4" />
            )}
            <AlertDescription>{result.message}</AlertDescription>
          </Alert>
        )}

        {/* Generate Button */}
        <Button 
          onClick={handleGenerateReport} 
          disabled={isLoading}
          className="w-full"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generating Report...
            </>
          ) : (
            <>
              <Mail className="mr-2 h-4 w-4" />
              Generate & Send Report
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  )
}
