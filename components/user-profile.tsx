"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { Edit2, Save, X, User, Mail, Phone, Award as IdCard, Building, Calendar } from "lucide-react"

interface UserProfileProps {
  user: {
    id: string
    email: string
    name: string
    phone: string
    studentId?: string
    department?: string
  }
  onUpdateUser: (user: {
    id: string
    email: string
    name: string
    phone: string
    studentId?: string
    department?: string
  }) => void
}

export function UserProfile({ user, onUpdateUser }: UserProfileProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState(user)
  const { toast } = useToast()

  const handleSave = () => {
    onUpdateUser(formData)
    localStorage.setItem("parking_user", JSON.stringify(formData))
    setIsEditing(false)
    toast({
      title: "Profile updated",
      description: "Your profile has been successfully updated.",
    })
  }

  const handleCancel = () => {
    setFormData(user)
    setIsEditing(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">User Profile</h2>
          <p className="text-muted-foreground">Manage your campus parking account information</p>
        </div>
        <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
          <IdCard className="w-3 h-3 mr-1" />
          Verified Member
        </Badge>
      </div>

      <Card className="shadow-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Avatar className="w-16 h-16 border-2 border-primary/20">
                <AvatarFallback className="bg-primary text-primary-foreground text-lg font-semibold">
                  {user.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <CardTitle className="text-xl">{user.name}</CardTitle>
                <CardDescription className="flex items-center space-x-2">
                  <Calendar className="w-4 h-4" />
                  <span>Member since 2024</span>
                  {user.studentId && (
                    <>
                      <span>•</span>
                      <span>ID: {user.studentId}</span>
                    </>
                  )}
                </CardDescription>
              </div>
            </div>
            {!isEditing ? (
              <Button variant="outline" onClick={() => setIsEditing(true)}>
                <Edit2 className="w-4 h-4 mr-2" />
                Edit Profile
              </Button>
            ) : (
              <div className="flex space-x-2">
                <Button size="sm" onClick={handleSave}>
                  <Save className="w-4 h-4 mr-2" />
                  Save Changes
                </Button>
                <Button size="sm" variant="outline" onClick={handleCancel}>
                  <X className="w-4 h-4 mr-2" />
                  Cancel
                </Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="name" className="flex items-center space-x-2 text-sm font-medium">
                <User className="w-4 h-4 text-muted-foreground" />
                <span>Full Name</span>
              </Label>
              {isEditing ? (
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="h-10"
                />
              ) : (
                <div className="text-sm bg-muted/50 p-3 rounded-md border">{user.name}</div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center space-x-2 text-sm font-medium">
                <Mail className="w-4 h-4 text-muted-foreground" />
                <span>Email Address</span>
              </Label>
              {isEditing ? (
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="h-10"
                />
              ) : (
                <div className="text-sm bg-muted/50 p-3 rounded-md border">{user.email}</div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="flex items-center space-x-2 text-sm font-medium">
                <Phone className="w-4 h-4 text-muted-foreground" />
                <span>Phone Number</span>
              </Label>
              {isEditing ? (
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="h-10"
                />
              ) : (
                <div className="text-sm bg-muted/50 p-3 rounded-md border">{user.phone}</div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="studentId" className="flex items-center space-x-2 text-sm font-medium">
                <IdCard className="w-4 h-4 text-muted-foreground" />
                <span>Student/Staff ID</span>
              </Label>
              {isEditing ? (
                <Input
                  id="studentId"
                  value={formData.studentId || ""}
                  onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                  className="h-10"
                />
              ) : (
                <div className="text-sm bg-muted/50 p-3 rounded-md border">{user.studentId || "Not provided"}</div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="department" className="flex items-center space-x-2 text-sm font-medium">
                <Building className="w-4 h-4 text-muted-foreground" />
                <span>Department</span>
              </Label>
              {isEditing ? (
                <Input
                  id="department"
                  value={formData.department || ""}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className="h-10"
                />
              ) : (
                <div className="text-sm bg-muted/50 p-3 rounded-md border">{user.department || "Not specified"}</div>
              )}
            </div>

            <div className="space-y-2">
              <Label className="flex items-center space-x-2 text-sm font-medium">
                <IdCard className="w-4 h-4 text-muted-foreground" />
                <span>System ID</span>
              </Label>
              <div className="text-sm bg-muted/50 p-3 rounded-md border font-mono">CPS-{user.id.padStart(6, "0")}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="shadow-sm">
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">24</div>
              <div className="text-sm text-muted-foreground">Parking Sessions</div>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-accent">156h</div>
              <div className="text-sm text-muted-foreground">Total Hours Parked</div>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-chart-3">3</div>
              <div className="text-sm text-muted-foreground">Favorite Locations</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
