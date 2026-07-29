
"use client"

import { usePathname } from "next/navigation"
import { Sidebar } from "@/components/layout/sidebar"
import { Header } from "@/components/layout/header"

// This would typically come from an auth session
function getRoleFromPath(path: string): "student" | "admin" | "super-admin" {
    if (path.includes("/admin")) return "admin"
    if (path.includes("/super-admin")) return "super-admin"
    return "student"
}

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const pathname = usePathname()
    const role = getRoleFromPath(pathname)

    // Dynamic title based on role/path
    const getTitle = () => {
        const isComplaints = pathname.includes("/complaints")
        const isAuditLogs = pathname.includes("/audit-logs")
        if (role === 'super-admin') {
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
