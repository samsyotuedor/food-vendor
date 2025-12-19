"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { useAppSelector, useAppDispatch } from "@/lib/redux/store"
import { fetchMenuItems, setCurrentVendor } from "@/lib/redux/slices/vendor-slice"
import { CustomerHeader } from "@/components/customer-header"
import { MenuItemCard } from "@/components/menu-item-card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Star, MapPin, Phone, Clock, ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function VendorMenuPage() {
  const params = useParams()
  const router = useRouter()
  const dispatch = useAppDispatch()
  const { isAuthenticated } = useAppSelector((state) => state.auth)
  const { vendors, menuItems, isLoading } = useAppSelector((state) => state.vendor)

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  const vendorId = params.id as string
  const vendor = vendors.find((v) => v.id === vendorId)

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth/login")
      return
    }

    if (vendor) {
      dispatch(setCurrentVendor(vendor))
      dispatch(fetchMenuItems(vendorId))
    }
  }, [isAuthenticated, vendorId, vendor, router, dispatch])

  if (!vendor) {
    return (
      <div className="min-h-screen bg-background">
        <CustomerHeader />
        <div className="container mx-auto px-4 py-8">
          <p>Vendor not found</p>
        </div>
      </div>
    )
  }

  const categories = Array.from(new Set(menuItems.map((item) => item.category)))

  const filteredItems = selectedCategory ? menuItems.filter((item) => item.category === selectedCategory) : menuItems

  return (
    <div className="min-h-screen bg-background">
      <CustomerHeader />

      <div className="container mx-auto px-4 py-8">
        <Link href="/customer">
          <Button variant="ghost" size="sm" className="mb-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Vendors
          </Button>
        </Link>

        {/* Vendor Info */}
        <div className="mb-8 bg-card rounded-lg p-6 border">
          <div className="flex flex-col md:flex-row gap-6">
            <div className="h-32 w-32 rounded-lg bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center flex-shrink-0">
              <div className="text-5xl">🍽️</div>
            </div>

            <div className="flex-1">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h1 className="text-3xl font-bold mb-1">{vendor.name}</h1>
                  <p className="text-muted-foreground leading-relaxed">{vendor.description}</p>
                </div>
                {!vendor.isActive && <Badge variant="secondary">Closed</Badge>}
              </div>

              <div className="flex flex-wrap gap-4 mt-4 text-sm">
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 text-warning fill-warning" />
                  <span className="font-medium">{vendor.rating.toFixed(1)}</span>
                </div>
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span>25-35 min delivery</span>
                </div>
                <div className="flex items-center gap-1 text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>{vendor.address}</span>
                </div>
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Phone className="h-4 w-4" />
                  <span>{vendor.phone}</span>
                </div>
              </div>

              <div className="flex items-center gap-4 mt-4 text-sm">
                <span className="text-muted-foreground">Min. Order: ₦{vendor.minOrder.toLocaleString()}</span>
                <span className="text-muted-foreground">Delivery Fee: ₦{vendor.deliveryFee.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Categories */}
        <div className="mb-6">
          <div className="flex gap-2 overflow-x-auto pb-2">
            <Button
              variant={selectedCategory === null ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(null)}
            >
              All Items
            </Button>
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category)}
                className="whitespace-nowrap"
              >
                {category}
              </Button>
            ))}
          </div>
        </div>

        {/* Menu Items */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
            <p className="mt-4 text-muted-foreground">Loading menu...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No menu items available</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => (
              <MenuItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
