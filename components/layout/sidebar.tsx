"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Home, FileText, Shield, FolderGit2, LogOut, File, History, BarChart3 } from "lucide-react"
import { cn } from "@/lib/utils"
import Image from "next/image"

export type UserRole = "student" | "admin" | "super-admin" | "sub-admin"

interface SidebarLink {
    href: string
    label: string
    icon: any
}

interface SidebarProps {
    role: UserRole
}

export function Sidebar({ role }: SidebarProps) {
    const pathname = usePathname()

    const links: Record<UserRole, SidebarLink[]> = {
        student: [
            { href: "/student", label: "Dashboard", icon: Home },
        ],
        admin: [
            { href: "/dashboard/admin", label: "Overview", icon: Home },
            { href: "/dashboard/admin/analytics", label: "Student Analytics", icon: BarChart3 },
            { href: "/dashboard/admin/complaints", label: "Complaints", icon: FolderGit2 },
            { href: "/dashboard/admin/users", label: "Users", icon: Shield },
            { href: "/dashboard/admin/files", label: "Files", icon: File },
            { href: "/dashboard/admin/audit-logs", label: "Audit Logs", icon: History },
            { href: "/dashboard/admin/settings", label: "Settings", icon: FileText },
        ],
        "super-admin": [
            { href: "/dashboard/super-admin", label: "Overview", icon: Home },
            { href: "/dashboard/admin/analytics", label: "Student Analytics", icon: BarChart3 },
            { href: "/dashboard/super-admin/complaints", label: "All Complaints", icon: FolderGit2 },
            { href: "/dashboard/super-admin/audit-logs", label: "Audit Logs", icon: History },
        ],
        "sub-admin": [
            { href: "/dashboard/sub-admin", label: "Overview", icon: Home },
            { href: "/dashboard/sub-admin/complaints", label: "Inbox", icon: FolderGit2 },
        ],
    }

    const currentLinks = links[role] || []

    return (
        <div className="w-64 border-r border-gray-200 bg-white h-screen fixed left-0 top-0 flex flex-col z-40 hidden md:flex">
            <div className="h-16 flex items-center flex-col px-6 border-b border-gray-200">
                <div className="flex justify-center ">
                    <Image src="/nhce_25_1.png" alt="NHCE Logo" width={400} height={400} loading="lazy" />
                </div>
            </div>

            <nav className="flex-1 p-4 space-y-1">
                {currentLinks.map((link) => {
                    const Icon = link.icon
                    const isActive = pathname === link.href
                    return (
                        <Link key={link.href} href={link.href}>
                            <span
                                className={cn(
                                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                                    isActive
                                        ? "bg-blue-50 text-blue-700"
                                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                                )}
                            >
                                <Icon className={cn("h-4 w-4", isActive ? "text-blue-600" : "text-gray-400")} />
                                {link.label}
                            </span>
                        </Link>
                    )
                })}
            </nav>
        </div>
    )
}
