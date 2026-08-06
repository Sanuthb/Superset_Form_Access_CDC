
"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { Sidebar } from "@/components/layout/sidebar"
import { Header } from "@/components/layout/header"

type UserRole = "student" | "admin" | "super-admin"

// Fallback: infer role from URL (used only until auth check resolves)
function getRoleFromPath(path: string): UserRole {
    // Check super-admin BEFORE admin — "/super-admin" contains "/admin"
    if (path.includes("/super-admin")) return "super-admin"
    if (path.includes("/admin")) return "admin"
    return "student"
}

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const pathname = usePathname()
    const [role, setRole] = useState<UserRole>(getRoleFromPath(pathname))

    useEffect(() => {
        // Fetch the real role from the auth session so super-admins
        // visiting /dashboard/admin/analytics see the correct sidebar
        fetch('/api/auth/me')
            .then(res => res.ok ? res.json() : null)
            .then(data => {
                const serverRole = data?.user?.role as UserRole | undefined
                if (serverRole === 'super-admin' || serverRole === 'admin' || serverRole === 'student') {
                    setRole(serverRole)
                }
                // Otherwise keep the path-based fallback
            })
            .catch(() => { /* keep path-based fallback */ })
    }, [])

    // Dynamic title based on role/path
    const getTitle = () => {
        const isComplaints = pathname.includes("/complaints")
        const isAuditLogs = pathname.includes("/audit-logs")
        if (role === 'super-admin') {
            if (pathname.includes("/analytics")) return 'Student Analytics & Profile Command Center'
            if (isComplaints) return 'Global Complaints Registry'
            if (isAuditLogs) return 'System Audit Logs'
            return 'Executive Oversight Overview'
        }
        if (role === 'admin') {
            if (pathname.includes("/analytics")) return 'Student Analytics & Profile Command Center'
            if (isComplaints) return 'All Student Complaints'
            if (isAuditLogs) return 'System Audit Logs'
            return 'Administrative Pending Actions'
        }
        return 'Student Support Portal'
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Sidebar role={role} />
            <main className="md:pl-64 flex flex-col min-h-screen">
                <Header title={getTitle()} />
                <div className="p-6 md:p-8 max-w-7xl mx-auto w-full flex-1">
                    {children}
                </div>
            </main>
        </div>
    )
}
