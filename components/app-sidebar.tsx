"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Menu } from "lucide-react"

interface SidebarLink {
  href: string
  label: string
  icon: React.ReactNode
}

interface AppSidebarProps {
  links: SidebarLink[]
  title: string
  icon: React.ReactNode
  className?: string
}

export function AppSidebar({ links, title, icon, className }: AppSidebarProps) {
  const pathname = usePathname()
  const [open, setOpen] = React.useState(false)

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 px-6 py-4 border-b">
        {icon}
        <span className="font-bold text-lg">{title}</span>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {links.map((link) => (
          <Link key={link.href} href={link.href} onClick={() => setOpen(false)}>
            <Button
              variant="ghost"
              className={cn(
                "w-full justify-start gap-3 h-11",
                pathname === link.href && "bg-accent text-accent-foreground",
              )}
            >
              {link.icon}
              {link.label}
            </Button>
          </Link>
        ))}
      </nav>
    </div>
  )

  return (
    <>
      {/* Mobile Sidebar */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild className="lg:hidden">
          <Button variant="ghost" size="icon" className="lg:hidden">
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="p-0 w-64">
          <SidebarContent />
        </SheetContent>
      </Sheet>

      {/* Desktop Sidebar */}
      <aside className={cn("hidden lg:flex flex-col w-64 border-r bg-card", className)}>
        <SidebarContent />
      </aside>
    </>
  )
}
