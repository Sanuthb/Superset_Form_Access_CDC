"use client"

import React from "react"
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
    Image as ImageIcon
} from "lucide-react"
import { Button } from "@/components/ui/button"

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
    revoke_date?: string
    super_admin_decision?: string
    created_at: string
}

interface StudentFullFormDetailsProps {
    request: BlockRequestDetails
}

export function StudentFullFormDetails({ request }: StudentFullFormDetailsProps) {
    // Parse skills if string
    let parsedSkills: { name: string; rating: number }[] = []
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

    return (
        <div className="space-y-6">
            {/* 1. BASIC STUDENT INFO */}
            <div className="bg-gradient-to-r from-blue-50/50 to-indigo-50/50 p-4 rounded-xl border border-blue-100/80 space-y-4">
                <div className="flex items-center gap-2 text-blue-900 font-semibold text-sm border-b border-blue-200/60 pb-2">
                    <User className="h-4 w-4 text-blue-600" />
                    <span>Basic Information</span>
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
                </div>
            </div>

            {/* REASON FOR REQUEST */}
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                <span className="text-xs font-semibold text-gray-600 block mb-1.5 uppercase tracking-wider">
                    Reason for Request
                </span>
                <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-line">{request.reason || "No reason provided."}</p>
            </div>

            {/* 2. GITHUB PROFILE */}
            <div className="p-4 bg-white rounded-xl border border-gray-200 shadow-sm space-y-3">
                <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                    <div className="flex items-center gap-2">
                        <div className="p-1.5 bg-gray-900 text-white rounded-lg">
                            <Github className="h-4 w-4" />
                        </div>
                        <span className="text-sm font-semibold text-gray-900">GitHub Profile</span>
                    </div>
                    {request.github_url && (
                        <a
                            href={request.github_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800 hover:underline"
                        >
                            Visit Profile <ExternalLink className="h-3 w-3" />
                        </a>
                    )}
                </div>

                {request.github_url ? (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-gray-50 p-3 rounded-lg border border-gray-200/80">
                        <div className="truncate">
                            <span className="text-xs text-gray-500 block">URL</span>
                            <span className="text-xs font-mono text-gray-800 truncate block">{request.github_url}</span>
                        </div>
                        {request.github_screenshot_id ? (
                            <Button
                                size="sm"
                                variant="outline"
                                className="h-8 text-xs border-gray-300 hover:bg-white text-gray-700 gap-1.5 flex-shrink-0"
                                onClick={() => window.open(`/api/files/${request.github_screenshot_id}`, "_blank")}
                            >
                                <ImageIcon className="h-3.5 w-3.5 text-blue-600" />
                                View Screenshot
                            </Button>
                        ) : (
                            <span className="text-xs text-gray-400 italic">No screenshot attached</span>
                        )}
                    </div>
                ) : (
                    <p className="text-xs text-gray-400 italic">No GitHub profile URL submitted.</p>
                )}
            </div>

            {/* 3. CODING PLATFORM */}
            <div className="p-4 bg-white rounded-xl border border-gray-200 shadow-sm space-y-3">
                <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                    <div className="flex items-center gap-2">
                        <div className="p-1.5 bg-blue-600 text-white rounded-lg">
                            <Code2 className="h-4 w-4" />
                        </div>
                        <span className="text-sm font-semibold text-gray-900">
                            Coding Profile ({request.coding_platform || "Platform Not Specified"})
                        </span>
                    </div>
                    {request.coding_profile_url && (
                        <a
                            href={request.coding_profile_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800 hover:underline"
                        >
                            Visit Profile <ExternalLink className="h-3 w-3" />
                        </a>
                    )}
                </div>

                {request.coding_profile_url ? (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-blue-50/50 p-3 rounded-lg border border-blue-100">
                        <div className="truncate">
                            <span className="text-xs text-gray-500 block">Platform & Profile URL</span>
                            <span className="text-xs font-mono text-gray-800 truncate block">{request.coding_profile_url}</span>
                        </div>
                        {request.coding_screenshot_id ? (
                            <Button
                                size="sm"
                                variant="outline"
                                className="h-8 text-xs border-blue-200 bg-white hover:bg-blue-50 text-blue-700 gap-1.5 flex-shrink-0"
                                onClick={() => window.open(`/api/files/${request.coding_screenshot_id}`, "_blank")}
                            >
                                <ImageIcon className="h-3.5 w-3.5 text-blue-600" />
                                View Screenshot
                            </Button>
                        ) : (
                            <span className="text-xs text-gray-400 italic">No screenshot attached</span>
                        )}
                    </div>
                ) : (
                    <p className="text-xs text-gray-400 italic">No coding profile URL submitted.</p>
                )}
            </div>

            {/* 4. CODING PREPARATION PLAN */}
            <div className="p-4 bg-white rounded-xl border border-gray-200 shadow-sm space-y-3">
                <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
                    <div className="p-1.5 bg-indigo-600 text-white rounded-lg">
                        <Code2 className="h-4 w-4" />
                    </div>
                    <span className="text-sm font-semibold text-gray-900">3-Month Coding Preparation Plan</span>
                </div>
                <div className="bg-indigo-50/40 p-3.5 rounded-lg border border-indigo-100 text-xs text-gray-800 space-y-1">
                    <span className="font-semibold text-indigo-900 block mb-1">Day-wise, Week-wise, & Month-wise Plan:</span>
                    <p className="whitespace-pre-line leading-relaxed">{request.coding_plan || "No coding preparation plan submitted."}</p>
                </div>
            </div>

            {/* 5. PLACEMENT COMMITMENT */}
            <div className="p-4 bg-white rounded-xl border border-gray-200 shadow-sm space-y-3">
                <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
                    <div className="p-1.5 bg-purple-600 text-white rounded-lg">
                        <Shield className="h-4 w-4" />
                    </div>
                    <span className="text-sm font-semibold text-gray-900">Placement Commitment (150–200 Words)</span>
                </div>
                <div className="bg-purple-50/40 p-3.5 rounded-lg border border-purple-100 text-xs text-gray-800 space-y-1">
                    <span className="font-semibold text-purple-900 block mb-1">Strategy & Daily Schedule Commitment:</span>
                    <p className="whitespace-pre-line leading-relaxed">{request.placement_commitment || "No placement commitment statement submitted."}</p>
                </div>
            </div>

            {/* 6. TECHNICAL SKILLS */}
            <div className="p-4 bg-white rounded-xl border border-gray-200 shadow-sm space-y-3">
                <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
                    <div className="p-1.5 bg-amber-500 text-white rounded-lg">
                        <Award className="h-4 w-4" />
                    </div>
                    <span className="text-sm font-semibold text-gray-900">Technical Skills</span>
                </div>

                {parsedSkills.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {parsedSkills.map((skill, index) => (
                            <div
                                key={index}
                                className="flex items-center justify-between p-2.5 bg-amber-50/40 rounded-lg border border-amber-100/80"
                            >
                                <span className="text-xs font-semibold text-gray-800">{skill.name}</span>
                                <div className="flex items-center gap-0.5">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <Star
                                            key={star}
                                            className={`h-3.5 w-3.5 ${star <= skill.rating
                                                ? "text-amber-500 fill-amber-500"
                                                : "text-gray-300"
                                                }`}
                                        />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-xs text-gray-400 italic">No technical skills listed.</p>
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
                    {/* Resume File */}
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

                    {/* Supporting Document File */}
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
