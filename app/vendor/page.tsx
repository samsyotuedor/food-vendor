"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAppSelector, useAppDispatch } from "@/lib/redux/store"
import { fetchOrders } from "@/lib/redux/slices/order-slice"
import { fetchMenuItems } from "@/lib/redux/slices/vendor-slice"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Package, DollarSign, ShoppingBag, TrendingUp } from "lucide-react"
import { Line, LineChart, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

export default function VendorDashboard() {
  const router = useRouter()
  const dispatch = useAppDispatch()
  const { isAuthenticated, user } = useAppSelector((state) => state.auth)
  const { orders } = useAppSelector((state) => state.order)
  const { menuItems } = useAppSelector((state) => state.vendor)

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
      dispatch(fetchMenuItems(user.vendorId))
    }
  }, [isAuthenticated, user, router, dispatch])

  if (!isAuthenticated || user?.role !== "vendor") {
    return null
  }

  const vendorOrders = orders.filter((o) => o.vendorId === user.vendorId)
  const activeOrders = vendorOrders.filter(
    (o) => o.status === "pending" || o.status === "confirmed" || o.status === "preparing",
  ).length
  const totalRevenue = vendorOrders.filter((o) => o.paymentStatus === "completed").reduce((sum, o) => sum + o.total, 0)
  const completedOrders = vendorOrders.filter((o) => o.status === "delivered").length
  const availableItems = menuItems.filter((i) => i.isAvailable).length

  const orderTrendData = vendorOrders
    .reduce(
      (acc, order) => {
        const date = new Date(order.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })
        const existing = acc.find((item) => item.date === date)
        if (existing) {
          existing.orders += 1
          existing.revenue += order.paymentStatus === "completed" ? order.total : 0
        } else {
          acc.push({ date, orders: 1, revenue: order.paymentStatus === "completed" ? order.total : 0 })
        }
        return acc
      },
      [] as { date: string; orders: number; revenue: number }[],
    )
    .slice(-7)

  const stats = [
    { title: "Active Orders", value: activeOrders.toString(), icon: Package, color: "text-info" },
    { title: "Total Revenue", value: `₦${totalRevenue.toLocaleString()}`, icon: DollarSign, color: "text-success" },
    { title: "Completed Orders", value: completedOrders.toString(), icon: TrendingUp, color: "text-primary" },
    { title: "Menu Items", value: `${availableItems}/${menuItems.length}`, icon: ShoppingBag, color: "text-secondary" },
  ]

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Vendor Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {user.name}</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat) => {
            const Icon = stat.icon
            return (
              <Card key={stat.title}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                    <Icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                  <p className="text-2xl font-bold">{stat.value}</p>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Orders & Revenue Trend (Last 7 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={orderTrendData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="date" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "0.5rem",
                  }}
                />
                <Legend />
                <Line type="monotone" dataKey="orders" stroke="hsl(var(--primary))" strokeWidth={2} name="Orders" />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="hsl(var(--success))"
                  strokeWidth={2}
                  name="Revenue (₦)"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            {vendorOrders.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No orders yet</p>
            ) : (
              <div className="space-y-4">
                {vendorOrders.slice(0, 5).map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium">{order.customerName}</span>
                        <span
                          className={`text-xs px-2 py-1 rounded-full ${
                            order.status === "delivered"
                              ? "bg-success/10 text-success"
                              : order.status === "cancelled"
                                ? "bg-destructive/10 text-destructive"
                                : "bg-info/10 text-info"
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {order.items.length} items • {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">₦{order.total.toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground">{order.paymentStatus}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
