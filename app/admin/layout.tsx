"use client"

import type React from "react"
import { useAppSelector, useAppDispatch } from "@/lib/redux/store"
import { logout } from "@/lib/redux/slices/auth-slice"
import { AppSidebar } from "@/components/app-sidebar"
import { Shield, LayoutDashboard, Store, Users, Package, LogOut, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Menu } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const dispatch = useAppDispatch()
  const { user } = useAppSelector((state) => state.auth)
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    dispatch(logout())
    router.push("/")
  }

  const sidebarLinks = [
    { href: "/admin", label: "Dashboard", icon: <LayoutDashboard className="h-5 w-5" /> },
    { href: "/admin/vendors", label: "Vendors", icon: <Store className="h-5 w-5" /> },
    { href: "/admin/customers", label: "Customers", icon: <Users className="h-5 w-5" /> },
    { href: "/admin/orders", label: "Orders", icon: <Package className="h-5 w-5" /> },
  ]

  return (
    <div className="flex h-screen overflow-hidden">
      <AppSidebar links={sidebarLinks} title="Admin Portal" icon={<Shield className="h-6 w-6 text-primary" />} />

      <div className="flex flex-col flex-1 overflow-hidden">
        <header className="lg:hidden sticky top-0 z-40 w-full border-b bg-card/95 backdrop-blur">
          <div className="flex h-14 items-center justify-between px-4">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-64">
                <div className="flex flex-col h-full">
                  <div className="flex items-center gap-2 px-6 py-4 border-b">
                    <Shield className="h-6 w-6 text-primary" />
                    <span className="font-bold text-lg">Admin Portal</span>
                  </div>
                  <nav className="flex-1 p-4 space-y-1">
                    {sidebarLinks.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent transition-colors"
                      >
                        {link.icon}
                        {link.label}
                      </a>
                    ))}
                  </nav>
                </div>
              </SheetContent>
            </Sheet>

            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              <span className="font-bold">Admin Portal</span>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2 bg-transparent">
                  <User className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>{user?.name}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-destructive cursor-pointer">
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <header className="hidden lg:flex sticky top-0 z-40 w-full border-b bg-card/95 backdrop-blur">
          <div className="flex h-14 items-center justify-end px-6 w-full">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2 bg-transparent">
                  <User className="h-4 w-4" />
                  <span>{user?.name}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>Admin Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-destructive cursor-pointer">
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  )
}
