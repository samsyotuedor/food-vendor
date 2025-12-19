"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAppSelector, useAppDispatch } from "@/lib/redux/store"
import { fetchOrders, updateOrderStatus } from "@/lib/redux/slices/order-slice"
import { VendorHeader } from "@/components/vendor-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import type { OrderStatus } from "@/lib/types"

export default function VendorOrdersPage() {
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

    if (user?.role !== "vendor") {
      router.push("/")
      return
    }

    if (user.vendorId) {
      dispatch(fetchOrders(user.vendorId))
    }
  }, [isAuthenticated, user, router, dispatch])

  if (!isAuthenticated || user?.role !== "vendor") {
    return null
  }

  const vendorOrders = orders.filter((o) => o.vendorId === user.vendorId)

  const filteredOrders = vendorOrders.filter((order) => {
    if (filter === "active") {
      return ["pending", "confirmed", "preparing", "ready", "out_for_delivery"].includes(order.status)
    }
    if (filter === "completed") {
      return ["delivered", "cancelled"].includes(order.status)
    }
    return true
  })

  const handleStatusUpdate = (orderId: string, newStatus: OrderStatus) => {
    dispatch(updateOrderStatus({ orderId, status: newStatus }))
    toast.success("Order status updated")
  }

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

  const getNextStatus = (currentStatus: OrderStatus): OrderStatus | null => {
    const statusFlow: Record<OrderStatus, OrderStatus | null> = {
      pending: "confirmed",
      confirmed: "preparing",
      preparing: "ready",
      ready: "out_for_delivery",
      out_for_delivery: "delivered",
      delivered: null,
      cancelled: null,
    }
    return statusFlow[currentStatus]
  }

  return (
    <div className="min-h-screen bg-background">
      <VendorHeader />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Order Management</h1>
          <p className="text-muted-foreground">Track and manage your orders</p>
        </div>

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
            <p className="text-muted-foreground">No orders found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const nextStatus = getNextStatus(order.status)
              return (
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
                      {/* Customer Info */}
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 text-sm">
                        <div>
                          <span className="text-muted-foreground">Customer: </span>
                          <span className="font-medium">{order.customerName}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Phone: </span>
                          <span className="font-medium">{order.customerPhone}</span>
                        </div>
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

                      {/* Total */}
                      <div className="flex justify-between items-center pt-2 border-t">
                        <span className="font-semibold">Total</span>
                        <span className="text-lg font-bold text-primary">₦{order.total.toLocaleString()}</span>
                      </div>

                      {/* Actions */}
                      {nextStatus && (
                        <div className="flex gap-2 pt-2">
                          <Button onClick={() => handleStatusUpdate(order.id, nextStatus)} className="flex-1">
                            Mark as {nextStatus.replace("_", " ")}
                          </Button>
                          {order.status === "pending" && (
                            <Button
                              variant="destructive"
                              onClick={() => handleStatusUpdate(order.id, "cancelled")}
                              className="flex-1"
                            >
                              Cancel Order
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
