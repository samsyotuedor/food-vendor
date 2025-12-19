"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAppSelector, useAppDispatch } from "@/lib/redux/store"
import { fetchOrders } from "@/lib/redux/slices/order-slice"
import { CustomerHeader } from "@/components/customer-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Package } from "lucide-react"
import Link from "next/link"
import type { OrderStatus } from "@/lib/types"

export default function CustomerOrdersPage() {
  const router = useRouter()
  const dispatch = useAppDispatch()
  const { isAuthenticated, user } = useAppSelector((state) => state.auth)
  const { orders, isLoading } = useAppSelector((state) => state.order)

  const [filter, setFilter] = useState<"all" | "active" | "completed">("active")

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth/login")
      return
    }

    if (user?.role !== "customer") {
      router.push("/")
      return
    }

    dispatch(fetchOrders(user.id))
  }, [isAuthenticated, user, router, dispatch])

  if (!isAuthenticated || user?.role !== "customer") {
    return null
  }

  const customerOrders = orders.filter((o) => o.customerId === user.id)

  const filteredOrders = customerOrders.filter((order) => {
    if (filter === "active") {
      return ["pending", "confirmed", "preparing", "ready", "out_for_delivery"].includes(order.status)
    }
    if (filter === "completed") {
      return ["delivered", "cancelled"].includes(order.status)
    }
    return true
  })

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case "pending":
        return "bg-warning/10 text-warning"
      case "confirmed":
      case "preparing":
        return "bg-info/10 text-info"
      case "ready":
      case "out_for_delivery":
        return "bg-primary/10 text-primary"
      case "delivered":
        return "bg-success/10 text-success"
      case "cancelled":
        return "bg-destructive/10 text-destructive"
      default:
        return "bg-muted/10 text-muted-foreground"
    }
  }

  const getStatusMessage = (status: OrderStatus) => {
    const messages: Record<OrderStatus, string> = {
      pending: "Your order is being reviewed",
      confirmed: "Order confirmed by vendor",
      preparing: "Your food is being prepared",
      ready: "Your order is ready for pickup",
      out_for_delivery: "Your order is on the way",
      delivered: "Order delivered successfully",
      cancelled: "Order was cancelled",
    }
    return messages[status]
  }

  return (
    <div className="min-h-screen bg-background">
      <CustomerHeader />

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">My Orders</h1>

          {/* Filter Tabs */}
          <div className="flex gap-2 mb-6">
            <Button variant={filter === "all" ? "default" : "outline"} onClick={() => setFilter("all")}>
              All Orders
            </Button>
            <Button variant={filter === "active" ? "default" : "outline"} onClick={() => setFilter("active")}>
              Active
            </Button>
            <Button variant={filter === "completed" ? "default" : "outline"} onClick={() => setFilter("completed")}>
              Completed
            </Button>
          </div>

          {/* Orders List */}
          {isLoading ? (
            <div className="text-center py-12">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
              <p className="mt-4 text-muted-foreground">Loading orders...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="text-center py-12">
              <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-6">No orders found</p>
              <Link href="/customer">
                <Button>Start Ordering</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => (
                <Card key={order.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">Order #{order.id.slice(-8)}</CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                          {new Date(order.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <Badge className={getStatusColor(order.status)}>{order.status.replace("_", " ")}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {/* Status Message */}
                      <div className="p-3 bg-muted/50 rounded-lg">
                        <p className="text-sm font-medium">{getStatusMessage(order.status)}</p>
                        {order.estimatedDeliveryTime && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Estimated delivery: {order.estimatedDeliveryTime}
                          </p>
                        )}
                      </div>

                      {/* Items */}
                      <div>
                        <h4 className="font-semibold mb-2">Items:</h4>
                        <div className="space-y-2">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between text-sm">
                              <span>
                                {item.quantity}x {item.menuItem.name}
                              </span>
                              <span className="font-medium">
                                ₦{(item.menuItem.price * item.quantity).toLocaleString()}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Delivery Address */}
                      <div className="text-sm">
                        <span className="text-muted-foreground">Delivery to: </span>
                        <span className="font-medium">{order.deliveryAddress}</span>
                      </div>

                      {/* Total */}
                      <div className="flex justify-between items-center pt-2 border-t">
                        <div>
                          <span className="font-semibold">Total</span>
                          <span className="text-xs text-muted-foreground ml-2">
                            ({order.paymentMethod} - {order.paymentStatus})
                          </span>
                        </div>
                        <span className="text-lg font-bold text-primary">₦{order.total.toLocaleString()}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
