"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Search, Filter, Eye, MessageSquare, X, FileText, ExternalLink, Trash, FileDown, CheckSquare, Square } from "lucide-react"
import { cn } from "@/lib/utils"

interface Comment {
    id: string
    text: string
    author: string
    timestamp: string
}

interface BlockRequest {
    id: string
    name: string
    usn: string
    email: string
    phone: string
    reason: string
    status: string
    file_url?: string
    file_id?: string
    revoke_date?: string
    super_admin_decision?: string
    created_at: string
}

export default function AdminComplaintsPage() {
    const [requests, setRequests] = useState<BlockRequest[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")
    const [selectedRequest, setSelectedRequest] = useState<BlockRequest | null>(null)
    const [showDetailsModal, setShowDetailsModal] = useState(false)
    const [showCommentModal, setShowCommentModal] = useState(false)
    const [comment, setComment] = useState("")
    const [activeComments, setActiveComments] = useState<Comment[]>([])
    const [selectedIds, setSelectedIds] = useState<string[]>([])
    const [isDeleting, setIsDeleting] = useState(false)

    useEffect(() => {
        fetchRequests()
    }, [])

    const fetchRequests = async () => {
        try {
            const response = await fetch('/api/requests')
            const data = await response.json()
            if (data.success) {
                setRequests(data.data)
            }
        } catch (error) {
            console.error('Error fetching requests:', error)
        } finally {
            setLoading(false)
        }
    }

    const fetchComments = async (requestId: string) => {
        try {
            const response = await fetch(`/api/requests/${requestId}/comments`)
            const data = await response.json()
            if (data.success) {
                setActiveComments(data.data)
            }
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
                if (showDetailsModal && selectedRequest?.id === id) {
                    setSelectedRequest({ ...selectedRequest, status: newStatus })
                }
            }
        } catch (error) {
            console.error('Error updating status:', error)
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
                if (showDetailsModal) {
                    fetchComments(selectedRequest.id)
                }
            }
        } catch (error) {
            console.error('Error submitting comment:', error)
        }
    }

    const deleteRequest = async (id: string) => {
        if (!confirm('Are you sure you want to delete this specific request? This action cannot be undone.')) return

        setIsDeleting(true)
        try {
            const response = await fetch(`/api/requests/${id}`, {
                method: 'DELETE'
            })

            if (response.ok) {
                setRequests(prev => prev.filter(req => req.id !== id))
                setSelectedIds(prev => prev.filter(selectedId => selectedId !== id))
                if (selectedRequest?.id === id) {
                    setShowDetailsModal(false)
                    setSelectedRequest(null)
                }
            } else {
                alert('Failed to delete request')
            }
        } catch (error) {
            console.error('Error deleting request:', error)
            alert('Error deleting request')
        } finally {
            setIsDeleting(false)
        }
    }

    const bulkDelete = async () => {
        if (!confirm(`Are you sure you want to delete ${selectedIds.length} requests? This action cannot be undone.`)) return

        setIsDeleting(true)
        try {
            const response = await fetch('/api/requests/bulk-delete', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ids: selectedIds })
            })

            const data = await response.json()

            if (response.ok) {
                setRequests(prev => prev.filter(req => !selectedIds.includes(req.id)))
                setSelectedIds([])
            } else {
                alert(data.error || 'Failed to delete requests')
            }
        } catch (error) {
            console.error('Error deleting requests:', error)
            alert('Error deleting requests')
        } finally {
            setIsDeleting(false)
        }
    }

    const toggleSelection = (id: string) => {
        setSelectedIds(prev => 
            prev.includes(id) 
                ? prev.filter(i => i !== id) 
                : [...prev, id]
        )
    }

    const toggleAll = () => {
        if (selectedIds.length === filteredRequests.length) {
            setSelectedIds([])
        } else {
            setSelectedIds(filteredRequests.map(req => req.id))
        }
    }

    const exportCSV = () => {
        // Define headers
        const headers = ["ID", "Name", "USN", "Email", "Phone", "Reason", "Status", "File URL", "Submitted At"]
        
        // Map data to rows
        const rows = requests.map(req => [
            req.id,
            req.name,
            req.usn,
            req.email,
            req.phone,
            `"${req.reason.replace(/"/g, '""')}"`, // Escape quotes in reason
            req.status,
            req.file_url ? `${window.location.origin}${req.file_url}` : "N/A",
            new Date(req.created_at).toLocaleString()
        ])

        // Combine headers and rows
        const csvContent = [
            headers.join(","), 
            ...rows.map(row => row.join(","))
        ].join("\n")

        // Create blob and download
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement("a")
        link.setAttribute("href", url)
        link.setAttribute("download", `complaints_export_${new Date().toISOString().split('T')[0]}.csv`)
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
    }

    const getStatusStyles = (status: string) => {
        switch (status) {
            case "Submitted": return "bg-blue-50 text-blue-700 border-blue-100"
            case "Under Review": return "bg-amber-50 text-amber-700 border-amber-100"
            case "Resolved": return "bg-emerald-50 text-emerald-700 border-emerald-100"
            case "Forwarded": return "bg-indigo-50 text-indigo-700 border-indigo-100"
            case "Rejected": return "bg-rose-50 text-rose-700 border-rose-100"
            default: return "bg-slate-50 text-slate-700 border-slate-100"
        }
    }

    // Admin complaints page shows all requests for management
    const filteredRequests = requests.filter(req =>
        req.usn.toLowerCase().includes(searchTerm.toLowerCase()) ||
        req.name.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="space-y-6">
            {/* View Details Modal */}
            {showDetailsModal && selectedRequest && (
                <div className="fixed inset-0 bg-gray-900/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-gray-200">
                        <div className="bg-gray-50 border-b border-gray-200 p-6 flex items-center justify-between">
                            <div>
                                <h3 className="text-xl font-semibold text-gray-900">Request Details</h3>
                                <p className="text-gray-600 text-sm mt-1">USN: <span className="text-blue-600 font-medium">{selectedRequest.usn}</span></p>
                            </div>
                            <button onClick={() => setShowDetailsModal(false)} className="h-8 w-8 flex items-center justify-center rounded-lg bg-white border border-gray-200 text-gray-400 hover:text-gray-600 transition-colors">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="p-6 space-y-6 overflow-y-auto">
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-1">
                                    <label className="text-xs font-medium text-gray-500">Student Name</label>
                                    <p className="text-gray-900 font-medium">{selectedRequest.name}</p>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-medium text-gray-500">Status</label>
                                    <div>
                                        <span className={cn("px-2.5 py-1 rounded-full text-xs font-medium border", getStatusStyles(selectedRequest.status))}>
                                            {selectedRequest.status}
                                        </span>
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-medium text-gray-500">Email Address</label>
                                    <p className="text-gray-600 text-sm">{selectedRequest.email}</p>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-medium text-gray-500">Submission Date</label>
                                    <p className="text-gray-600 text-sm">{new Date(selectedRequest.created_at).toLocaleDateString()}</p>
                                </div>
                            </div>

                            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                                <label className="text-xs font-medium text-gray-500 mb-2 block">Reason for Request</label>
                                <p className="text-gray-700 text-sm leading-relaxed">{selectedRequest.reason}</p>
                            </div>

                            {/* Supporting Document Section */}
                            <div className="space-y-2">
                                <label className="text-xs font-medium text-gray-500">Supporting Document</label>
                                {selectedRequest.file_id ? (
                                    <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200">
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 bg-white rounded-lg flex items-center justify-center text-blue-600 border border-blue-200">
                                                <FileText className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-900">Document Attached</p>
                                            </div>
                                        </div>
                                        <Button
                                            onClick={() => window.open(`/api/files/${selectedRequest.file_id}`, '_blank')}
                                            variant="outline"
                                            className="h-9 border-blue-200 text-blue-600 hover:bg-white"
                                        >
                                            <ExternalLink className="h-4 w-4 mr-2" /> View
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="p-4 bg-gray-50 rounded-lg border border-dashed border-gray-300 flex items-center justify-center">
                                        <p className="text-sm text-gray-500">No document provided</p>
                                    </div>
                                )}
                            </div>
                            {/* Super Admin / Admin Decision Section - Show when reviewed */}
                            {(selectedRequest.status === 'Resolved' || selectedRequest.status === 'Forwarded' || selectedRequest.status === 'Rejected') && (selectedRequest.super_admin_decision || selectedRequest.revoke_date) && (
                                <div className="space-y-3 pt-4 border-t border-gray-200">
                                    <label className="text-xs font-medium text-gray-500">
                                        {selectedRequest.status === 'Rejected' ? 'Rejection Details' : 'Super Admin Decision'}
                                    </label>
                                    
                                    {selectedRequest.super_admin_decision && (
                                        <div className={cn(
                                            "p-4 rounded-lg border",
                                            selectedRequest.status === 'Rejected'
                                                ? "bg-rose-50 border-rose-200 text-rose-900"
                                                : "bg-emerald-50 border-emerald-200 text-emerald-900"
                                        )}>
                                            <p className="text-sm font-medium mb-1">
                                                {selectedRequest.status === 'Rejected' ? '❌ Request Rejected' : '✓ Complaint Resolved'}
                                            </p>
                                            <p className={cn(
                                                "text-sm",
                                                selectedRequest.status === 'Rejected' ? "text-rose-700" : "text-emerald-700"
                                            )}>{selectedRequest.super_admin_decision}</p>
                                        </div>
                                    )}
                                    
                                    {selectedRequest.revoke_date && (
                                        <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
                                            <p className="text-sm text-amber-900 font-medium mb-1">⚠️ Student Access Blocked</p>
                                            <p className="text-sm text-amber-700">
                                                Student access has been restricted until{' '}
                                                <strong className="font-bold">
                                                    {new Date(selectedRequest.revoke_date).toLocaleDateString()}
                                                </strong>
                                            </p>
                                            <p className="text-xs text-amber-600 mt-2">
                                                Admin needs to enforce this restriction in the system.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="space-y-3 pt-4 border-t border-gray-200">
                                <div className="flex items-center justify-between">
                                    <label className="text-xs font-medium text-gray-500">Comments</label>
                                    <Button variant="ghost" size="sm" className="h-8 text-blue-600 hover:bg-blue-50" onClick={() => setShowCommentModal(true)}>
                                        <MessageSquare className="h-4 w-4 mr-2" /> Add Comment
                                    </Button>
                                </div>
                                <div className="space-y-3">
                                    {activeComments.length === 0 ? (
                                        <div className="text-center py-6 border border-dashed border-gray-200 rounded-lg">
                                            <p className="text-sm text-gray-400">No comments yet.</p>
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

                        <div className="p-6 bg-gray-50 border-t border-gray-200 flex gap-3">
                            {selectedRequest.status === 'Submitted' && (
                                <Button onClick={() => updateStatus(selectedRequest.id, 'Under Review')} className="flex-1">
                                    Mark Under Review
                                </Button>
                            )}
                            {(selectedRequest.status === 'Submitted' || selectedRequest.status === 'Under Review') && (
                                <Button onClick={() => updateStatus(selectedRequest.id, 'Rejected')} variant="outline" className="flex-1 border-red-200 text-red-600 hover:bg-red-50">
                                    Reject
                                </Button>
                            )}
                            {selectedRequest.status !== 'Forwarded' && selectedRequest.status !== 'Resolved' && selectedRequest.status !== 'Rejected' && (
                                <Button onClick={() => updateStatus(selectedRequest.id, 'Forwarded')} variant="secondary" className="flex-1">
                                    Escalate
                                </Button>
                            )}
                            <Button onClick={() => setShowDetailsModal(false)} variant="outline">
                                Close
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Comment Modal */}
            {showCommentModal && selectedRequest && (
                <div className="fixed inset-0 bg-gray-900/50 flex items-center justify-center z-[60] p-4">
                    <div className="bg-white rounded-lg shadow-lg max-w-lg w-full p-6 border border-gray-200">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-semibold text-gray-900">Add Comment</h3>
                            <button onClick={() => setShowCommentModal(false)} className="text-gray-400 hover:text-gray-600">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div className="bg-blue-50 p-3 rounded-lg border border-blue-200 flex items-center gap-3">
                                <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600 font-medium">
                                    {selectedRequest.name.charAt(0)}
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-900">{selectedRequest.name}</p>
                                    <p className="text-xs text-blue-600 font-medium">{selectedRequest.usn}</p>
                                </div>
                            </div>

                            <textarea
                                autoFocus
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                placeholder="Type your comment here..."
                                className="w-full border border-gray-300 rounded-lg p-4 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none resize-none h-32 text-gray-700 transition-all"
                            />

                            <div className="flex gap-3">
                                <Button onClick={submitComment} className="flex-1" disabled={!comment.trim()}>
                                    Post Comment
                                </Button>
                                <Button onClick={() => setShowCommentModal(false)} variant="outline">
                                    Cancel
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Content Area */}
            <Card className="border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300">
                <CardHeader className="bg-gradient-to-r from-white to-gray-50/50 border-b border-gray-200 py-6 px-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <CardTitle className="text-xl font-semibold text-gray-900">All Complaints</CardTitle>
                            <CardDescription className="text-gray-600 text-sm mt-1">View and manage all student requests.</CardDescription>
                        </div>
                        <div className="flex items-center gap-3">
                            {selectedIds.length > 0 && (
                                <Button 
                                    onClick={bulkDelete}
                                    variant="destructive"
                                    className="h-10 gap-2 hover:scale-105 active:scale-95 transition-transform"
                                >
                                    <Trash className="h-4 w-4" />
                                    Delete {selectedIds.length}
                                </Button>
                            )}
                            
                            <Button
                                onClick={exportCSV} 
                                variant="outline"
                                className="h-10 gap-2 hover:bg-gray-50 hover:border-gray-300 hover:scale-105 active:scale-95 transition-all"
                            >
                                <FileDown className="h-4 w-4" />
                                Export CSV
                            </Button>

                            <div className="relative group">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
                                <input
                                    type="text"
                                    placeholder="Search by USN or Name..."
                                    className="pl-10 pr-4 py-2 h-10 w-64 text-sm border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all bg-white hover:border-gray-400"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    {loading ? (
                        <div className="text-center py-16 flex flex-col items-center">
                            <div className="h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
                            <p className="text-gray-500 text-sm">Loading...</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-gray-50 text-gray-600 text-xs font-medium border-b border-gray-200">
                                        <th className="px-6 py-4 text-left w-12">
                                            <button onClick={toggleAll} className="hover:text-blue-600 transition-colors">
                                                {selectedIds.length > 0 && selectedIds.length === filteredRequests.length ? (
                                                    <CheckSquare className="h-4 w-4 text-blue-600" />
                                                ) : (
                                                    <Square className="h-4 w-4" />
                                                )}
                                            </button>
                                        </th>
                                        <th className="px-6 py-4 text-left">USN</th>
                                        <th className="px-6 py-4 text-left">Name</th>
                                        <th className="px-6 py-4 text-left">Status</th>
                                        <th className="px-6 py-4 text-left">Block Status</th>
                                        <th className="px-6 py-4 text-left">Date</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {filteredRequests.map((req) => (
                                        <tr key={req.id} className="hover:bg-blue-50/30 transition-all duration-200 group cursor-pointer">
                                            <td className="px-6 py-4">
                                                <button 
                                                    onClick={(e) => { e.stopPropagation(); toggleSelection(req.id); }} 
                                                    className="text-gray-300 hover:text-blue-600 transition-all hover:scale-110 active:scale-95"
                                                >
                                                    {selectedIds.includes(req.id) ? (
                                                        <CheckSquare className="h-4 w-4 text-blue-600" />
                                                    ) : (
                                                        <Square className="h-4 w-4" />
                                                    )}
                                                </button>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="font-medium text-blue-700 group-hover:text-blue-800 transition-colors">{req.usn}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="font-medium text-gray-900 group-hover:text-gray-950 transition-colors">{req.name}</div>
                                                <div className="text-xs text-gray-500 mt-1">{req.email}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={cn("px-2.5 py-1 rounded-full text-xs font-medium border transition-all group-hover:scale-105", getStatusStyles(req.status))}>
                                                    {req.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                {req.revoke_date ? (
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700 border border-amber-200">
                                                            ⚠️ Blocked
                                                        </span>
                                                        <span className="text-xs text-gray-600">
                                                            until {new Date(req.revoke_date).toLocaleDateString()}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-gray-400">Not blocked</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-gray-600 text-xs">{new Date(req.created_at).toLocaleDateString()}</div>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-gray-400 hover:text-blue-600 hover:bg-blue-50 hover:scale-110 active:scale-95 transition-all"
                                                        onClick={() => handleViewDetails(req)}
                                                        title="View Details"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-gray-400 hover:text-red-600 hover:bg-red-50 hover:scale-110 active:scale-95 transition-all"
                                                        onClick={(e) => { e.stopPropagation(); deleteRequest(req.id); }}
                                                        title="Delete Request"
                                                    >
                                                        <Trash className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {filteredRequests.length === 0 && (
                                <div className="text-center py-12">
                                    <div className="h-12 w-12 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                                        <Search className="h-6 w-6 text-gray-400" />
                                    </div>
                                    <h3 className="text-base font-medium text-gray-900 mb-1">No matching requests</h3>
                                    <p className="text-gray-500 text-sm">Your search didn't return any results.</p>
                                </div>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
