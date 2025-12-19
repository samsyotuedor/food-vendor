"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAppSelector, useAppDispatch } from "@/lib/redux/store"
import { removeFromCart, updateQuantity, clearCart } from "@/lib/redux/slices/cart-slice"
import { CustomerHeader } from "@/components/customer-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"

export default function CartPage() {
  const router = useRouter()
  const dispatch = useAppDispatch()
  const { isAuthenticated, user } = useAppSelector((state) => state.auth)
  const { items, vendorId } = useAppSelector((state) => state.cart)
  const { vendors } = useAppSelector((state) => state.vendor)

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth/login")
      return
    }

    if (user?.role !== "customer") {
      router.push("/")
    }
  }, [isAuthenticated, user, router])

  const vendor = vendors.find((v) => v.id === vendorId)

  const subtotal = items.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0)
  const deliveryFee = vendor?.deliveryFee || 0
  const total = subtotal + deliveryFee

  const handleUpdateQuantity = (menuItemId: string, newQuantity: number) => {
    if (newQuantity < 1) return
    dispatch(updateQuantity({ menuItemId, quantity: newQuantity }))
  }

  const handleRemoveItem = (menuItemId: string) => {
    dispatch(removeFromCart(menuItemId))
    toast.success("Item removed from cart")
  }

  const handleClearCart = () => {
    dispatch(clearCart())
    toast.success("Cart cleared")
  }

  const handleCheckout = () => {
    if (!vendor) return

    if (subtotal < vendor.minOrder) {
      toast.error(`Minimum order is ₦${vendor.minOrder.toLocaleString()}`)
      return
    }

    router.push("/customer/checkout")
  }

  if (!isAuthenticated || user?.role !== "customer") {
    return null
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <CustomerHeader />
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-md mx-auto text-center">
            <ShoppingBag className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-2xl font-bold mb-2">Your cart is empty</h2>
            <p className="text-muted-foreground mb-6">Add some delicious items to get started</p>
            <Link href="/customer">
              <Button>Browse Vendors</Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <CustomerHeader />

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold">Your Cart</h1>
            <Button variant="outline" size="sm" onClick={handleClearCart}>
              Clear Cart
            </Button>
          </div>

          {vendor && (
            <div className="mb-6 p-4 bg-muted/50 rounded-lg">
              <h3 className="font-semibold text-lg mb-1">{vendor.name}</h3>
              <p className="text-sm text-muted-foreground">Minimum order: ₦{vendor.minOrder.toLocaleString()}</p>
            </div>
          )}

          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              {items.map((item) => (
                <Card key={item.menuItem.id}>
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      <div className="h-20 w-20 rounded-md bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center flex-shrink-0">
                        <div className="text-3xl">🍽️</div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-lg mb-1">{item.menuItem.name}</h3>
                        <p className="text-sm text-muted-foreground mb-2">₦{item.menuItem.price.toLocaleString()}</p>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center border rounded-md">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleUpdateQuantity(item.menuItem.id, item.quantity - 1)}
                              disabled={item.quantity <= 1}
                              className="h-8 w-8 p-0"
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <span className="px-3 font-medium text-sm">{item.quantity}</span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleUpdateQuantity(item.menuItem.id, item.quantity + 1)}
                              className="h-8 w-8 p-0"
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>

                          <div className="flex items-center gap-4">
                            <span className="font-semibold">
                              ₦{(item.menuItem.price * item.quantity).toLocaleString()}
                            </span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveItem(item.menuItem.id)}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="lg:col-span-1">
              <Card className="sticky top-24">
                <CardContent className="p-6">
                  <h3 className="font-semibold text-lg mb-4">Order Summary</h3>

                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="font-medium">₦{subtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Delivery Fee</span>
                      <span className="font-medium">₦{deliveryFee.toLocaleString()}</span>
                    </div>
                    <div className="border-t pt-3">
                      <div className="flex justify-between">
                        <span className="font-semibold">Total</span>
                        <span className="font-bold text-lg text-primary">₦{total.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  {vendor && subtotal < vendor.minOrder && (
                    <p className="text-sm text-destructive mb-4">
                      Add ₦{(vendor.minOrder - subtotal).toLocaleString()} more to meet minimum order
                    </p>
                  )}

                  <Button onClick={handleCheckout} className="w-full" disabled={vendor && subtotal < vendor.minOrder}>
                    Proceed to Checkout
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
