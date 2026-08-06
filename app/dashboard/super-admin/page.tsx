"use client"

import { useEffect, useState, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
    Search, Eye, X, CheckCircle2, AlertCircle, Clock, MessageSquare,
    Filter, Laptop, Briefcase, Wrench, Award, Star, PauseCircle,
    Users, XCircle, RefreshCw, Download, BarChart3, PieChart as PieChartIcon,
    ChevronDown, ChevronUp, Phone, Mail, BookOpen, Shield, Hash, UserCheck, Repeat, AlertTriangle, Layers, History as HistoryIcon
} from "lucide-react"
import { cn } from "@/lib/utils"
import { ToastContainer, Toast } from "@/components/ui/toast"
import { StudentFullFormDetails, BlockRequestDetails } from "@/components/StudentFullFormDetails"
import { getStudentCategory, getCleanReason, StudentCategory } from "@/lib/category"
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, PieChart, Pie, Cell, Legend
} from "recharts"

type BlockRequest = BlockRequestDetails

interface Comment {
    id: string
    text: string
    author: string
    timestamp: string
}

function getRequestTypeLabel(reason: string): string {
    const clean = getCleanReason(reason).toLowerCase()
    if (clean.includes("unblock")) return "Superset Unblock"
    if (clean.includes("register")) return "Enrollment / Registration"
    if (clean.includes("unable to attend") || clean.includes("attend placement drive")) return "Unable to Attend"
    if (clean.includes("other placement")) return "Other"
    return "Other"
}

const CATEGORY_COLORS: Record<string, string> = {
    IT: "#2563eb",
    "Non-IT": "#f59e0b",
    Core: "#10b981",
    Other: "#6b7280"
}

const CHART_COLORS = ["#2563eb", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#06b6d4", "#64748b"]

export default function SuperAdminDashboard() {
    const [requests, setRequests] = useState<BlockRequest[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")
    const [categoryFilter, setCategoryFilter] = useState<string>("ALL")
    const [statusFilter, setStatusFilter] = useState<string>("ALL")
    const [requestTypeFilter, setRequestTypeFilter] = useState<string>("ALL")
    const [requestCountFilter, setRequestCountFilter] = useState<string>("ALL") // ALL, 1, 2-5, >5
    const [skillSearchTerm, setSkillSearchTerm] = useState("")
    const [minRatingFilter, setMinRatingFilter] = useState<number>(0)
    const [showFilters, setShowFilters] = useState(false)
    const [activeTab, setActiveTab] = useState<"requests" | "analytics">("requests")
    const [selectedRequest, setSelectedRequest] = useState<BlockRequest | null>(null)
    const [showDetailsModal, setShowDetailsModal] = useState(false)
    const [activeComments, setActiveComments] = useState<Comment[]>([])
    const [showCommentModal, setShowCommentModal] = useState(false)
    const [comment, setComment] = useState("")
    const [blockedUntil, setBlockedUntil] = useState("")
    const [shouldBlock, setShouldBlock] = useState(false)
    const [toasts, setToasts] = useState<Toast[]>([])

    const showToast = (type: Toast['type'], message: string) => {
        const id = Date.now().toString()
        setToasts(prev => [...prev, { id, type, message }])
    }
    const dismissToast = (id: string) => setToasts(prev => prev.filter(t => t.id !== id))

    useEffect(() => { fetchData() }, [])

    const fetchData = async () => {
        setLoading(true)
        try {
            const allRes = await fetch('/api/requests')
            const allData = await allRes.json()
            if (allData.success) setRequests(allData.data)
        } catch (error) {
            console.error('Error:', error)
        } finally {
            setLoading(false)
        }
    }

    const fetchComments = async (requestId: string) => {
        try {
            const response = await fetch(`/api/requests/${requestId}/comments`)
            const data = await response.json()
            if (data.success) setActiveComments(data.data)
        } catch (error) {
            console.error('Error fetching comments:', error)
        }
    }

    const updateStatus = async (id: string, newStatus: string) => {
        try {
            const response = await fetch(`/api/requests/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    status: newStatus,
                    performedBy: 'Super Admin',
                    blockedUntil: shouldBlock && blockedUntil ? blockedUntil : null
                })
            })
            if (response.ok) {
                fetchData()
                if (showDetailsModal && selectedRequest?.id === id)
                    setSelectedRequest({ ...selectedRequest, status: newStatus })
                setShouldBlock(false); setBlockedUntil("")
                setShowDetailsModal(false)
                showToast('success', newStatus === 'Resolved' ? 'Request approved & resolved' : `Status updated to ${newStatus}`)
            } else {
                showToast('error', 'Failed to update status')
            }
        } catch {
            showToast('error', 'An error occurred')
        }
    }

    const submitComment = async () => {
        if (!selectedRequest) return
        try {
            const response = await fetch(`/api/requests/${selectedRequest.id}/comments`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: comment, author: 'Super Admin' })
            })
            if (response.ok) {
                setComment(""); setShowCommentModal(false)
                fetchComments(selectedRequest.id)
                showToast('success', 'Note added successfully')
            } else {
                showToast('error', 'Failed to add note')
            }
        } catch {
            showToast('error', 'An error occurred while adding note')
        }
    }

    const handleViewDetails = async (request: BlockRequest) => {
        setSelectedRequest(request)
        await fetchComments(request.id)
        setShowDetailsModal(true)
        setShouldBlock(false); setBlockedUntil("")
    }

    const getStatusStyles = (status: string) => {
        switch (status) {
            case "Submitted": return "bg-blue-50 text-blue-700 border-blue-200"
            case "Under Review": return "bg-amber-50 text-amber-700 border-amber-200"
            case "Resolved": return "bg-emerald-50 text-emerald-700 border-emerald-200"
            case "Forwarded": return "bg-indigo-50 text-indigo-700 border-indigo-200"
            case "Rejected": return "bg-rose-50 text-rose-700 border-rose-200"
            case "Hold": return "bg-orange-50 text-orange-700 border-orange-200"
            default: return "bg-slate-50 text-slate-700 border-slate-200"
        }
    }

    const getCategoryBadge = (cat: StudentCategory) => {
        switch (cat) {
            case "IT": return "bg-blue-100 text-blue-800 border-blue-200"
            case "Non-IT": return "bg-amber-100 text-amber-800 border-amber-200"
            case "Core": return "bg-emerald-100 text-emerald-800 border-emerald-200"
            default: return "bg-gray-100 text-gray-800 border-gray-200"
        }
    }

    const getReqTypeBadge = (label: string) => {
        if (label === "Superset Unblock") return "bg-purple-50 text-purple-700 border-purple-200"
        if (label === "Enrollment / Registration") return "bg-orange-50 text-orange-700 border-orange-200"
        if (label === "Unable to Attend") return "bg-red-50 text-red-700 border-red-200"
        return "bg-gray-50 text-gray-700 border-gray-200"
    }

    // ── USN GROUPING ────────────────────────────────────────────────────────────
    const requestsByUsn = useMemo(() => {
        const map: Record<string, BlockRequest[]> = {}
        requests.forEach(r => {
            const usnKey = (r.usn || "").trim().toUpperCase()
            if (!usnKey) return
            if (!map[usnKey]) map[usnKey] = []
            map[usnKey].push(r)
        })
        return map
    }, [requests])

    const uniqueStudentsCount = Object.keys(requestsByUsn).length
    const totalRequestsCount = requests.length
    const avgRequestsPerStudent = uniqueStudentsCount > 0 ? (totalRequestsCount / uniqueStudentsCount).toFixed(1) : "0"

    const studentsWithMultipleRequests = useMemo(() => {
        return Object.values(requestsByUsn).filter(l => l.length > 1).length
    }, [requestsByUsn])

    const studentsWithMoreThan5Requests = useMemo(() => {
        return Object.values(requestsByUsn).filter(l => l.length > 5).length
    }, [requestsByUsn])

    // ── ANALYTICS ──────────────────────────────────────────────────────────────
    const itCount = requests.filter(r => getStudentCategory(r) === 'IT').length
    const nonItCount = requests.filter(r => getStudentCategory(r) === 'Non-IT').length
    const coreCount = requests.filter(r => getStudentCategory(r) === 'Core').length

    const pendingCount = requests.filter(r => r.status === 'Submitted').length
    const reviewCount = requests.filter(r => r.status === 'Under Review').length
    const resolvedCount = requests.filter(r => r.status === 'Resolved' || r.status === 'Approved').length
    const rejectedCount = requests.filter(r => r.status === 'Rejected').length

    const unblockCount = requests.filter(r => getRequestTypeLabel(r.reason) === "Superset Unblock").length
    const registerCount = requests.filter(r => getRequestTypeLabel(r.reason) === "Enrollment / Registration").length
    const attendCount = requests.filter(r => getRequestTypeLabel(r.reason) === "Unable to Attend").length
    const otherCount = requests.filter(r => getRequestTypeLabel(r.reason) === "Other").length

    // Average skill rating
    const avgSkillRating = useMemo(() => {
        let sum = 0, count = 0
        requests.forEach(r => {
            let skills: { name: string; rating: number }[] = []
            if (r.skills) {
                if (typeof r.skills === "string") { try { skills = JSON.parse(r.skills) } catch { } }
                else if (Array.isArray(r.skills)) skills = r.skills
            }
            skills.forEach(s => { if (s.rating > 0) { sum += s.rating; count++ } })
        })
        return count > 0 ? (sum / count).toFixed(1) : "—"
    }, [requests])

    // Charts data
    const categoryChartData = [
        { name: "IT", value: itCount },
        { name: "Non-IT", value: nonItCount },
        { name: "Core", value: coreCount },
    ]

    const requestTypeChartData = [
        { name: "Superset Unblock", count: unblockCount },
        { name: "Enrollment / Registration", count: registerCount },
        { name: "Unable to Attend", count: attendCount },
        { name: "Other", count: otherCount },
    ]

    const statusChartData = [
        { name: "Pending", value: pendingCount },
        { name: "Under Review", value: reviewCount },
        { name: "Resolved", value: resolvedCount },
        { name: "Rejected", value: rejectedCount },
    ]

    const topSkillsData = useMemo(() => {
        const counts: Record<string, number> = {}
        requests.forEach(r => {
            let skills: { name: string; rating: number }[] = []
            if (r.skills) {
                if (typeof r.skills === "string") { try { skills = JSON.parse(r.skills) } catch { } }
                else if (Array.isArray(r.skills)) skills = r.skills
            }
            skills.forEach(s => { if (s.name) counts[s.name] = (counts[s.name] || 0) + 1 })
        })
        return Object.entries(counts).map(([skill, count]) => ({ skill, count }))
            .sort((a, b) => b.count - a.count).slice(0, 8)
    }, [requests])

    // ── FILTERED TABLE ─────────────────────────────────────────────────────────
    const filteredRequests = useMemo(() => {
        return requests
            .filter(req => statusFilter === "ALL" || req.status.toLowerCase() === statusFilter.toLowerCase())
            .filter(req => categoryFilter === "ALL" || getStudentCategory(req) === categoryFilter)
            .filter(req => requestTypeFilter === "ALL" || getRequestTypeLabel(req.reason) === requestTypeFilter)
            .filter(req => {
                const usnKey = (req.usn || "").trim().toUpperCase()
                const count = requestsByUsn[usnKey]?.length || 1
                if (requestCountFilter === "1") return count === 1
                if (requestCountFilter === "2-5") return count >= 2 && count <= 5
                if (requestCountFilter === ">5") return count > 5
                return true
            })
            .filter(req => {
                if (!searchTerm.trim()) return true
                const t = searchTerm.toLowerCase()
                return (req.name.toLowerCase().includes(t) || req.usn.toLowerCase().includes(t) ||
                    (req.email || "").toLowerCase().includes(t) || (req.phone || "").includes(t))
            })
            .filter(req => {
                if (!skillSearchTerm.trim() && minRatingFilter === 0) return true
                let skills: { name: string; rating: number }[] = []
                if (req.skills) {
                    if (typeof req.skills === "string") { try { skills = JSON.parse(req.skills) } catch { } }
                    else if (Array.isArray(req.skills)) skills = req.skills
                }
                if (skills.length === 0) return false
                return skills.some(s => {
                    const mn = !skillSearchTerm.trim() || (s.name || "").toLowerCase().includes(skillSearchTerm.toLowerCase())
                    const mr = minRatingFilter === 0 || ((s.rating || 0) >= minRatingFilter)
                    return mn && mr
                })
            })
    }, [requests, statusFilter, categoryFilter, requestTypeFilter, requestCountFilter, searchTerm, skillSearchTerm, minRatingFilter, requestsByUsn])

    // ── CSV EXPORT ─────────────────────────────────────────────────────────────
    const exportToCSV = () => {
        const headers = ["Name,USN,Email,Phone,Category,Request Type,Status,Total Requests,Department,Semester,Submitted"]
        const rows = filteredRequests.map(r => {
            const usnKey = (r.usn || "").trim().toUpperCase()
            const totalReqs = requestsByUsn[usnKey]?.length || 1
            return [
                `"${r.name}"`, `"${r.usn}"`, `"${r.email || ''}"`, `"${r.phone || ''}"`,
                `"${getStudentCategory(r)}"`, `"${getRequestTypeLabel(r.reason)}"`,
                `"${r.status}"`, `"${totalReqs}"`, `"${r.department || ''}"`, `"${r.semester || ''}"`,
                `"${new Date(r.created_at).toLocaleDateString()}"`
            ].join(",")
        })
        const csv = "data:text/csv;charset=utf-8," + encodeURIComponent([headers, ...rows].join("\n"))
        const a = document.createElement("a")
        a.href = csv; a.download = `SuperAdmin_Student_Requests_History_${new Date().toISOString().slice(0, 10)}.csv`
        document.body.appendChild(a); a.click(); document.body.removeChild(a)
    }

    return (
        <div className="space-y-6">
            <ToastContainer toasts={toasts} onDismiss={dismissToast} />

            {/* ── HEADER BANNER ── */}
            <div className="bg-gradient-to-r from-indigo-900 via-blue-900 to-slate-900 text-white p-6 rounded-2xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2 text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-1">
                        <Shield className="h-4 w-4" /> Super Admin Command Centre
                    </div>
                    <h1 className="text-2xl font-bold">All Student Requests & Complete History</h1>
                    <p className="text-sm text-gray-300 mt-1">Manage, resolve, and analyze full request timelines for every student.</p>
                </div>
                <div className="flex gap-2 flex-wrap">
                    <Button onClick={fetchData} variant="outline" size="sm"
                        className="bg-white/10 text-white border-white/20 hover:bg-white/20">
                        <RefreshCw className={cn("h-4 w-4 mr-2", loading && "animate-spin")} /> Refresh
                    </Button>
                    <Button onClick={exportToCSV} size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white">
                        <Download className="h-4 w-4 mr-2" /> Export CSV
                    </Button>
                </div>
            </div>

            {/* ── REQUEST HISTORY ANALYTICS CARDS ── */}
            <div className="grid gap-4 grid-cols-2 md:grid-cols-5">
                <Card className="border-blue-100 shadow-sm bg-gradient-to-br from-blue-50/50 to-white">
                    <CardHeader className="flex flex-row items-center justify-between pb-1 pt-4 px-4">
                        <CardTitle className="text-xs font-medium text-gray-600">Total Submissions</CardTitle>
                        <Hash className="h-4 w-4 text-blue-600" />
                    </CardHeader>
                    <CardContent className="px-4 pb-4">
                        <div className="text-2xl font-bold text-blue-700">{totalRequestsCount}</div>
                    </CardContent>
                </Card>

                <Card className="border-emerald-100 shadow-sm bg-gradient-to-br from-emerald-50/50 to-white">
                    <CardHeader className="flex flex-row items-center justify-between pb-1 pt-4 px-4">
                        <CardTitle className="text-xs font-medium text-gray-600">Unique Students</CardTitle>
                        <UserCheck className="h-4 w-4 text-emerald-600" />
                    </CardHeader>
                    <CardContent className="px-4 pb-4">
                        <div className="text-2xl font-bold text-emerald-700">{uniqueStudentsCount}</div>
                    </CardContent>
                </Card>

                <Card className="border-indigo-100 shadow-sm bg-gradient-to-br from-indigo-50/50 to-white">
                    <CardHeader className="flex flex-row items-center justify-between pb-1 pt-4 px-4">
                        <CardTitle className="text-xs font-medium text-gray-600">Avg Requests / Student</CardTitle>
                        <Layers className="h-4 w-4 text-indigo-600" />
                    </CardHeader>
                    <CardContent className="px-4 pb-4">
                        <div className="text-2xl font-bold text-indigo-700">{avgRequestsPerStudent}</div>
                    </CardContent>
                </Card>

                <Card className="border-amber-100 shadow-sm bg-gradient-to-br from-amber-50/50 to-white">
                    <CardHeader className="flex flex-row items-center justify-between pb-1 pt-4 px-4">
                        <CardTitle className="text-xs font-medium text-gray-600">Multiple Requests (&gt;1)</CardTitle>
                        <Repeat className="h-4 w-4 text-amber-600" />
                    </CardHeader>
                    <CardContent className="px-4 pb-4">
                        <div className="text-2xl font-bold text-amber-700">{studentsWithMultipleRequests}</div>
                    </CardContent>
                </Card>

                <Card className="border-rose-100 shadow-sm bg-gradient-to-br from-rose-50/50 to-white">
                    <CardHeader className="flex flex-row items-center justify-between pb-1 pt-4 px-4">
                        <CardTitle className="text-xs font-medium text-gray-600">High Frequency (&gt;5)</CardTitle>
                        <AlertTriangle className="h-4 w-4 text-rose-600" />
                    </CardHeader>
                    <CardContent className="px-4 pb-4">
                        <div className="text-2xl font-bold text-rose-700">{studentsWithMoreThan5Requests}</div>
                    </CardContent>
                </Card>
            </div>

            {/* ── TOP STATS ── */}
            <div className="grid gap-4 grid-cols-2 md:grid-cols-4 lg:grid-cols-8">
                {[
                    { label: "Total", value: requests.length, color: "text-blue-600", bg: "border-blue-100", icon: Users },
                    { label: "Pending", value: pendingCount, color: "text-amber-600", bg: "border-amber-100", icon: Clock },
                    { label: "Under Review", value: reviewCount, color: "text-orange-600", bg: "border-orange-100", icon: AlertCircle },
                    { label: "Resolved", value: resolvedCount, color: "text-emerald-600", bg: "border-emerald-100", icon: CheckCircle2 },
                    { label: "Rejected", value: rejectedCount, color: "text-rose-600", bg: "border-rose-100", icon: XCircle },
                    { label: "IT Students", value: itCount, color: "text-blue-700", bg: "border-blue-100", icon: Laptop },
                    { label: "Non-IT", value: nonItCount, color: "text-amber-700", bg: "border-amber-100", icon: Briefcase },
                    { label: "Core", value: coreCount, color: "text-emerald-700", bg: "border-emerald-100", icon: Wrench },
                ].map((s, i) => (
                    <Card key={i} className={cn("shadow-sm hover:shadow-md transition-shadow border", s.bg)}>
                        <CardContent className="p-4">
                            <div className="flex items-center justify-between mb-1">
                                <span className="text-[10px] font-semibold text-gray-500 uppercase">{s.label}</span>
                                <s.icon className={cn("h-3.5 w-3.5", s.color)} />
                            </div>
                            <div className={cn("text-2xl font-bold", s.color)}>{s.value}</div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* ── TABS ── */}
            <div className="flex items-center gap-2 border-b border-gray-200 pb-1">
                {[
                    { key: "requests", label: "All Requests Table", icon: Users },
                    { key: "analytics", label: "Analytics & Charts", icon: BarChart3 },
                ].map(tab => (
                    <button key={tab.key}
                        onClick={() => setActiveTab(tab.key as "requests" | "analytics")}
                        className={cn("px-4 py-2 text-sm font-medium rounded-lg transition-all flex items-center gap-2",
                            activeTab === tab.key
                                ? "bg-blue-600 text-white shadow-sm"
                                : "text-gray-600 hover:bg-gray-100")}>
                        <tab.icon className="h-4 w-4" /> {tab.label}
                    </button>
                ))}
            </div>

            {/* ── ANALYTICS TAB ── */}
            {activeTab === "analytics" && (
                <div className="space-y-6">
                    {/* Avg Skill Rating Banner */}
                    <div className="flex items-center gap-3 bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 p-4 rounded-xl">
                        <Star className="h-6 w-6 text-amber-400 fill-amber-400" />
                        <div>
                            <p className="text-xs text-amber-700 font-semibold uppercase tracking-wider">Average Skill Rating</p>
                            <p className="text-2xl font-bold text-amber-900">{avgSkillRating} <span className="text-sm font-normal text-amber-600">/ 5</span></p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Category Pie */}
                        <Card className="border-gray-200 shadow-sm">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-bold text-gray-900">Requests by Student Category</CardTitle>
                                <CardDescription className="text-xs">IT vs Non-IT vs Core distribution</CardDescription>
                            </CardHeader>
                            <CardContent className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie data={categoryChartData} cx="50%" cy="50%"
                                            innerRadius={50} outerRadius={90} paddingAngle={4}
                                            dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                                            {categoryChartData.map((entry) => (
                                                <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name] || "#6b7280"} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>

                        {/* Request Type Bar */}
                        <Card className="border-gray-200 shadow-sm">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-bold text-gray-900">Request Type Distribution</CardTitle>
                                <CardDescription className="text-xs">Count of each placement request category</CardDescription>
                            </CardHeader>
                            <CardContent className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={requestTypeChartData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                                        <YAxis allowDecimals={false} />
                                        <Tooltip />
                                        <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                                            {requestTypeChartData.map((_, i) => (
                                                <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>

                        {/* Status Distribution Pie */}
                        <Card className="border-gray-200 shadow-sm">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-bold text-gray-900">Request Status Distribution</CardTitle>
                                <CardDescription className="text-xs">Current processing state of all requests</CardDescription>
                            </CardHeader>
                            <CardContent className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie data={statusChartData} cx="50%" cy="50%"
                                            outerRadius={90} paddingAngle={3} dataKey="value" label>
                                            {statusChartData.map((entry, i) => (
                                                <Cell key={entry.name} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>

                        {/* Top Skills Bar */}
                        <Card className="border-gray-200 shadow-sm">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-bold text-gray-900">Top Skills Submitted</CardTitle>
                                <CardDescription className="text-xs">Most frequently listed skills across all categories</CardDescription>
                            </CardHeader>
                            <CardContent className="h-64">
                                {topSkillsData.length > 0 ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={topSkillsData} layout="vertical">
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis type="number" allowDecimals={false} />
                                            <YAxis dataKey="skill" type="category" tick={{ fontSize: 11 }} width={90} />
                                            <Tooltip />
                                            <Bar dataKey="count" fill="#10b981" radius={[0, 4, 4, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="h-full flex items-center justify-center">
                                        <p className="text-sm text-gray-400">No skill data available yet.</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            )}

            {/* ── REQUESTS TABLE TAB ── */}
            {activeTab === "requests" && (
                <Card className="border-gray-200 overflow-hidden shadow-sm">
                    <CardHeader className="bg-gradient-to-r from-white to-gray-50/50 border-b border-gray-200 py-5 px-6">
                        <div className="flex flex-col gap-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div>
                                    <CardTitle className="text-lg font-semibold text-gray-900">
                                        All Student Requests & History — {filteredRequests.length} shown
                                    </CardTitle>
                                    <CardDescription className="text-xs text-gray-500 mt-1">
                                        Search, filter, track request frequency, and view chronological history
                                    </CardDescription>
                                </div>
                                <Button variant="outline" size="sm"
                                    onClick={() => setShowFilters(v => !v)}
                                    className={cn("h-9 text-xs border-gray-300 text-gray-700 hover:bg-gray-50",
                                        showFilters && "bg-blue-50 border-blue-300 text-blue-700")}>
                                    <Filter className="h-3.5 w-3.5 mr-1.5" />
                                    Filters
                                    {showFilters ? <ChevronUp className="h-3 w-3 ml-1" /> : <ChevronDown className="h-3 w-3 ml-1" />}
                                </Button>
                            </div>

                            {showFilters && (
                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-3 p-4 bg-indigo-50/50 rounded-xl border border-indigo-100">
                                    <div className="col-span-2 relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                                        <input type="text" placeholder="Name, USN, Email, Phone..."
                                            className="pl-9 pr-3 py-2 h-9 w-full text-xs border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:outline-none bg-white"
                                            value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                                    </div>
                                    <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}
                                        className="h-9 text-xs border border-gray-300 rounded-lg px-2 bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none">
                                        <option value="ALL">All Categories</option>
                                        <option value="IT">IT Students</option>
                                        <option value="Non-IT">Non-IT Students</option>
                                        <option value="Core">Core Students</option>
                                    </select>
                                    <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
                                        className="h-9 text-xs border border-gray-300 rounded-lg px-2 bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none">
                                        <option value="ALL">All Statuses</option>
                                        <option value="Submitted">Submitted</option>
                                        <option value="Under Review">Under Review</option>
                                        <option value="Resolved">Resolved</option>
                                        <option value="Rejected">Rejected</option>
                                        <option value="Hold">On Hold</option>
                                        <option value="Forwarded">Escalated</option>
                                    </select>
                                    <select value={requestTypeFilter} onChange={e => setRequestTypeFilter(e.target.value)}
                                        className="h-9 text-xs border border-gray-300 rounded-lg px-2 bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none">
                                        <option value="ALL">All Request Types</option>
                                        <option value="Superset Unblock">Superset Unblock</option>
                                        <option value="Enrollment / Registration">Enrollment / Registration</option>
                                        <option value="Unable to Attend">Unable to Attend</option>
                                        <option value="Other">Other</option>
                                    </select>
                                    <select value={requestCountFilter} onChange={e => setRequestCountFilter(e.target.value)}
                                        className="h-9 text-xs border border-gray-300 rounded-lg px-2 bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none font-medium text-indigo-900">
                                        <option value="ALL">All Frequencies</option>
                                        <option value="1">1 Request</option>
                                        <option value="2-5">2 – 5 Requests</option>
                                        <option value=">5">More Than 5 (&gt;5)</option>
                                    </select>
                                    <Button variant="ghost" size="sm" className="h-9 text-xs text-gray-500"
                                        onClick={() => {
                                            setSearchTerm(""); setCategoryFilter("ALL"); setStatusFilter("ALL")
                                            setRequestTypeFilter("ALL"); setRequestCountFilter("ALL"); setSkillSearchTerm(""); setMinRatingFilter(0)
                                        }}>Clear All</Button>
                                </div>
                            )}
                        </div>
                    </CardHeader>

                    <CardContent className="p-0">
                        {loading ? (
                            <div className="text-center py-16 flex flex-col items-center">
                                <div className="h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
                                <p className="text-gray-500 text-sm">Loading all requests...</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="bg-gray-50 text-gray-600 text-xs font-semibold border-b border-gray-200">
                                            <th className="px-4 py-3 text-left">Student</th>
                                            <th className="px-4 py-3 text-left">USN</th>
                                            <th className="px-4 py-3 text-left hidden md:table-cell">Contact</th>
                                            <th className="px-4 py-3 text-left hidden lg:table-cell">Dept / Sem</th>
                                            <th className="px-4 py-3 text-left">Category</th>
                                            <th className="px-4 py-3 text-left">Request Type</th>
                                            <th className="px-4 py-3 text-left">Status</th>
                                            <th className="px-4 py-3 text-center bg-indigo-50/50 text-indigo-900">Total Requests</th>
                                            <th className="px-4 py-3 text-left hidden md:table-cell">Submitted</th>
                                            <th className="px-4 py-3 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {filteredRequests.map((req) => {
                                            const category = getStudentCategory(req)
                                            const reqTypeLabel = getRequestTypeLabel(req.reason)
                                            const usnKey = (req.usn || "").trim().toUpperCase()
                                            const studentTotalCount = requestsByUsn[usnKey]?.length || 1

                                            return (
                                                <tr key={req.id}
                                                    className="hover:bg-indigo-50/20 transition-colors group cursor-pointer"
                                                    onClick={() => handleViewDetails(req)}>
                                                    <td className="px-4 py-3">
                                                        <div className="font-semibold text-gray-900 text-sm group-hover:text-blue-700 transition-colors">
                                                            {req.name}
                                                        </div>
                                                        <div className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                                                            <Mail className="h-3 w-3" />{req.email || "—"}
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="font-mono text-xs font-bold text-blue-700 uppercase">{req.usn}</div>
                                                    </td>
                                                    <td className="px-4 py-3 hidden md:table-cell">
                                                        <div className="text-xs text-gray-600 flex items-center gap-1">
                                                            <Phone className="h-3 w-3 text-gray-400" />{req.phone || "—"}
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3 hidden lg:table-cell">
                                                        <div className="text-xs text-gray-600">{req.department || "General"}</div>
                                                        {req.semester && <div className="text-[10px] text-gray-400">{req.semester}</div>}
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <span className={cn("px-2 py-0.5 rounded-md text-[11px] font-bold border", getCategoryBadge(category))}>
                                                            {category}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <span className={cn("px-2 py-0.5 rounded-md text-[11px] font-semibold border", getReqTypeBadge(reqTypeLabel))}>
                                                            {reqTypeLabel}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <span className={cn("px-2.5 py-0.5 rounded-full text-[11px] font-semibold border", getStatusStyles(req.status))}>
                                                            {req.status}
                                                        </span>
                                                    </td>
                                                    {/* TOTAL REQUESTS COLUMN */}
                                                    <td className="px-4 py-3 text-center bg-indigo-50/30">
                                                        <span className={cn("inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black border shadow-xs",
                                                            studentTotalCount > 5 ? "bg-rose-100 text-rose-800 border-rose-300" :
                                                                studentTotalCount > 1 ? "bg-indigo-100 text-indigo-800 border-indigo-300" :
                                                                    "bg-blue-100 text-blue-800 border-blue-200"
                                                        )}>
                                                            <HistoryIcon className="h-3 w-3" /> {studentTotalCount} {studentTotalCount === 1 ? 'Req' : 'Reqs'}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 hidden md:table-cell">
                                                        <div className="text-xs text-gray-500">
                                                            {new Date(req.created_at).toLocaleDateString()}
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3 text-right" onClick={e => e.stopPropagation()}>
                                                        <div className="flex items-center justify-end gap-1">
                                                            <Button variant="ghost" size="icon"
                                                                className="h-8 w-8 text-blue-500 hover:text-blue-700 hover:bg-blue-50"
                                                                title="View Full Profile & History"
                                                                onClick={() => handleViewDetails(req)}>
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                            {req.status !== 'Resolved' && req.status !== 'Rejected' && (
                                                                <Button variant="ghost" size="icon"
                                                                    className="h-8 w-8 text-emerald-500 hover:text-emerald-700 hover:bg-emerald-50"
                                                                    title="Approve & Resolve"
                                                                    onClick={() => updateStatus(req.id, 'Resolved')}>
                                                                    <CheckCircle2 className="h-4 w-4" />
                                                                </Button>
                                                            )}
                                                            {req.status !== 'Rejected' && (
                                                                <Button variant="ghost" size="icon"
                                                                    className="h-8 w-8 text-rose-500 hover:text-rose-700 hover:bg-rose-50"
                                                                    title="Reject"
                                                                    onClick={() => updateStatus(req.id, 'Rejected')}>
                                                                    <XCircle className="h-4 w-4" />
                                                                </Button>
                                                            )}
                                                            {req.status !== 'Hold' && req.status !== 'Resolved' && req.status !== 'Rejected' && (
                                                                <Button variant="ghost" size="icon"
                                                                    className="h-8 w-8 text-orange-500 hover:text-orange-700 hover:bg-orange-50"
                                                                    title="On Hold"
                                                                    onClick={() => updateStatus(req.id, 'Hold')}>
                                                                    <PauseCircle className="h-4 w-4" />
                                                                </Button>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            )
                                        })}
                                    </tbody>
                                </table>
                                {filteredRequests.length === 0 && (
                                    <div className="text-center py-16">
                                        <div className="h-12 w-12 bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                                            <Search className="h-6 w-6 text-gray-400" />
                                        </div>
                                        <h3 className="text-base font-semibold text-gray-800 mb-1">No requests found</h3>
                                        <p className="text-gray-400 text-sm">Try adjusting filters or search.</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </CardContent>
                </Card>
            )}

            {/* ── VIEW DETAILS MODAL ── */}
            {showDetailsModal && selectedRequest && (
                <div className="fixed inset-0 bg-gray-900/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-gray-200">
                        <div className="bg-gradient-to-r from-indigo-900 to-blue-900 text-white p-5 flex items-center justify-between">
                            <div>
                                <p className="text-xs text-indigo-300 font-semibold uppercase tracking-wider mb-0.5">Super Admin · Request & History Details</p>
                                <h3 className="text-lg font-bold">{selectedRequest.name}</h3>
                                <p className="text-xs text-indigo-200 mt-0.5">
                                    USN: <span className="font-mono text-white font-bold">{selectedRequest.usn}</span>
                                    {selectedRequest.department ? ` · ${selectedRequest.department}` : ""}
                                    {selectedRequest.semester ? ` (${selectedRequest.semester})` : ""}
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className={cn("px-3 py-1 rounded-full text-xs font-semibold border", getStatusStyles(selectedRequest.status))}>
                                    {selectedRequest.status}
                                </span>
                                <button onClick={() => setShowDetailsModal(false)}
                                    className="h-8 w-8 flex items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors">
                                    <X className="h-5 w-5" />
                                </button>
                            </div>
                        </div>

                        <div className="p-5 space-y-5 overflow-y-auto flex-1">
                            <StudentFullFormDetails request={selectedRequest} allRequests={requests} />

                            {/* Internal Notes */}
                            <div className="space-y-3 pt-4 border-t border-gray-200">
                                <div className="flex items-center justify-between">
                                    <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Internal Notes</label>
                                    <Button variant="ghost" size="sm" className="h-8 text-blue-600 hover:bg-blue-50"
                                        onClick={() => setShowCommentModal(true)}>
                                        <MessageSquare className="h-4 w-4 mr-2" /> Add Note
                                    </Button>
                                </div>
                                <div className="space-y-3">
                                    {activeComments.length === 0 ? (
                                        <div className="text-center py-6 border border-dashed border-gray-200 rounded-lg">
                                            <p className="text-sm text-gray-400">No notes yet.</p>
                                        </div>
                                    ) : activeComments.map((c) => (
                                        <div key={c.id} className="flex gap-3">
                                            <div className="h-8 w-8 rounded-lg bg-indigo-100 flex-shrink-0 flex items-center justify-center text-indigo-600 font-medium text-xs">
                                                {c.author.charAt(0)}
                                            </div>
                                            <div className="flex-1 bg-gray-50 border border-gray-200 rounded-lg p-3">
                                                <div className="flex items-center justify-between mb-1">
                                                    <span className="text-sm font-medium text-gray-900">{c.author}</span>
                                                    <span className="text-xs text-gray-500">{new Date(c.timestamp).toLocaleString()}</span>
                                                </div>
                                                <p className="text-sm text-gray-600">{c.text}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Block Control */}
                            <div className="space-y-3 pt-4 border-t border-gray-200">
                                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Student Access Control</label>
                                <label className="flex items-center gap-3 cursor-pointer group">
                                    <input type="checkbox" checked={shouldBlock}
                                        onChange={(e) => setShouldBlock(e.target.checked)}
                                        className="h-4 w-4 rounded border-gray-300 text-blue-600 cursor-pointer" />
                                    <span className="text-sm text-gray-700 group-hover:text-gray-900">Block student access</span>
                                </label>
                                {shouldBlock && (
                                    <div className="pl-7 space-y-2">
                                        <label className="text-xs font-medium text-gray-500">Block Until Date</label>
                                        <input type="date" value={blockedUntil}
                                            onChange={(e) => setBlockedUntil(e.target.value)}
                                            min={new Date().toISOString().split('T')[0]}
                                            className="w-full h-10 px-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none text-sm" />
                                        <p className="text-xs text-gray-400">Student will be blocked from new submissions until this date.</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="p-5 bg-gray-50 border-t border-gray-200 flex flex-wrap gap-2">
                            {selectedRequest.status !== 'Resolved' && selectedRequest.status !== 'Rejected' && (
                                <>
                                    <Button onClick={() => updateStatus(selectedRequest.id, 'Resolved')}
                                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                                        disabled={shouldBlock && !blockedUntil}>
                                        <CheckCircle2 className="h-4 w-4 mr-1" /> Approve & Resolve
                                    </Button>
                                    <Button onClick={() => updateStatus(selectedRequest.id, 'Hold')}
                                        variant="outline" className="flex-1 border-orange-200 text-orange-600 hover:bg-orange-50">
                                        <PauseCircle className="h-4 w-4 mr-1" /> Hold
                                    </Button>
                                    <Button onClick={() => updateStatus(selectedRequest.id, 'Rejected')}
                                        variant="outline" className="border-red-200 text-red-600 hover:bg-red-50">
                                        Reject
                                    </Button>
                                </>
                            )}
                            <Button onClick={() => setShowDetailsModal(false)} variant="outline">Close</Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Comment Modal */}
            {showCommentModal && selectedRequest && (
                <div className="fixed inset-0 bg-gray-900/50 flex items-center justify-center z-[60] p-4">
                    <div className="bg-white rounded-lg shadow-lg max-w-lg w-full p-6 border border-gray-200">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">Add Internal Note</h3>
                            <button onClick={() => setShowCommentModal(false)} className="text-gray-400 hover:text-gray-600">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <div className="bg-indigo-50 p-3 rounded-lg border border-indigo-200 flex items-center gap-3 mb-4">
                            <div className="h-9 w-9 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600 font-medium">
                                {selectedRequest.name.charAt(0)}
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-900">{selectedRequest.name}</p>
                                <p className="text-xs text-indigo-600 font-medium">{selectedRequest.usn}</p>
                            </div>
                        </div>
                        <textarea autoFocus value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="Type your note here..."
                            className="w-full border border-gray-300 rounded-lg p-4 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none resize-none h-28 text-gray-700 transition-all"
                        />
                        <div className="flex gap-3 mt-4">
                            <Button onClick={submitComment} className="flex-1" disabled={!comment.trim()}>Save Note</Button>
                            <Button onClick={() => setShowCommentModal(false)} variant="outline">Cancel</Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
