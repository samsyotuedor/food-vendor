"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAppSelector, useAppDispatch } from "@/lib/redux/store"
import { fetchMenuItems, deleteMenuItem } from "@/lib/redux/slices/vendor-slice"
import { AddMenuItemDialog } from "@/components/add-menu-item-dialog"
import { EditMenuItemDialog } from "@/components/edit-menu-item-dialog"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Trash2, Search } from "lucide-react"
import { toast } from "@/lib/toast"

export default function VendorMenuPage() {
  const router = useRouter()
  const dispatch = useAppDispatch()
  const { isAuthenticated, user } = useAppSelector((state) => state.auth)
  const { menuItems, isLoading } = useAppSelector((state) => state.vendor)

  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth/login")
      return
    }

    if (user?.role !== "vendor") {
      router.push("/")
      return
    }

    if (user.vendorId) {
      dispatch(fetchMenuItems(user.vendorId))
    }
  }, [isAuthenticated, user, router, dispatch])

  if (!isAuthenticated || user?.role !== "vendor") {
    return null
  }

  const categories = Array.from(new Set(menuItems.map((item) => item.category)))

  const filteredItems = menuItems.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesCategory = !selectedCategory || item.category === selectedCategory

    return matchesSearch && matchesCategory
  })

  const handleDelete = (itemId: string, itemName: string) => {
    if (confirm(`Are you sure you want to delete "${itemName}"?`)) {
      dispatch(deleteMenuItem(itemId))
      toast.success("Menu item deleted successfully")
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">Menu Management</h1>
            <p className="text-muted-foreground">Manage your menu items and availability</p>
          </div>
          <AddMenuItemDialog vendorId={user.vendorId!} />
        </div>

        {/* Search and Filter */}
        <div className="mb-6 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search menu items..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2">
            <Button
              variant={selectedCategory === null ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(null)}
            >
              All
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

        {/* Menu Items Grid */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
            <p className="mt-4 text-muted-foreground">Loading menu...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              {menuItems.length === 0 ? "No menu items yet. Add your first item!" : "No items match your search"}
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => (
              <Card key={item.id} className="overflow-hidden">
                <div className="h-40 bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center relative">
                  <div className="text-5xl">🍽️</div>
                  {!item.isAvailable && (
                    <Badge variant="destructive" className="absolute top-2 right-2">
                      Unavailable
                    </Badge>
                  )}
                </div>
                <CardContent className="p-4">
                  <h3 className="font-semibold text-lg mb-1 text-balance">{item.name}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed mb-3">{item.description}</p>

                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xl font-bold text-primary">₦{item.price.toLocaleString()}</span>
                    <Badge variant="secondary">{item.category}</Badge>
                  </div>

                  <div className="flex gap-2">
                    <EditMenuItemDialog item={item} />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(item.id, item.name)}
                      className="text-destructive hover:text-destructive gap-2"
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
