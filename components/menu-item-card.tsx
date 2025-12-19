"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus, Minus } from "lucide-react"
import type { MenuItem } from "@/lib/types"
import { useAppDispatch } from "@/lib/redux/store"
import { addToCart } from "@/lib/redux/slices/cart-slice"
import { toast } from "sonner"

interface MenuItemCardProps {
  item: MenuItem
}

export function MenuItemCard({ item }: MenuItemCardProps) {
  const dispatch = useAppDispatch()
  const [quantity, setQuantity] = useState(1)

  const handleAddToCart = () => {
    dispatch(addToCart({ menuItem: item, quantity }))
    toast.success(`Added ${item.name} to cart`)
    setQuantity(1)
  }

  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow">
      <div className="h-40 bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center relative">
        <div className="text-5xl">🍽️</div>
        {item.tags.includes("Popular") && (
          <Badge className="absolute top-2 left-2 bg-success text-success-foreground">Popular</Badge>
        )}
        {!item.isAvailable && (
          <Badge variant="destructive" className="absolute top-2 right-2">
            Sold Out
          </Badge>
        )}
      </div>
      <CardContent className="p-4">
        <div className="mb-2">
          <h3 className="font-semibold text-lg text-balance">{item.name}</h3>
          <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">{item.description}</p>
        </div>

        <div className="flex items-center gap-2 mb-3">
          {item.tags.map((tag) => (
            <Badge key={tag} variant="outline" className="text-xs">
              {tag}
            </Badge>
          ))}
        </div>

        <div className="flex items-center justify-between mb-3">
          <span className="text-xl font-bold text-primary">₦{item.price.toLocaleString()}</span>
          <span className="text-sm text-muted-foreground">{item.preparationTime} mins</span>
        </div>

        {item.isAvailable ? (
          <div className="flex items-center gap-2">
            <div className="flex items-center border rounded-md">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={quantity <= 1}
                className="h-9 w-9 p-0"
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="px-3 font-medium">{quantity}</span>
              <Button variant="ghost" size="sm" onClick={() => setQuantity(quantity + 1)} className="h-9 w-9 p-0">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <Button onClick={handleAddToCart} className="flex-1">
              Add to Cart
            </Button>
          </div>
        ) : (
          <Button disabled className="w-full">
            Unavailable
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
