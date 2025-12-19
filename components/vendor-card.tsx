import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Star, Clock, DollarSign } from "lucide-react"
import type { Vendor } from "@/lib/types"
import Link from "next/link"

interface VendorCardProps {
  vendor: Vendor
}

export function VendorCard({ vendor }: VendorCardProps) {
  return (
    <Link href={`/customer/vendor/${vendor.id}`}>
      <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer group">
        <div className="h-48 bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center relative overflow-hidden">
          <div className="text-6xl opacity-20 group-hover:scale-110 transition-transform duration-300">🍽️</div>
          {!vendor.isActive && (
            <Badge variant="secondary" className="absolute top-2 right-2">
              Closed
            </Badge>
          )}
        </div>
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-2">
            <div>
              <h3 className="font-semibold text-lg text-balance">{vendor.name}</h3>
              <p className="text-sm text-muted-foreground line-clamp-1">{vendor.description}</p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 text-warning fill-warning" />
              <span className="font-medium">{vendor.rating.toFixed(1)}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span>25-35 min</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1 text-muted-foreground">
              <DollarSign className="h-4 w-4" />
              <span>Min. ₦{vendor.minOrder.toLocaleString()}</span>
            </div>
            <span className="text-muted-foreground">Delivery: ₦{vendor.deliveryFee.toLocaleString()}</span>
          </div>

          <div className="flex flex-wrap gap-2 mt-3">
            {vendor.categories.slice(0, 3).map((category) => (
              <Badge key={category} variant="secondary" className="text-xs">
                {category}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
