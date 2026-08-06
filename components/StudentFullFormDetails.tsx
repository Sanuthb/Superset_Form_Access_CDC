"use client"

import React, { useState } from "react"
import {
    Github,
    Code2,
    Award,
    Star,
    FileText,
    ExternalLink,
    User,
    Mail,
    Phone,
    Calendar,
    CheckCircle2,
    Shield,
    Image as ImageIcon,
    Layers,
    History as HistoryIcon,
    Clock,
    XCircle,
    PauseCircle,
    AlertCircle,
    ChevronDown,
    ChevronUp,
    Building2
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { getStudentCategory, getCleanReason, StudentCategory } from "@/lib/category"
import { CATEGORY_SKILLS_DATA } from "@/lib/skillsData"
import { cn } from "@/lib/utils"

export interface BlockRequestDetails {
    id: string
    name: string
    usn: string
    email: string
    phone: string
    reason: string
    status: string
    file_url?: string
    file_id?: string
    github_url?: string
    github_screenshot_id?: string
    coding_platform?: string
    coding_profile_url?: string
    coding_screenshot_id?: string
    skills?: string | { name: string; rating: number }[]
    resume_id?: string
    coding_plan?: string
    placement_commitment?: string
    student_category?: StudentCategory
    department?: string
    semester?: string
    revoke_date?: string
    super_admin_decision?: string
    created_at: string
}

interface StudentFullFormDetailsProps {
    request: BlockRequestDetails
    allRequests?: BlockRequestDetails[]
}

// ── Parse structured fields embedded in reason for simplified requests ──
function parseSimplifiedReason(reason: string) {
    const lines = reason.split(/\r?\n/)
    const get = (key: string) => {
        const line = lines.find(l => l.trim().toLowerCase().startsWith(key.toLowerCase() + ":"))
        return line ? line.substring(line.indexOf(":") + 1).trim() : ""
    }
    return {
        requestType: get("Request"),
        companyName: get("Company Name"),
        driveDate: get("Drive Date"),
        reason: get("Reason"),
    }
}

export function StudentFullFormDetails({ request, allRequests = [] }: StudentFullFormDetailsProps) {
    const category = request.student_category || getStudentCategory(request)
    const cleanReason = getCleanReason(request.reason)
    const isIT = category === "IT"
    const [showHistory, setShowHistory] = useState(true)

    // Detect simplified request types
    const isSimplifiedRequest = cleanReason.startsWith("Request: Unable to Attend Placement Drive") ||
        cleanReason.startsWith("Request: Other Placement-Related Request")
    const isUnableToAttend = cleanReason.startsWith("Request: Unable to Attend Placement Drive")
    const parsedSimplified = isSimplifiedRequest ? parseSimplifiedReason(cleanReason) : null

    // Filter all requests for this specific USN
    const studentHistory = (allRequests || [])
        .filter(r => (r.usn || "").trim().toUpperCase() === (request.usn || "").trim().toUpperCase())
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

    const totalSubmitted = studentHistory.length > 0 ? studentHistory.length : 1
    const pendingCount = studentHistory.filter(r => r.status === 'Submitted').length
    const approvedCount = studentHistory.filter(r => r.status === 'Resolved' || r.status === 'Approved').length
    const rejectedCount = studentHistory.filter(r => r.status === 'Rejected').length
    const holdCount = studentHistory.filter(r => r.status === 'Hold').length

    // Parse skills if string
    let parsedSkills: { name: string; category?: string; rating: number }[] = []
    if (request.skills) {
        if (typeof request.skills === "string") {
            try {
                parsedSkills = JSON.parse(request.skills)
            } catch (e) {
                console.error("Error parsing skills JSON:", e)
            }
        } else if (Array.isArray(request.skills)) {
            parsedSkills = request.skills
        }
    }

    const getCategoryBadgeStyles = (cat: StudentCategory) => {
        switch (cat) {
            case "IT": return "bg-blue-100 text-blue-800 border-blue-200"
            case "Non-IT": return "bg-amber-100 text-amber-800 border-amber-200"
            case "Core": return "bg-emerald-100 text-emerald-800 border-emerald-200"
            default: return "bg-gray-100 text-gray-800 border-gray-200"
        }
    }

    const getStatusStyles = (status: string) => {
        switch (status) {
            case "Submitted": return "bg-blue-50 text-blue-700 border-blue-200"
            case "Under Review": return "bg-amber-50 text-amber-700 border-amber-200"
            case "Resolved": case "Approved": return "bg-emerald-50 text-emerald-700 border-emerald-200"
            case "Forwarded": return "bg-indigo-50 text-indigo-700 border-indigo-200"
            case "Rejected": return "bg-rose-50 text-rose-700 border-rose-200"
            case "Hold": return "bg-orange-50 text-orange-700 border-orange-200"
            default: return "bg-slate-50 text-slate-700 border-slate-200"
        }
    }

    return (
        <div className="space-y-6">

            {/* ── REQUEST HISTORY SUMMARY CARD ── */}
            <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 text-white p-5 rounded-2xl shadow-md border border-indigo-900/60">
                <div className="flex items-center justify-between border-b border-indigo-800/60 pb-3 mb-4">
                    <div className="flex items-center gap-2 font-bold text-sm text-indigo-200">
                        <HistoryIcon className="h-4 w-4 text-indigo-400" />
                        <span>Student Request Summary & History</span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-400/30">
                        USN: {request.usn}
                    </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    <div className="bg-white/10 rounded-xl p-3 border border-white/10 text-center">
                        <span className="text-[10px] text-gray-300 uppercase tracking-wider block">Total Requests</span>
                        <span className="text-2xl font-black text-white">{totalSubmitted}</span>
                    </div>
                    <div className="bg-blue-500/10 rounded-xl p-3 border border-blue-400/20 text-center">
                        <span className="text-[10px] text-blue-300 uppercase tracking-wider block">Pending</span>
                        <span className="text-2xl font-black text-blue-400">{pendingCount}</span>
                    </div>
                    <div className="bg-emerald-500/10 rounded-xl p-3 border border-emerald-400/20 text-center">
                        <span className="text-[10px] text-emerald-300 uppercase tracking-wider block">Approved</span>
                        <span className="text-2xl font-black text-emerald-400">{approvedCount}</span>
                    </div>
                    <div className="bg-rose-500/10 rounded-xl p-3 border border-rose-400/20 text-center">
                        <span className="text-[10px] text-rose-300 uppercase tracking-wider block">Rejected</span>
                        <span className="text-2xl font-black text-rose-400">{rejectedCount}</span>
                    </div>
                    <div className="bg-orange-500/10 rounded-xl p-3 border border-orange-400/20 text-center">
                        <span className="text-[10px] text-orange-300 uppercase tracking-wider block">On Hold</span>
                        <span className="text-2xl font-black text-orange-400">{holdCount}</span>
                    </div>
                </div>
            </div>

            {/* 1. BASIC STUDENT INFO */}
            <div className="bg-gradient-to-r from-blue-50/50 to-indigo-50/50 p-4 rounded-xl border border-blue-100/80 space-y-4">
                <div className="flex items-center justify-between border-b border-blue-200/60 pb-2">
                    <div className="flex items-center gap-2 text-blue-900 font-semibold text-sm">
                        <User className="h-4 w-4 text-blue-600" />
                        <span>Basic Information</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <Layers className="h-3.5 w-3.5 text-gray-500" />
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${getCategoryBadgeStyles(category)}`}>
                            {category} Student
                        </span>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <span className="text-xs text-gray-500 font-medium block">Full Name</span>
                        <p className="text-sm font-semibold text-gray-900 mt-0.5">{request.name || "N/A"}</p>
                    </div>
                    <div>
                        <span className="text-xs text-gray-500 font-medium block">USN</span>
                        <p className="text-sm font-bold text-blue-700 uppercase mt-0.5">{request.usn || "N/A"}</p>
                    </div>
                    <div>
                        <span className="text-xs text-gray-500 font-medium block flex items-center gap-1">
                            <Mail className="h-3 w-3 text-gray-400" /> Email Address
                        </span>
                        <p className="text-sm font-medium text-gray-800 mt-0.5">{request.email || "N/A"}</p>
                    </div>
                    <div>
                        <span className="text-xs text-gray-500 font-medium block flex items-center gap-1">
                            <Phone className="h-3 w-3 text-gray-400" /> Phone Number
                        </span>
                        <p className="text-sm font-medium text-gray-800 mt-0.5">{request.phone || "N/A"}</p>
                    </div>
                    <div>
                        <span className="text-xs text-gray-500 font-medium block">Department & Semester</span>
                        <p className="text-sm font-medium text-gray-800 mt-0.5">
                            {request.department || "General"} {request.semester ? `(${request.semester})` : ""}
                        </p>
                    </div>
                    <div>
                        <span className="text-xs text-gray-500 font-medium block">Student Category</span>
                        <span className={`inline-block mt-1 px-2.5 py-0.5 rounded-md text-xs font-bold border ${getCategoryBadgeStyles(category)}`}>
                            {category}
                        </span>
                    </div>
                </div>
            </div>

            {/* REASON FOR REQUEST */}
            {isSimplifiedRequest && parsedSimplified ? (
                <div className="p-4 bg-red-50/40 rounded-xl border border-red-100 space-y-4">
                    <div className="flex items-center justify-between border-b border-red-100 pb-2">
                        <span className="text-xs font-semibold text-red-800 uppercase tracking-wider">
                            {isUnableToAttend ? "Unable to Attend Placement Drive" : "Other Placement-Related Request"}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold border bg-red-100 text-red-800 border-red-200">
                            Simplified Request
                        </span>
                    </div>

                    {isUnableToAttend && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="flex items-start gap-2">
                                <Building2 className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                                <div>
                                    <span className="text-xs text-gray-500 font-medium block">Company Name</span>
                                    <p className="text-sm font-bold text-gray-900 mt-0.5">{parsedSimplified.companyName || "—"}</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-2">
                                <Calendar className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                                <div>
                                    <span className="text-xs text-gray-500 font-medium block">Drive Date</span>
                                    <p className="text-sm font-bold text-gray-900 mt-0.5">
                                        {parsedSimplified.driveDate
                                            ? new Date(parsedSimplified.driveDate).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
                                            : "—"}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    <div>
                        <span className="text-xs text-gray-500 font-semibold block mb-1 uppercase tracking-wider">Reason for Request</span>
                        <p className="text-sm text-gray-800 leading-relaxed bg-white rounded-lg border border-gray-200 p-3 font-medium">
                            {parsedSimplified.reason || cleanReason || "No reason provided."}
                        </p>
                    </div>
                </div>
            ) : (
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                    <span className="text-xs font-semibold text-gray-600 block mb-1.5 uppercase tracking-wider">
                        Current Request Type & Details
                    </span>
                    <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-line font-medium">{cleanReason || "No reason provided."}</p>
                </div>
            )}

            {/* ── CHRONOLOGICAL STUDENT REQUEST HISTORY LIST ── */}
            {studentHistory.length > 0 && (
                <div className="p-4 bg-white rounded-xl border border-gray-200 shadow-sm space-y-3">
                    <button
                        type="button"
                        onClick={() => setShowHistory(v => !v)}
                        className="w-full flex items-center justify-between border-b border-gray-100 pb-2 text-left"
                    >
                        <div className="flex items-center gap-2">
                            <div className="p-1.5 bg-indigo-600 text-white rounded-lg">
                                <HistoryIcon className="h-4 w-4" />
                            </div>
                            <span className="text-sm font-semibold text-gray-900">
                                Request History Timeline ({studentHistory.length} Previous Submissions)
                            </span>
                        </div>
                        {showHistory ? <ChevronUp className="h-4 w-4 text-gray-500" /> : <ChevronDown className="h-4 w-4 text-gray-500" />}
                    </button>

                    {showHistory && (
                        <div className="space-y-3 pt-1">
                            {studentHistory.map((histReq, idx) => (
                                <div key={histReq.id} className="p-3.5 bg-slate-50/70 rounded-xl border border-slate-200 space-y-2 text-xs">
                                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/60 pb-2">
                                        <div className="flex items-center gap-2">
                                            <span className="font-mono text-gray-400 font-bold">#{idx + 1}</span>
                                            <span className="font-bold text-gray-800">{getCleanReason(histReq.reason)}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-bold border", getStatusStyles(histReq.status))}>
                                                {histReq.status}
                                            </span>
                                            <span className="text-[10px] text-gray-400 flex items-center gap-1">
                                                <Calendar className="h-3 w-3" /> {new Date(histReq.created_at).toLocaleString()}
                                            </span>
                                        </div>
                                    </div>
                                    <p className="text-gray-700 text-xs">{histReq.reason}</p>
                                    {(histReq.resume_id || histReq.file_id) && (
                                        <div className="flex gap-2 pt-1">
                                            {histReq.resume_id && (
                                                <Button size="sm" variant="outline" className="h-6 text-[10px] px-2 text-emerald-700 border-emerald-200 bg-emerald-50"
                                                    onClick={() => window.open(`/api/files/${histReq.resume_id}`, '_blank')}>
                                                    Resume
                                                </Button>
                                            )}
                                            {histReq.file_id && (
                                                <Button size="sm" variant="outline" className="h-6 text-[10px] px-2 text-blue-700 border-blue-200 bg-blue-50"
                                                    onClick={() => window.open(`/api/files/${histReq.file_id}`, '_blank')}>
                                                    Attachment
                                                </Button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* 2. GITHUB PROFILE (Only for IT Category) */}
            {isIT && (
                <div className="p-4 bg-white rounded-xl border border-gray-200 shadow-sm space-y-3">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                        <div className="flex items-center gap-2">
                            <div className="p-1.5 bg-gray-900 text-white rounded-lg">
                                <Github className="h-4 w-4" />
                            </div>
                            <span className="text-sm font-semibold text-gray-900">GitHub Profile Details</span>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <div>
                            <span className="text-xs text-gray-500 block font-medium">GitHub Profile URL</span>
                            {request.github_url ? (
                                <a
                                    href={request.github_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-sm text-blue-600 hover:underline inline-flex items-center gap-1 font-medium mt-0.5 break-all"
                                >
                                    {request.github_url}
                                    <ExternalLink className="h-3.5 w-3.5 flex-shrink-0" />
                                </a>
                            ) : (
                                <span className="text-sm text-gray-400 italic">Not provided</span>
                            )}
                        </div>

                        {request.github_screenshot_id && (
                            <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                                <span className="text-xs text-gray-600 font-medium flex items-center gap-1">
                                    <ImageIcon className="h-3.5 w-3.5 text-gray-400" /> Profile Screenshot Attached
                                </span>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-7 text-xs border-gray-300 text-gray-700 hover:bg-gray-50"
                                    onClick={() => window.open(`/api/files/${request.github_screenshot_id}`, "_blank")}
                                >
                                    <ExternalLink className="h-3 w-3 mr-1" /> View Screenshot
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* 3. CODING PLATFORM (Only for IT Category) */}
            {isIT && (
                <div className="p-4 bg-white rounded-xl border border-gray-200 shadow-sm space-y-3">
                    <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
                        <div className="p-1.5 bg-blue-600 text-white rounded-lg">
                            <Code2 className="h-4 w-4" />
                        </div>
                        <span className="text-sm font-semibold text-gray-900">Coding Platform Profile</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <span className="text-xs text-gray-500 block font-medium">Selected Platform</span>
                            <span className="text-sm font-semibold text-gray-800 mt-0.5 inline-block">
                                {request.coding_platform || "Not specified"}
                            </span>
                        </div>
                        <div>
                            <span className="text-xs text-gray-500 block font-medium">Profile URL</span>
                            {request.coding_profile_url ? (
                                <a
                                    href={request.coding_profile_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-sm text-blue-600 hover:underline inline-flex items-center gap-1 font-medium mt-0.5 break-all"
                                >
                                    {request.coding_profile_url}
                                    <ExternalLink className="h-3.5 w-3.5 flex-shrink-0" />
                                </a>
                            ) : (
                                <span className="text-sm text-gray-400 italic">Not provided</span>
                            )}
                        </div>
                    </div>

                    {request.coding_screenshot_id && (
                        <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                            <span className="text-xs text-gray-600 font-medium flex items-center gap-1">
                                <ImageIcon className="h-3.5 w-3.5 text-gray-400" /> Platform Screenshot Attached
                            </span>
                            <Button
                                size="sm"
                                variant="outline"
                                className="h-7 text-xs border-gray-300 text-gray-700 hover:bg-gray-50"
                                onClick={() => window.open(`/api/files/${request.coding_screenshot_id}`, "_blank")}
                            >
                                <ExternalLink className="h-3 w-3 mr-1" /> View Screenshot
                            </Button>
                        </div>
                    )}
                </div>
            )}

            {/* 4. TECHNICAL / PROFESSIONAL SKILLS SECTION */}
            <div className="p-4 bg-white rounded-xl border border-gray-200 shadow-sm space-y-3">
                <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                    <div className="flex items-center gap-2">
                        <div className="p-1.5 bg-amber-500 text-white rounded-lg">
                            <Award className="h-4 w-4" />
                        </div>
                        <span className="text-sm font-semibold text-gray-900">
                            {CATEGORY_SKILLS_DATA[category]?.title || "Technical Skills & Ratings"}
                        </span>
                    </div>
                    <span className="text-xs text-gray-500 font-medium">Self-Rating (1 to 5 Stars)</span>
                </div>

                {parsedSkills.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {parsedSkills.map((sk, idx) => (
                            <div
                                key={idx}
                                className="flex items-center justify-between p-2.5 bg-gray-50/80 rounded-lg border border-gray-100 text-xs"
                            >
                                <div className="flex flex-col">
                                    <span className="font-semibold text-gray-800">{sk.name}</span>
                                    {sk.category && (
                                        <span className="text-[10px] text-gray-400 font-normal">{sk.category}</span>
                                    )}
                                </div>
                                <div className="flex items-center gap-0.5">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <Star
                                            key={star}
                                            className={`h-3.5 w-3.5 ${star <= sk.rating ? "text-amber-400 fill-amber-400" : "text-gray-200"
                                                }`}
                                        />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-xs text-gray-400 italic">No skills listed.</p>
                )}
            </div>

            {/* 5. RESUME & DOCUMENTS */}
            <div className="p-4 bg-white rounded-xl border border-gray-200 shadow-sm space-y-3">
                <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
                    <div className="p-1.5 bg-emerald-600 text-white rounded-lg">
                        <FileText className="h-4 w-4" />
                    </div>
                    <span className="text-sm font-semibold text-gray-900">Resume & Documents</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3 bg-emerald-50/50 rounded-lg border border-emerald-100 flex flex-col justify-between gap-2">
                        <div>
                            <span className="text-xs font-semibold text-emerald-900 block">Student Resume</span>
                            <p className="text-xs text-emerald-700 mt-0.5">
                                {request.resume_id ? "Resume attached" : "No resume uploaded"}
                            </p>
                        </div>
                        {request.resume_id ? (
                            <Button
                                size="sm"
                                className="w-full h-8 text-xs bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5"
                                onClick={() => window.open(`/api/files/${request.resume_id}`, "_blank")}
                            >
                                <ExternalLink className="h-3.5 w-3.5" /> View Resume PDF
                            </Button>
                        ) : (
                            <Button size="sm" variant="outline" disabled className="w-full h-8 text-xs opacity-50">
                                Not Available
                            </Button>
                        )}
                    </div>

                    <div className="p-3 bg-blue-50/50 rounded-lg border border-blue-100 flex flex-col justify-between gap-2">
                        <div>
                            <span className="text-xs font-semibold text-blue-900 block">Supporting Document</span>
                            <p className="text-xs text-blue-700 mt-0.5">
                                {request.file_id ? "Document attached" : "No supporting file uploaded"}
                            </p>
                        </div>
                        {request.file_id ? (
                            <Button
                                size="sm"
                                variant="outline"
                                className="w-full h-8 text-xs border-blue-300 text-blue-700 hover:bg-blue-100 gap-1.5 bg-white"
                                onClick={() => window.open(`/api/files/${request.file_id}`, "_blank")}
                            >
                                <ExternalLink className="h-3.5 w-3.5" /> View Document
                            </Button>
                        ) : (
                            <Button size="sm" variant="outline" disabled className="w-full h-8 text-xs opacity-50">
                                Not Available
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
