"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Search, Clock, Activity, ShieldAlert, CheckCircle2, UserCheck, ShieldCheck } from "lucide-react"
import { cn } from "@/lib/utils"

interface AuditLog {
    id: string
    action: string
    performed_by: string
    request_id: string | null
    timestamp: string
    student_name: string | null
    student_usn: string | null
}

export function AuditLogsView() {
    const [logs, setLogs] = useState<AuditLog[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")

    useEffect(() => {
        fetchLogs()
    }, [])

    const fetchLogs = async () => {
        try {
            const response = await fetch('/api/audit-logs')
            const data = await response.json()
            if (data.success) {
                setLogs(data.data)
            }
        } catch (error) {
            console.error('Error fetching audit logs:', error)
        } finally {
            setLoading(false)
        }
    }

    const getActionStyles = (action: string) => {
        const act = action.toLowerCase()
        if (act.includes('reject')) return "bg-rose-50 text-rose-700 border-rose-100"
        if (act.includes('resolved') || act.includes('accept') || act.includes('approve')) return "bg-emerald-50 text-emerald-700 border-emerald-100"
        if (act.includes('forward') || act.includes('escalat')) return "bg-indigo-50 text-indigo-700 border-indigo-100"
        if (act.includes('review')) return "bg-amber-50 text-amber-700 border-amber-100"
        if (act.includes('submit')) return "bg-blue-50 text-blue-700 border-blue-100"
        return "bg-slate-50 text-slate-700 border-slate-100"
    }

    const getPerformerStyles = (performer: string) => {
        switch (performer) {
            case "Super Admin": return "bg-purple-100 text-purple-800 border-purple-200"
            case "Admin": return "bg-blue-100 text-blue-800 border-blue-200"
            default: return "bg-gray-100 text-gray-800 border-gray-200"
        }
    }

    const filteredLogs = logs.filter(log =>
        log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.performed_by.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (log.student_name && log.student_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (log.student_usn && log.student_usn.toLowerCase().includes(searchTerm.toLowerCase()))
    )

    // Compute stats
    const stats = [
        { 
            label: "Total Actions Recorded", 
            value: logs.length, 
            icon: Activity, 
            color: "text-blue-600",
            bg: "bg-blue-50"
        },
        { 
            label: "Super Admin Decisions", 
            value: logs.filter(l => l.performed_by === 'Super Admin').length, 
            icon: ShieldCheck, 
            color: "text-purple-600",
            bg: "bg-purple-50"
        },
        { 
            label: "Admin Review & Escalate Actions", 
            value: logs.filter(l => l.performed_by === 'Admin').length, 
            icon: UserCheck, 
            color: "text-blue-500",
            bg: "bg-blue-50/50"
        },
        { 
            label: "Rejections Handled", 
            value: logs.filter(l => l.action.toLowerCase().includes('reject')).length, 
            icon: ShieldAlert, 
            color: "text-rose-600",
            bg: "bg-rose-50"
        },
    ]

    return (
        <div className="space-y-6">
            {/* Stats Overview */}
            <div className="grid gap-4 md:grid-cols-4">
                {stats.map((stat, i) => (
                    <Card key={i} className="border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-gray-600">
                                {stat.label}
                            </CardTitle>
                            <div className={cn("p-2 rounded-lg", stat.bg)}>
                                <stat.icon className={cn("h-4 w-4", stat.color)} />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className={cn("text-2xl font-bold", stat.color)}>{stat.value}</div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Audit Logs Table Card */}
            <Card className="border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300">
                <CardHeader className="bg-gradient-to-r from-white to-gray-50/50 border-b border-gray-200 py-6 px-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <CardTitle className="text-xl font-semibold text-gray-900">System Log History</CardTitle>
                            <CardDescription className="text-gray-600 text-sm mt-1">
                                Complete timeline of administrative actions and student submissions
                            </CardDescription>
                        </div>
                        <div className="relative group">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
                            <input
                                type="text"
                                placeholder="Search logs by action, role, student..."
                                className="pl-10 pr-4 py-2 h-10 w-80 text-sm border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all bg-white hover:border-gray-400"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    {loading ? (
                        <div className="text-center py-16 flex flex-col items-center">
                            <div className="h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
                            <p className="text-gray-500 text-sm">Loading audit logs...</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-gray-50 text-gray-600 text-xs font-medium border-b border-gray-200">
                                        <th className="px-6 py-4 text-left">Timestamp</th>
                                        <th className="px-6 py-4 text-left">Action Description</th>
                                        <th className="px-6 py-4 text-left">Performed By</th>
                                        <th className="px-6 py-4 text-left">Associated Student</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {filteredLogs.map((log) => (
                                        <tr key={log.id} className="hover:bg-blue-50/20 transition-all duration-200 group">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-2 text-gray-600 text-xs">
                                                    <Clock className="h-3.5 w-3.5 text-gray-400" />
                                                    {new Date(log.timestamp).toLocaleString()}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={cn("px-2.5 py-1 rounded-full text-xs font-medium border", getActionStyles(log.action))}>
                                                    {log.action}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={cn("px-2 py-0.5 rounded text-xs font-medium border", getPerformerStyles(log.performed_by))}>
                                                    {log.performed_by}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {log.student_name ? (
                                                    <div className="flex flex-col">
                                                        <span className="font-medium text-gray-900">{log.student_name}</span>
                                                        <span className="text-xs text-blue-600 font-semibold uppercase">{log.student_usn}</span>
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-gray-400">System level / N/A</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {filteredLogs.length === 0 && (
                                <div className="text-center py-16">
                                    <div className="h-12 w-12 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                                        <Search className="h-6 w-6 text-gray-400" />
                                    </div>
                                    <h3 className="text-base font-medium text-gray-900 mb-1">No matching log records</h3>
                                    <p className="text-gray-500 text-sm">Your search didn't return any logs.</p>
                                </div>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
