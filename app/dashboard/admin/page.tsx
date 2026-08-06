"use client"

import { useEffect, useState, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
    Search, Eye, X, CheckCircle2, AlertCircle, Clock, MessageSquare,
    Filter, Laptop, Briefcase, Wrench, Award, Star, PauseCircle,
    Users, XCircle, RefreshCw, ChevronDown, ChevronUp, Phone, Mail, BookOpen
} from "lucide-react"
import { cn } from "@/lib/utils"
import { ToastContainer, Toast } from "@/components/ui/toast"
import { StudentFullFormDetails, BlockRequestDetails } from "@/components/StudentFullFormDetails"
import { getStudentCategory, getCleanReason, StudentCategory } from "@/lib/category"

interface Comment {
    id: string
    text: string
    author: string
    timestamp: string
}

type BlockRequest = BlockRequestDetails

// Request type label helper
function getRequestTypeLabel(reason: string): string {
    const clean = getCleanReason(reason).toLowerCase()
    if (clean.includes("unblock")) return "Superset Unblock"
    if (clean.includes("register")) return "Enrollment / Registration"
    if (clean.includes("attend")) return "Unable to Attend"
    return "Other"
}

export default function AdminDashboard() {
    const [requests, setRequests] = useState<BlockRequest[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")
    const [categoryFilter, setCategoryFilter] = useState<string>("ALL")
    const [statusFilter, setStatusFilter] = useState<string>("ALL")
    const [requestTypeFilter, setRequestTypeFilter] = useState<string>("ALL")
    const [skillSearchTerm, setSkillSearchTerm] = useState("")
    const [minRatingFilter, setMinRatingFilter] = useState<number>(0)
    const [showFilters, setShowFilters] = useState(false)
    const [selectedRequest, setSelectedRequest] = useState<BlockRequest | null>(null)
    const [showDetailsModal, setShowDetailsModal] = useState(false)
    const [activeComments, setActiveComments] = useState<Comment[]>([])
    const [showCommentModal, setShowCommentModal] = useState(false)
    const [comment, setComment] = useState("")
    const [toasts, setToasts] = useState<Toast[]>([])

    const showToast = (type: Toast['type'], message: string) => {
        const id = Date.now().toString()
        setToasts(prev => [...prev, { id, type, message }])
    }
    const dismissToast = (id: string) => setToasts(prev => prev.filter(t => t.id !== id))

    useEffect(() => { fetchRequests() }, [])

    const fetchRequests = async () => {
        setLoading(true)
        try {
            const response = await fetch('/api/requests')
            const data = await response.json()
            if (data.success) setRequests(data.data)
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
                body: JSON.stringify({ status: newStatus, performedBy: 'Admin' })
            })
            if (response.ok) {
                fetchRequests()
                if (showDetailsModal && selectedRequest?.id === id)
                    setSelectedRequest({ ...selectedRequest, status: newStatus })
                showToast('success', `Status updated to ${newStatus}`)
            } else {
                showToast('error', 'Failed to update status')
            }
        } catch {
            showToast('error', 'An error occurred while updating status')
        }
    }

    const handleViewDetails = async (request: BlockRequest) => {
        setSelectedRequest(request)
        await fetchComments(request.id)
        setShowDetailsModal(true)
    }

    const submitComment = async () => {
        if (!selectedRequest) return
        try {
            const response = await fetch(`/api/requests/${selectedRequest.id}/comments`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: comment, author: 'Admin' })
            })
            if (response.ok) {
                setComment("")
                setShowCommentModal(false)
                if (showDetailsModal) fetchComments(selectedRequest.id)
                showToast('success', 'Comment added successfully')
            } else {
                showToast('error', 'Failed to add comment')
            }
        } catch {
            showToast('error', 'An error occurred while adding comment')
        }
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

    // ── Analytics ──────────────────────────────────────────────────────────────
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

    // ── Filtering ─────────────────────────────────────────────────────────────
    const filteredRequests = useMemo(() => {
        return requests
            .filter(req => statusFilter === "ALL" || req.status.toLowerCase() === statusFilter.toLowerCase())
            .filter(req => categoryFilter === "ALL" || getStudentCategory(req) === categoryFilter)
            .filter(req => requestTypeFilter === "ALL" || getRequestTypeLabel(req.reason) === requestTypeFilter)
            .filter(req => {
                if (!searchTerm.trim()) return true
                const t = searchTerm.toLowerCase()
                return (
                    req.name.toLowerCase().includes(t) ||
                    req.usn.toLowerCase().includes(t) ||
                    (req.email || "").toLowerCase().includes(t) ||
                    (req.phone || "").includes(t)
                )
            })
            .filter(req => {
                if (!skillSearchTerm.trim() && minRatingFilter === 0) return true
                let parsedSkills: { name: string; rating: number }[] = []
                if (req.skills) {
                    if (typeof req.skills === "string") {
                        try { parsedSkills = JSON.parse(req.skills) } catch { }
                    } else if (Array.isArray(req.skills)) {
                        parsedSkills = req.skills
                    }
                }
                if (parsedSkills.length === 0) return false
                return parsedSkills.some(s => {
                    const matchesName = !skillSearchTerm.trim() || (s.name || "").toLowerCase().includes(skillSearchTerm.toLowerCase())
                    const matchesRating = minRatingFilter === 0 || ((s.rating || 0) >= minRatingFilter)
                    return matchesName && matchesRating
                })
            })
    }, [requests, statusFilter, categoryFilter, requestTypeFilter, searchTerm, skillSearchTerm, minRatingFilter])

    // ── STAT CARDS ────────────────────────────────────────────────────────────
    const statCards = [
        { label: "Total Requests", value: requests.length, icon: Users, color: "text-blue-600", bg: "border-blue-100" },
        { label: "Pending", value: pendingCount, icon: Clock, color: "text-amber-600", bg: "border-amber-100" },
        { label: "Under Review", value: reviewCount, icon: AlertCircle, color: "text-orange-600", bg: "border-orange-100" },
        { label: "Resolved", value: resolvedCount, icon: CheckCircle2, color: "text-emerald-600", bg: "border-emerald-100" },
        { label: "Rejected", value: rejectedCount, icon: XCircle, color: "text-rose-600", bg: "border-rose-100" },
    ]

    return (
        <div className="space-y-6">
            <ToastContainer toasts={toasts} onDismiss={dismissToast} />

            {/* ── TOP STATS ROW ── */}
            <div className="grid gap-4 grid-cols-2 md:grid-cols-5">
                {statCards.map((s, i) => (
                    <Card key={i} className={cn("shadow-sm hover:shadow-md transition-shadow border", s.bg)}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 pt-4 px-4">
                            <CardTitle className="text-xs font-medium text-gray-600">{s.label}</CardTitle>
                            <s.icon className={cn("h-4 w-4", s.color)} />
                        </CardHeader>
                        <CardContent className="px-4 pb-4">
                            <div className={cn("text-2xl font-bold", s.color)}>{s.value}</div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* ── CATEGORY & REQUEST TYPE CARDS ── */}
            <div className="grid gap-4 md:grid-cols-2">
                {/* Category Breakdown */}
                <Card className="border-gray-200 shadow-sm">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                            <Filter className="h-4 w-4 text-blue-600" /> Student Category Breakdown
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-3 gap-3">
                            {[
                                { label: "IT Students", value: itCount, icon: Laptop, color: "text-blue-700", bg: "bg-blue-50 border-blue-200" },
                                { label: "Non-IT Students", value: nonItCount, icon: Briefcase, color: "text-amber-700", bg: "bg-amber-50 border-amber-200" },
                                { label: "Core Students", value: coreCount, icon: Wrench, color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200" },
                            ].map((c, i) => (
                                <div key={i} className={cn("rounded-xl border p-3 text-center", c.bg)}>
                                    <c.icon className={cn("h-5 w-5 mx-auto mb-1", c.color)} />
                                    <div className={cn("text-xl font-bold", c.color)}>{c.value}</div>
                                    <div className="text-[10px] text-gray-600 mt-0.5">{c.label}</div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Request Type Breakdown */}
                <Card className="border-gray-200 shadow-sm">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                            <BookOpen className="h-4 w-4 text-purple-600" /> Request Type Breakdown
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 gap-3">
                            {[
                                { label: "Superset Unblock", value: unblockCount, color: "text-purple-700", bg: "bg-purple-50 border-purple-200" },
                                { label: "Enrollment / Registration", value: registerCount, color: "text-orange-700", bg: "bg-orange-50 border-orange-200" },
                                { label: "Unable to Attend", value: attendCount, color: "text-red-700", bg: "bg-red-50 border-red-200" },
                                { label: "Other Requests", value: otherCount, color: "text-gray-700", bg: "bg-gray-50 border-gray-200" },
                            ].map((r, i) => (
                                <div key={i} className={cn("rounded-xl border p-3", r.bg)}>
                                    <div className={cn("text-xl font-bold", r.color)}>{r.value}</div>
                                    <div className="text-[10px] text-gray-600 mt-0.5">{r.label}</div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* ── VIEW DETAILS MODAL ── */}
            {showDetailsModal && selectedRequest && (
                <div className="fixed inset-0 bg-gray-900/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-gray-200">
                        {/* Modal Header */}
                        <div className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white p-5 flex items-center justify-between">
                            <div>
                                <p className="text-xs text-blue-300 font-semibold uppercase tracking-wider mb-0.5">Request Details</p>
                                <h3 className="text-lg font-bold">{selectedRequest.name}</h3>
                                <p className="text-xs text-blue-200 mt-0.5">
                                    {selectedRequest.usn}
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
                            <StudentFullFormDetails request={selectedRequest} />

                            {/* Decision Section */}
                            {(selectedRequest.status === 'Resolved' || selectedRequest.status === 'Forwarded' || selectedRequest.status === 'Rejected') &&
                                (selectedRequest.super_admin_decision || selectedRequest.revoke_date) && (
                                    <div className="space-y-3 pt-4 border-t border-gray-200">
                                        <label className="text-xs font-medium text-gray-500">
                                            {selectedRequest.status === 'Rejected' ? 'Rejection Details' : 'Super Admin Decision'}
                                        </label>
                                        {selectedRequest.super_admin_decision && (
                                            <div className={cn("p-4 rounded-lg border",
                                                selectedRequest.status === 'Rejected'
                                                    ? "bg-rose-50 border-rose-200 text-rose-900"
                                                    : "bg-emerald-50 border-emerald-200 text-emerald-900"
                                            )}>
                                                <p className="text-sm font-medium mb-1">
                                                    {selectedRequest.status === 'Rejected' ? '❌ Request Rejected' : '✓ Request Resolved'}
                                                </p>
                                                <p className="text-sm">{selectedRequest.super_admin_decision}</p>
                                            </div>
                                        )}
                                        {selectedRequest.revoke_date && (
                                            <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
                                                <p className="text-sm text-amber-900 font-medium mb-1">⚠️ Student Access Blocked</p>
                                                <p className="text-sm text-amber-700">
                                                    Blocked until <strong>{new Date(selectedRequest.revoke_date).toLocaleDateString()}</strong>
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                )}

                            {/* Internal Notes / Comments */}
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
                                    ) : (
                                        activeComments.map((c) => (
                                            <div key={c.id} className="flex gap-3">
                                                <div className="h-8 w-8 rounded-lg bg-blue-100 flex-shrink-0 flex items-center justify-center text-blue-600 font-medium text-xs">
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
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="p-5 bg-gray-50 border-t border-gray-200 flex flex-wrap gap-2">
                            {selectedRequest.status === 'Submitted' && (
                                <Button onClick={() => updateStatus(selectedRequest.id, 'Under Review')}
                                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white">
                                    Mark Under Review
                                </Button>
                            )}
                            {(selectedRequest.status === 'Submitted' || selectedRequest.status === 'Under Review') && (
                                <>
                                    <Button onClick={() => updateStatus(selectedRequest.id, 'Resolved')}
                                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white">
                                        <CheckCircle2 className="h-4 w-4 mr-1" /> Approve
                                    </Button>
                                    <Button onClick={() => updateStatus(selectedRequest.id, 'Hold')}
                                        variant="outline" className="flex-1 border-orange-200 text-orange-600 hover:bg-orange-50">
                                        <PauseCircle className="h-4 w-4 mr-1" /> Hold
                                    </Button>
                                    <Button onClick={() => updateStatus(selectedRequest.id, 'Rejected')}
                                        variant="outline" className="flex-1 border-red-200 text-red-600 hover:bg-red-50">
                                        Reject
                                    </Button>
                                </>
                            )}
                            {selectedRequest.status !== 'Forwarded' && selectedRequest.status !== 'Resolved'
                                && selectedRequest.status !== 'Rejected' && (
                                    <Button onClick={() => updateStatus(selectedRequest.id, 'Forwarded')}
                                        variant="secondary" className="flex-1">
                                        Escalate to Super Admin
                                    </Button>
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
                        <div className="bg-blue-50 p-3 rounded-lg border border-blue-200 flex items-center gap-3 mb-4">
                            <div className="h-9 w-9 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600 font-medium">
                                {selectedRequest.name.charAt(0)}
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-900">{selectedRequest.name}</p>
                                <p className="text-xs text-blue-600 font-medium">{selectedRequest.usn}</p>
                            </div>
                        </div>
                        <textarea
                            autoFocus value={comment}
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

            {/* ── REQUESTS TABLE WITH FILTERS ── */}
            <Card className="border-gray-200 overflow-hidden shadow-sm">
                <CardHeader className="bg-gradient-to-r from-white to-gray-50/50 border-b border-gray-200 py-5 px-6">
                    <div className="flex flex-col gap-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                                <CardTitle className="text-lg font-semibold text-gray-900">
                                    Student Requests — {filteredRequests.length} shown
                                </CardTitle>
                                <CardDescription className="text-gray-500 text-xs mt-1">
                                    View, filter, and manage all submitted student requests
                                </CardDescription>
                            </div>
                            <div className="flex items-center gap-2 flex-wrap">
                                <Button variant="outline" size="sm" onClick={fetchRequests}
                                    className="h-9 text-xs border-gray-300 text-gray-700 hover:bg-gray-50">
                                    <RefreshCw className="h-3.5 w-3.5 mr-1.5" /> Refresh
                                </Button>
                                <Button variant="outline" size="sm"
                                    onClick={() => setShowFilters(v => !v)}
                                    className={cn("h-9 text-xs border-gray-300 text-gray-700 hover:bg-gray-50",
                                        showFilters && "bg-blue-50 border-blue-300 text-blue-700")}>
                                    <Filter className="h-3.5 w-3.5 mr-1.5" />
                                    Filters
                                    {showFilters ? <ChevronUp className="h-3 w-3 ml-1" /> : <ChevronDown className="h-3 w-3 ml-1" />}
                                </Button>
                            </div>
                        </div>

                        {/* Advanced Filters Panel */}
                        {showFilters && (
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 p-4 bg-blue-50/50 rounded-xl border border-blue-100">
                                {/* Search */}
                                <div className="col-span-2 relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                                    <input type="text" placeholder="Name, USN, Email, Phone..."
                                        className="pl-9 pr-3 py-2 h-9 w-full text-xs border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 focus:outline-none bg-white"
                                        value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                                </div>

                                {/* Student Category */}
                                <div>
                                    <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}
                                        className="w-full h-9 text-xs border border-gray-300 rounded-lg px-2 bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none">
                                        <option value="ALL">All Categories</option>
                                        <option value="IT">IT Students</option>
                                        <option value="Non-IT">Non-IT Students</option>
                                        <option value="Core">Core Students</option>
                                    </select>
                                </div>

                                {/* Status */}
                                <div>
                                    <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
                                        className="w-full h-9 text-xs border border-gray-300 rounded-lg px-2 bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none">
                                        <option value="ALL">All Statuses</option>
                                        <option value="Submitted">Submitted</option>
                                        <option value="Under Review">Under Review</option>
                                        <option value="Resolved">Resolved</option>
                                        <option value="Rejected">Rejected</option>
                                        <option value="Hold">On Hold</option>
                                        <option value="Forwarded">Escalated</option>
                                    </select>
                                </div>

                                {/* Request Type */}
                                <div>
                                    <select value={requestTypeFilter} onChange={e => setRequestTypeFilter(e.target.value)}
                                        className="w-full h-9 text-xs border border-gray-300 rounded-lg px-2 bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none">
                                        <option value="ALL">All Request Types</option>
                                        <option value="Superset Unblock">Superset Unblock</option>
                                        <option value="Enrollment / Registration">Enrollment / Registration</option>
                                        <option value="Unable to Attend">Unable to Attend</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>

                                {/* Skill Search */}
                                <div className="relative">
                                    <Award className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-amber-500" />
                                    <input type="text" placeholder="Filter by Skill..."
                                        className="pl-9 pr-3 py-2 h-9 w-full text-xs border border-gray-300 rounded-lg focus:border-amber-500 focus:ring-1 focus:ring-amber-500/20 focus:outline-none bg-white"
                                        value={skillSearchTerm} onChange={e => setSkillSearchTerm(e.target.value)} />
                                </div>

                                {/* Min Rating */}
                                <div className="flex items-center gap-2 bg-white border border-gray-300 rounded-lg px-3 h-9">
                                    <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400 flex-shrink-0" />
                                    <select value={minRatingFilter} onChange={e => setMinRatingFilter(Number(e.target.value))}
                                        className="text-xs font-semibold bg-transparent text-gray-800 focus:outline-none cursor-pointer flex-1">
                                        <option value={0}>All Ratings</option>
                                        <option value={1}>1+ Star</option>
                                        <option value={2}>2+ Stars</option>
                                        <option value={3}>3+ Stars</option>
                                        <option value={4}>4+ Stars</option>
                                        <option value={5}>5 Stars</option>
                                    </select>
                                </div>

                                {/* Clear */}
                                <Button variant="ghost" size="sm" className="h-9 text-xs text-gray-500 hover:text-gray-700"
                                    onClick={() => {
                                        setSearchTerm(""); setCategoryFilter("ALL"); setStatusFilter("ALL")
                                        setRequestTypeFilter("ALL"); setSkillSearchTerm(""); setMinRatingFilter(0)
                                    }}>
                                    Clear All
                                </Button>
                            </div>
                        )}
                    </div>
                </CardHeader>

                <CardContent className="p-0">
                    {loading ? (
                        <div className="text-center py-16 flex flex-col items-center">
                            <div className="h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
                            <p className="text-gray-500 text-sm">Loading requests...</p>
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
                                        <th className="px-4 py-3 text-left hidden md:table-cell">Submitted</th>
                                        <th className="px-4 py-3 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {filteredRequests.map((req) => {
                                        const category = getStudentCategory(req)
                                        const reqTypeLabel = getRequestTypeLabel(req.reason)
                                        return (
                                            <tr key={req.id}
                                                className="hover:bg-blue-50/20 transition-colors group cursor-pointer"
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
                                                    <span className={cn("px-2.5 py-1 rounded-full text-[11px] font-semibold border", getStatusStyles(req.status))}>
                                                        {req.status}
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
                                                            title="View Details"
                                                            onClick={() => handleViewDetails(req)}>
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                        {req.status !== 'Resolved' && req.status !== 'Rejected' && (
                                                            <Button variant="ghost" size="icon"
                                                                className="h-8 w-8 text-emerald-500 hover:text-emerald-700 hover:bg-emerald-50"
                                                                title="Approve"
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
                                                                title="Hold"
                                                                onClick={() => updateStatus(req.id, 'Hold')}>
                                                                <PauseCircle className="h-4 w-4" />
                                                            </Button>
                                                        )}
                                                        <Button variant="ghost" size="icon"
                                                            className="h-8 w-8 text-gray-400 hover:text-gray-700 hover:bg-gray-100"
                                                            title="Add Note"
                                                            onClick={() => { setSelectedRequest(req); setShowCommentModal(true) }}>
                                                            <MessageSquare className="h-4 w-4" />
                                                        </Button>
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
                                    <p className="text-gray-400 text-sm">Try adjusting your filters or search term.</p>
                                </div>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
