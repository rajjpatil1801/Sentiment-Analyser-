"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/hooks/use-toast"
import { GraduationCap, Users, Shield } from "lucide-react"

interface User {
  id: string
  email: string
  name: string
  phone: string
  studentId?: string
  department?: string
}

interface LoginFormProps {
  onLogin: (user: User) => void
}

export function LoginForm({ onLogin }: LoginFormProps) {
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)

    const formData = new FormData(e.currentTarget)
    const email = formData.get("email") as string
    const password = formData.get("password") as string

    // Simulate login validation
    setTimeout(() => {
      if (email && password) {
        const user: User = {
          id: "1",
          email,
          name: email.split("@")[0].replace(/[0-9]/g, "").replace(/\./g, " "),
          phone: "+1 (555) 123-4567",
          studentId: email.includes("@") ? email.split("@")[0].toUpperCase() : undefined,
          department: "Computer Science",
        }
        onLogin(user)
        toast({
          title: "Login successful",
          description: "Welcome to Campus Parking System!",
        })
      } else {
        toast({
          title: "Login failed",
          description: "Please enter valid credentials.",
          variant: "destructive",
        })
      }
      setIsLoading(false)
    }, 1000)
  }

  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)

    const formData = new FormData(e.currentTarget)
    const email = formData.get("email") as string
    const name = formData.get("name") as string
    const phone = formData.get("phone") as string
    const password = formData.get("password") as string
    const studentId = formData.get("studentId") as string
    const department = formData.get("department") as string

    // Simulate signup
    setTimeout(() => {
      if (email && name && password) {
        const user: User = {
          id: "1",
          email,
          name,
          phone: phone || "+1 (555) 123-4567",
          studentId: studentId || email.split("@")[0].toUpperCase(),
          department: department || "General",
        }
        onLogin(user)
        toast({
          title: "Registration successful",
          description: "Welcome to Campus Parking System!",
        })
      } else {
        toast({
          title: "Registration failed",
          description: "Please fill in all required fields.",
          variant: "destructive",
        })
      }
      setIsLoading(false)
    }, 1000)
  }

  return (
    <Card className="w-full shadow-lg">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold">Access Portal</CardTitle>
        <CardDescription className="text-base">
          Sign in with your institutional credentials or register for campus parking access
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="login" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="login" className="flex items-center space-x-2">
              <Shield className="w-4 h-4" />
              <span>Sign In</span>
            </TabsTrigger>
            <TabsTrigger value="signup" className="flex items-center space-x-2">
              <Users className="w-4 h-4" />
              <span>Register</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="login">
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">
                  Email / Student ID
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="student@university.edu or STUD123"
                  required
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium">
                  Password
                </Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="Enter your password"
                  required
                  className="h-11"
                />
              </div>
              <Button type="submit" className="w-full h-11 mt-6" disabled={isLoading}>
                {isLoading ? "Authenticating..." : "Sign In to Campus System"}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="signup">
            <form onSubmit={handleSignup} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="signup-name" className="text-sm font-medium">
                  Full Name
                </Label>
                <Input
                  id="signup-name"
                  name="name"
                  type="text"
                  placeholder="Enter your full name"
                  required
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signup-email" className="text-sm font-medium">
                  Email Address
                </Label>
                <Input
                  id="signup-email"
                  name="email"
                  type="email"
                  placeholder="student@university.edu"
                  required
                  className="h-11"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="signup-studentId" className="text-sm font-medium">
                    Student/Staff ID
                  </Label>
                  <Input id="signup-studentId" name="studentId" type="text" placeholder="STUD123456" className="h-11" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-department" className="text-sm font-medium">
                    Department
                  </Label>
                  <Input
                    id="signup-department"
                    name="department"
                    type="text"
                    placeholder="Computer Science"
                    className="h-11"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="signup-phone" className="text-sm font-medium">
                  Phone Number
                </Label>
                <Input id="signup-phone" name="phone" type="tel" placeholder="(555) 123-4567" className="h-11" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signup-password" className="text-sm font-medium">
                  Password
                </Label>
                <Input
                  id="signup-password"
                  name="password"
                  type="password"
                  placeholder="Create a secure password"
                  required
                  className="h-11"
                />
              </div>
              <Button type="submit" className="w-full h-11 mt-6" disabled={isLoading}>
                {isLoading ? "Creating Account..." : "Register for Campus Access"}
              </Button>
            </form>
          </TabsContent>
        </Tabs>

        <div className="mt-6 pt-6 border-t border-border">
          <div className="flex items-center justify-center space-x-4 text-sm text-muted-foreground">
            <div className="flex items-center space-x-1">
              <GraduationCap className="w-4 h-4" />
              <span>Campus Portal</span>
            </div>
            <span>•</span>
            <span>Secure Access</span>
            <span>•</span>
            <span>24/7 Support</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
