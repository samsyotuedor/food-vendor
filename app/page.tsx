"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAppSelector } from "@/lib/redux/store"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Utensils, Store, Shield, ArrowRight } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  const router = useRouter()
  const { isAuthenticated, user } = useAppSelector((state) => state.auth)

  useEffect(() => {
    if (isAuthenticated && user) {
      // Redirect based on user role
      switch (user.role) {
        case "customer":
          router.push("/customer")
          break
        case "vendor":
          router.push("/vendor")
          break
        case "superadmin":
          router.push("/admin")
          break
      }
    }
  }, [isAuthenticated, user, router])

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="flex flex-col items-center justify-center text-center mb-16">
          <div className="mb-6 flex items-center gap-2">
            <Utensils className="h-12 w-12 text-primary" />
            <h1 className="text-5xl font-bold text-balance">FoodHub</h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl text-balance leading-relaxed mb-8">
            Your premier food delivery platform connecting hungry customers with the best local vendors
          </p>
          <div className="flex gap-4 flex-wrap justify-center">
            <Link href="/auth/login">
              <Button size="lg" className="gap-2">
                Get Started <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/customer">
              <Button size="lg" variant="outline">
                Browse Vendors
              </Button>
            </Link>
          </div>
        </div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          <Card className="p-6 hover:shadow-lg transition-shadow">
            <div className="mb-4 flex items-center justify-center h-12 w-12 rounded-lg bg-primary/10">
              <Utensils className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">For Customers</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Browse menus, place orders, and track deliveries in real-time from your favorite vendors
            </p>
            <Link href="/auth/register?role=customer">
              <Button variant="ghost" className="gap-2 p-0 h-auto">
                Sign up as Customer <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-shadow">
            <div className="mb-4 flex items-center justify-center h-12 w-12 rounded-lg bg-secondary/10">
              <Store className="h-6 w-6 text-secondary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">For Vendors</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Manage your menu, process orders, and grow your business with powerful analytics
            </p>
            <Link href="/auth/register?role=vendor">
              <Button variant="ghost" className="gap-2 p-0 h-auto">
                Sign up as Vendor <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-shadow">
            <div className="mb-4 flex items-center justify-center h-12 w-12 rounded-lg bg-info/10">
              <Shield className="h-6 w-6 text-info" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Platform Admin</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Comprehensive platform management with vendor oversight and detailed analytics
            </p>
            <Link href="/auth/login">
              <Button variant="ghost" className="gap-2 p-0 h-auto">
                Admin Login <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </Card>
        </div>

        {/* Stats Section */}
        <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
          <div className="text-center">
            <div className="text-4xl font-bold text-primary mb-2">500+</div>
            <div className="text-sm text-muted-foreground">Active Vendors</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-primary mb-2">10k+</div>
            <div className="text-sm text-muted-foreground">Happy Customers</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-primary mb-2">50k+</div>
            <div className="text-sm text-muted-foreground">Orders Delivered</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-primary mb-2">4.8</div>
            <div className="text-sm text-muted-foreground">Average Rating</div>
          </div>
        </div>
      </div>
    </div>
  )
}
