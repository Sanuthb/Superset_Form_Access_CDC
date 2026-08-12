"use client"

import { useState, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
    Upload, X, CheckCircle2, Loader2, FileText, Github, Code2, Award,
    Star, Plus, Trash2, ShieldCheck, AlertCircle, FileCheck,
    ArrowRight, ArrowLeft, Check, User, Layers, Laptop, Briefcase, Wrench,
    GraduationCap, Building2, HelpCircle, Sparkles, Calendar
} from "lucide-react"
import Image from "next/image"
import { StudentCategory } from "@/lib/category"
import { CATEGORY_SKILLS_DATA } from "@/lib/skillsData"
import { cn } from "@/lib/utils"

interface SkillItem {
    id: string
    name: string
    category: string
    rating: number
}

const REASON_OPTIONS = [
    { id: "Superset Account Unblock", label: "Superset Account Unblock", desc: "My Superset account has been blocked and I need it to be unblocked." },
    { id: "Unable to Register for Placement Drive", label: "Enrollment / Registration", desc: "I am unable to register for a company placement drive." },
    { id: "Unable to Attend Placement Drive", label: "Unable to Attend Placement Drive", desc: "I was unable to attend the placement drive and need assistance." },
    { id: "Other Placement-Related Request", label: "Other Placement-Related Request", desc: "Any other placement or Superset-related issue." }
]

const CODING_PLATFORMS = [
    "LeetCode", "HackerRank", "CodeChef", "Codeforces",
    "GeeksforGeeks", "HackerEarth", "Coding Ninjas", "Other"
]

const SKILL_CATEGORIES = [
    "Programming", "Tools", "Cloud", "Design",
    "Mechanical", "Civil", "Electrical", "Management", "Other"
]

const getSteps = (category: StudentCategory) => [
    { id: 1, name: "Reason", icon: FileText, label: "Reason for Request" },
    { id: 2, name: "Details", icon: User, label: "Basic Details & Category" },
    {
        id: 3,
        name: category === "IT" ? "Technical" : "Skills",
        icon: category === "IT" ? Code2 : Award,
        label: category === "IT" ? "Step 3: Technical Profile" : "Step 3: Technical Skills"
    },
    { id: 4, name: "Resume", icon: ShieldCheck, label: "Resume & Commitment" },
    { id: 5, name: "Review", icon: CheckCircle2, label: "Review & Submit" }
]

const getReasonPlaceholder = (optionId: string) => {
    switch (optionId) {
        case "Superset Account Unblock":
            return "Explain why your Superset account was blocked, when it happened, and any relevant details."
        case "Unable to Register for Placement Drive":
            return "Explain why you were unable to enroll/register for the placement drive. Include the company name and any error message if applicable."
        case "Unable to Attend Placement Drive":
            return "Explain why you could not attend the placement drive. Mention the company name, drive date, and the reason for your absence."
        case "Other Placement-Related Request":
            return "Describe your placement-related request in detail."
        default:
            return "Please select a request type above and explain your request in detail..."
    }
}

export default function StudentDashboard() {
    const [currentStep, setCurrentStep] = useState(1)

    // Step 1: Reason
    const [selectedReasonOption, setSelectedReasonOption] = useState("")
    const [reasonDetails, setReasonDetails] = useState("")
    const [file, setFile] = useState<File | null>(null)

    // Simplified Form Fields
    const [companyName, setCompanyName] = useState("")
    const [driveDate, setDriveDate] = useState("")

    // Step 2: Basic Details
    const [studentCategory, setStudentCategory] = useState<StudentCategory>("IT")

    const steps = getSteps(studentCategory)
    const [formData, setFormData] = useState({
        name: "",
        usn: "",
        email: "",
        phone: "",
        department: "Computer Science & Engineering",
        semester: "6th Semester"
    })

    // Workflow helper flags
    const isSimplifiedUnableToAttend = selectedReasonOption === "Unable to Attend Placement Drive"
    const isSimplifiedOther = selectedReasonOption === "Other Placement-Related Request"
    const isSimplifiedForm = isSimplifiedUnableToAttend || isSimplifiedOther
    // Full-form helper: shows Company Name when a drive is involved
    const isFullFormDriveRelated = selectedReasonOption === "Unable to Register for Placement Drive" || selectedReasonOption === "Unable to Attend Placement Drive"

    // Step 3: Technical & Coding Details
    const [githubUrl, setGithubUrl] = useState("")
    const [githubScreenshot, setGithubScreenshot] = useState<File | null>(null)
    const [codingPlatform, setCodingPlatform] = useState("LeetCode")
    const [codingProfileUrl, setCodingProfileUrl] = useState("")
    const [codingScreenshot, setCodingScreenshot] = useState<File | null>(null)
    const [codingPlan, setCodingPlan] = useState("")
    const [skills, setSkills] = useState<SkillItem[]>([{ id: "1", name: "", category: "", rating: 0 }])

    // Step 4: Resume & Commitment
    const [resumeFile, setResumeFile] = useState<File | null>(null)
    const [placementCommitment, setPlacementCommitment] = useState("")

    // Step 5: Review & Declaration
    const [isDeclared, setIsDeclared] = useState(false)

    // UI Status
    const [errors, setErrors] = useState<Record<string, string>>({})
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [uploading, setUploading] = useState(false)
    const [uploadProgressStatus, setUploadProgressStatus] = useState("")
    const [showSuccess, setShowSuccess] = useState(false)
    const [isBlocked, setIsBlocked] = useState(false)
    const [blockInfo, setBlockInfo] = useState<{ blocked_until: string } | null>(null)

    const fileInputRef = useRef<HTMLInputElement>(null)
    const githubScreenshotRef = useRef<HTMLInputElement>(null)
    const codingScreenshotRef = useRef<HTMLInputElement>(null)
    const resumeInputRef = useRef<HTMLInputElement>(null)

    const isITCategory = studentCategory === "IT"

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target
        const newData = { ...formData, [name]: value }
        setFormData(newData)
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: "" }))
        if (name === "usn" || name === "email") checkBlockStatus(newData.usn, newData.email)
    }

    const checkBlockStatus = async (usn: string, email: string) => {
        if (!usn && !email) return
        try {
            const res = await fetch("/api/students/check-block", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ usn, email })
            })
            const data = await res.json()
            if (data.success && data.blocked) { setIsBlocked(true); setBlockInfo(data.data) }
            else { setIsBlocked(false); setBlockInfo(null) }
        } catch { /* silent */ }
    }

    const addSkill = () => {
        setSkills(prev => [...prev, { id: Date.now().toString(), name: "", category: "", rating: 0 }])
        if (errors.skills) setErrors(prev => ({ ...prev, skills: "" }))
    }

    const addPredefinedSkill = (skillName: string, groupName = "") => {
        if (!skillName.trim()) return
        setSkills(prev => {
            const exists = prev.some(s => s.name.toLowerCase() === skillName.toLowerCase())
            if (exists) return prev
            if (prev.length === 1 && !prev[0].name.trim()) {
                return [{ id: Date.now().toString(), name: skillName, category: groupName, rating: 0 }]
            }
            return [...prev, { id: Date.now().toString(), name: skillName, category: groupName, rating: 0 }]
        })
        if (errors.skills) setErrors(prev => ({ ...prev, skills: "" }))
    }

    const removeSkill = (id: string) => {
        setSkills(prev => prev.length === 1 ? [{ id: Date.now().toString(), name: "", category: "", rating: 0 }] : prev.filter(s => s.id !== id))
    }

    const updateSkill = (id: string, field: keyof SkillItem, value: string | number) => {
        setSkills(prev => prev.map(s => s.id === id ? { ...s, [field]: value } : s))
        if (errors.skills) setErrors(prev => ({ ...prev, skills: "" }))
    }

    const validateFile = (f: File | null, types: string[], maxMB = 10, required = false): string | null => {
        if (!f) return required ? "File is required." : null
        const ext = f.name.split(".").pop()?.toLowerCase() || ""
        const ok = types.some(t => t.replace(".", "").toLowerCase() === ext) || types.includes(f.type)
        if (!ok) return `Invalid format. Allowed: ${types.filter(t => t.startsWith(".")).join(", ")}`
        if (f.size > maxMB * 1024 * 1024) return `Exceeds ${maxMB}MB limit.`
        return null
    }

    const validateStep = (step: number): boolean => {
        const e: Record<string, string> = {}

        if (step === 1) {
            if (!selectedReasonOption) {
                e.reasonOption = "Please select a placement request type."
            }

            const trimmedReason = reasonDetails.trim()
            if (!trimmedReason) {
                e.reasonDetails = "Reason for request is mandatory."
            } else if (trimmedReason.length < 20) {
                e.reasonDetails = `Reason must be at least 20 characters (currently ${trimmedReason.length} characters).`
            } else if (reasonDetails.length > 1000) {
                e.reasonDetails = "Reason cannot exceed 1000 characters."
            }

            const fe = validateFile(file, [".pdf", ".jpg", ".jpeg", ".png"], 10, false)
            if (fe) e.file = fe
        }

        if (step === 2) {
            if (!formData.name.trim()) e.name = "Full Name is required."
            if (!formData.usn.trim()) e.usn = "USN is required."
            if (!formData.email.trim()) e.email = "Email is required."
            else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) e.email = "Enter a valid email address."
            if (!formData.phone.trim()) e.phone = "Phone Number is required."
            else if (!/^[0-9+\s\-()]{7,15}$/.test(formData.phone)) e.phone = "Enter a valid phone number."
            if (!studentCategory) e.studentCategory = "Student Category is required."
            if (!companyName.trim()) e.companyName = "Company Name is required."
        }

        if (step === 3) {
            if (isITCategory) {
                if (!githubUrl.trim()) e.githubUrl = "GitHub Profile URL is required."
                else if (!githubUrl.trim().toLowerCase().startsWith("https://github.com/")) e.githubUrl = "URL must begin with https://github.com/"
                const ge = validateFile(githubScreenshot, [".png", ".jpg", ".jpeg", ".pdf"], 10, false)
                if (ge) e.githubScreenshot = ge

                if (!codingProfileUrl.trim()) e.codingProfileUrl = "Coding Profile URL is required."
                if (!codingPlan.trim()) e.codingPlan = "Coding Preparation Plan is required."
                const ce = validateFile(codingScreenshot, [".png", ".jpg", ".jpeg", ".pdf"], 10, false)
                if (ce) e.codingScreenshot = ce
            }

            const validSkills = skills.filter(s => s.name.trim())
            if (!validSkills.length) {
                e.skills = "At least one technical skill is required."
            } else if (validSkills.some(s => s.rating < 1)) {
                e.skills = "All added skills must have a rating (1–5 Stars)."
            }
        }

        if (step === 4) {
            const re = validateFile(resumeFile, [".pdf", ".doc", ".docx"], 10, true)
            if (re) e.resumeFile = re
            if (!placementCommitment.trim()) e.placementCommitment = "Placement Commitment statement is required."
        }

        if (step === 5) {
            if (!isDeclared) e.declaration = "You must confirm that all provided information is accurate."
        }

        setErrors(e)
        return Object.keys(e).length === 0
    }

    const handleNext = () => {
        if (validateStep(currentStep)) {
            setCurrentStep(p => Math.min(p + 1, steps.length))
            window.scrollTo({ top: 0, behavior: "smooth" })
        }
    }

    const handleBack = () => {
        setErrors({})
        setCurrentStep(p => Math.max(p - 1, 1))
        window.scrollTo({ top: 0, behavior: "smooth" })
    }

    const uploadFile = async (f: File, label: string): Promise<string> => {
        setUploadProgressStatus(`Uploading ${label}...`)
        const fd = new FormData()
        fd.append("file", f)
        fd.append("uploadedBy", formData.usn || formData.name || "Student")
        const res = await fetch("/api/upload", { method: "POST", body: fd })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || `Failed to upload ${label}`)
        return data.fileId || ""
    }

    const resetForm = () => {
        setSelectedReasonOption("")
        setReasonDetails("")
        setCompanyName("")
        setDriveDate("")
        setFormData({ name: "", usn: "", email: "", phone: "", department: "Computer Science & Engineering", semester: "6th Semester" })
        setFile(null); setGithubUrl(""); setGithubScreenshot(null)
        setCodingPlatform("LeetCode"); setCodingProfileUrl(""); setCodingScreenshot(null)
        setSkills([{ id: "1", name: "", category: "", rating: 0 }])
        setResumeFile(null); setCodingPlan(""); setPlacementCommitment("")
        setIsDeclared(false); setCurrentStep(1); setErrors({})
    }

    const handleSimplifiedSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        const eMap: Record<string, string> = {}

        if (!formData.name.trim()) eMap.name = "Full Name is required."
        if (!formData.usn.trim()) eMap.usn = "USN is required."
        if (!formData.email.trim()) eMap.email = "Email Address is required."
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) eMap.email = "Enter a valid email address."
        if (!formData.phone.trim()) eMap.phone = "Phone Number is required."
        else if (!/^[0-9+\s\-()]{7,15}$/.test(formData.phone)) eMap.phone = "Enter a valid phone number."

        if (isSimplifiedUnableToAttend && !companyName.trim()) eMap.companyName = "Company Name is required."
        if (isSimplifiedUnableToAttend && !driveDate) eMap.driveDate = "Drive Date is required."

        const trimmedReason = reasonDetails.trim()
        if (!trimmedReason) {
            eMap.reasonDetails = "Reason for request is mandatory."
        } else if (trimmedReason.length < 15) {
            eMap.reasonDetails = `Reason must be at least 15 characters (currently ${trimmedReason.length} characters).`
        } else if (reasonDetails.length > 1000) {
            eMap.reasonDetails = "Reason cannot exceed 1000 characters."
        }

        const fe = validateFile(file, [".pdf", ".jpg", ".jpeg", ".png"], 10, false)
        if (fe) eMap.file = fe

        if (Object.keys(eMap).length > 0) {
            setErrors(eMap)
            return
        }

        setIsSubmitting(true)
        try {
            setUploading(true)
            const fileId = file ? await uploadFile(file, "supporting document") : ""
            setUploadProgressStatus("Submitting request...")

            let formattedReasonPayload = ""
            const categoryTag = `[Category: ${studentCategory}]`
            if (isSimplifiedUnableToAttend) {
                formattedReasonPayload = `${categoryTag}\nRequest: Unable to Attend Placement Drive\nCompany Name: ${companyName.trim()}\nDrive Date: ${driveDate}\nReason: ${trimmedReason}\nDepartment: ${formData.department} (${formData.semester})`
            } else {
                formattedReasonPayload = `${categoryTag}\nRequest: Other Placement-Related Request\nCompany Name: ${companyName.trim()}\nReason: ${trimmedReason}\nDepartment: ${formData.department} (${formData.semester})`
            }

            const payload = {
                name: formData.name.trim(),
                usn: formData.usn.trim(),
                email: formData.email.trim(),
                phone: formData.phone.trim(),
                reason: formattedReasonPayload,
                fileUrl: fileId,
                githubUrl: "Not Applicable",
                githubScreenshotId: "",
                codingPlatform: "Not Applicable",
                codingProfileUrl: "Not Applicable",
                codingScreenshotId: "",
                skills: [],
                resumeId: "",
                codingPlan: "Not Applicable",
                placementCommitment: "Not Applicable",
                isDeclared: true
            }

            const res = await fetch("/api/submit", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            })

            if (res.ok) {
                setShowSuccess(true)
                resetForm()
            } else {
                const d = await res.json()
                setErrors({ submit: d.error || "Failed to submit request." })
            }
        } catch (err: any) {
            setErrors({ submit: err.message || "An unexpected error occurred." })
        } finally {
            setIsSubmitting(false)
            setUploading(false)
            setUploadProgressStatus("")
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        for (let s = 1; s <= steps.length; s++) {
            if (!validateStep(s)) { setCurrentStep(s); return }
        }
        setIsSubmitting(true)
        try {
            setUploading(true)
            const fileId = file ? await uploadFile(file, "supporting document") : ""
            const ghId = isITCategory && githubScreenshot ? await uploadFile(githubScreenshot, "GitHub screenshot") : ""
            const cpId = isITCategory && codingScreenshot ? await uploadFile(codingScreenshot, "Coding screenshot") : ""
            const resId = resumeFile ? await uploadFile(resumeFile, "resume") : ""
            setUploadProgressStatus("Submitting request...")

            const formattedSkills = skills.filter(s => s.name.trim()).map(s => ({ name: s.name.trim(), category: s.category, rating: s.rating }))

            const formattedReasonPayload = `[Category: ${studentCategory}]
Request: ${selectedReasonOption}${isFullFormDriveRelated && companyName.trim() ? `\nCompany Name: ${companyName.trim()}` : ""}
Reason: ${reasonDetails.trim()}
Department: ${formData.department} (${formData.semester})`.trim()

            const payload = {
                name: formData.name.trim(),
                usn: formData.usn.trim(),
                email: formData.email.trim(),
                phone: formData.phone.trim(),
                reason: formattedReasonPayload,
                fileUrl: fileId,
                githubUrl: isITCategory ? githubUrl.trim() : "Not Applicable",
                githubScreenshotId: isITCategory ? ghId : "",
                codingPlatform: isITCategory ? codingPlatform : studentCategory,
                codingProfileUrl: isITCategory ? codingProfileUrl.trim() : "Not Applicable",
                codingScreenshotId: isITCategory ? cpId : "",
                skills: formattedSkills,
                resumeId: resId,
                codingPlan: isITCategory ? codingPlan.trim() : "Not Applicable",
                placementCommitment: placementCommitment.trim(),
                isDeclared
            }

            const res = await fetch("/api/submit", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            })

            if (res.ok) { setShowSuccess(true); resetForm() }
            else { const d = await res.json(); setErrors({ submit: d.error || "Failed to submit. Please try again." }) }
        } catch (err: any) {
            setErrors({ submit: err.message || "An unexpected error occurred." })
        } finally {
            setIsSubmitting(false); setUploading(false); setUploadProgressStatus("")
        }
    }

    if (showSuccess) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4 animate-in fade-in duration-500">
                <Card className="max-w-md w-full text-center p-8 shadow-xl border-emerald-100">
                    <div className="mb-6 flex justify-center">
                        <div className="h-20 w-20 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 animate-bounce">
                            <CheckCircle2 className="h-10 w-10" />
                        </div>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Request Submitted!</h2>
                    <p className="text-gray-600 mb-8 leading-relaxed">
                        Your request for <strong>{studentCategory} Category</strong> profile update has been successfully submitted to the placement & administration team.
                    </p>
                    <Button onClick={() => setShowSuccess(false)} className="w-full bg-blue-600 hover:bg-blue-700 h-11 text-base font-semibold shadow-md">
                        Submit Another Request
                    </Button>
                </Card>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-blue-50/20 py-10 px-4">
            <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-500">

                {/* Header */}
                <div className="text-center">
                    <div className="flex justify-center mb-3">
                        <Image src="/nhce_25_1.png" alt="NHCE Logo" width={360} height={120} priority className="h-auto" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Superset Profile & Access Request</h1>
                    <p className="text-gray-600 text-sm mt-1.5">
                        {isSimplifiedForm ? "Fill in the required details to submit your placement request" : "Follow the 5-step process to update your placement credentials"}
                    </p>
                </div>

                {/* Progress Wizard - ONLY shown for Multi-step Form */}
                {!isSimplifiedForm && (
                    <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                        <div className="flex items-center justify-between">
                            {steps.map(step => {
                                const Icon = step.icon
                                const done = currentStep > step.id
                                const active = currentStep === step.id
                                return (
                                    <div
                                        key={step.id}
                                        onClick={() => { if (step.id < currentStep) setCurrentStep(step.id) }}
                                        className={`flex flex-col items-center flex-1 cursor-pointer transition-all ${step.id < currentStep ? "hover:opacity-80" : ""}`}
                                    >
                                        <div className={`h-11 w-11 rounded-full flex items-center justify-center font-semibold text-sm transition-all duration-300 ${done ? "bg-emerald-600 text-white shadow-sm" : active ? "bg-blue-600 text-white ring-4 ring-blue-100 shadow-md scale-110" : "bg-gray-100 text-gray-400"}`}>
                                            {done ? <Check className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                                        </div>
                                        <span className={`text-xs font-semibold mt-2 hidden sm:block transition-colors ${active ? "text-blue-600 font-bold" : done ? "text-emerald-700" : "text-gray-400"}`}>
                                            {step.name}
                                        </span>
                                    </div>
                                )
                            })}
                        </div>
                        <div className="w-full bg-gray-100 h-2 rounded-full mt-4 overflow-hidden">
                            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 h-full transition-all duration-500 ease-out" style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }} />
                        </div>
                        <div className="flex justify-between text-xs text-gray-500 mt-2 px-1">
                            <span>Step {currentStep} of {steps.length}: <strong className="text-gray-900 font-bold">{steps[currentStep - 1]?.label}</strong></span>
                            <span className="font-semibold text-blue-600">{Math.round((currentStep / steps.length) * 100)}% Complete</span>
                        </div>
                    </div>
                )}

                {isBlocked && (
                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3 text-amber-800 animate-in fade-in">
                        <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
                        <div>
                            <p className="font-semibold text-amber-900">Access Restricted Notice</p>
                            <p className="text-xs text-amber-700 mt-0.5">
                                Access restrictions apply{blockInfo?.blocked_until ? ` until ${new Date(blockInfo.blocked_until).toLocaleDateString()}` : ""}. Your request will undergo administrative review.
                            </p>
                        </div>
                    </div>
                )}

                {errors.submit && (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-800">
                        <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
                        <p className="text-sm font-medium">{errors.submit}</p>
                    </div>
                )}

                {/* ── SIMPLIFIED FORM (FOR UNABLE TO ATTEND / OTHER REQUESTS) ── */}
                {isSimplifiedForm ? (
                    <form onSubmit={handleSimplifiedSubmit} className="space-y-6">

                        {/* Request Type Selector Header */}
                        <Card className="shadow-md border-gray-200">
                            <CardHeader className="bg-gradient-to-r from-white to-blue-50/30 border-b border-gray-100">
                                <div className="flex items-center gap-3">
                                    <div className="p-2.5 bg-blue-50 rounded-xl text-blue-600"><FileText className="h-6 w-6" /></div>
                                    <div>
                                        <CardTitle className="text-xl">Request Type</CardTitle>
                                        <CardDescription>Selected placement request category</CardDescription>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {REASON_OPTIONS.map(opt => {
                                        const sel = selectedReasonOption === opt.id
                                        return (
                                            <div
                                                key={opt.id}
                                                onClick={() => { setSelectedReasonOption(opt.id); setErrors({}) }}
                                                className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 flex flex-col justify-between space-y-2 group ${sel ? "border-blue-600 bg-blue-50/40 shadow-md ring-2 ring-blue-100 scale-[1.02]" : "border-gray-200 bg-white hover:border-blue-300 hover:bg-gray-50"}`}
                                            >
                                                <div className="flex items-start justify-between">
                                                    <span className={`text-sm font-bold block ${sel ? "text-blue-900" : "text-gray-900"}`}>{opt.label}</span>
                                                    <div className={`h-5 w-5 rounded-full border flex items-center justify-center transition-colors ${sel ? "bg-blue-600 border-blue-600 text-white" : "border-gray-300 group-hover:border-blue-400"}`}>
                                                        {sel && <Check className="h-3 w-3 stroke-[3]" />}
                                                    </div>
                                                </div>
                                                <span className="text-xs text-gray-500 leading-snug">{opt.desc}</span>
                                            </div>
                                        )
                                    })}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Simplified Single-Page Details Form */}
                        <Card className="shadow-md border-gray-200 animate-in fade-in duration-300">
                            <CardHeader className="bg-gradient-to-r from-white to-blue-50/30 border-b border-gray-100">
                                <div className="flex items-center gap-3">
                                    <div className="p-2.5 bg-blue-50 rounded-xl text-blue-600"><User className="h-6 w-6" /></div>
                                    <div>
                                        <CardTitle className="text-xl">
                                            {isSimplifiedUnableToAttend ? "Unable to Attend Placement Drive Request" : "Placement Support Request Details"}
                                        </CardTitle>
                                        <CardDescription>Fill out the details below to submit your request directly.</CardDescription>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="pt-6 space-y-6">

                                {/* Basic Student Details */}
                                <div className="grid md:grid-cols-2 gap-5">
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Full Name <span className="text-red-500">*</span></Label>
                                        <Input id="name" name="name" value={formData.name} onChange={handleChange} placeholder="e.g. John Doe" />
                                        {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="usn">USN <span className="text-red-500">*</span></Label>
                                        <Input id="usn" name="usn" value={formData.usn} onChange={handleChange} placeholder="e.g. 1NH21CS001" className="uppercase" />
                                        {errors.usn && <p className="text-xs text-red-500">{errors.usn}</p>}
                                    </div>
                                </div>

                                <div className="grid md:grid-cols-2 gap-5">
                                    <div className="space-y-2">
                                        <Label htmlFor="email">Email Address <span className="text-red-500">*</span></Label>
                                        <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} placeholder="john@example.com" />
                                        {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="phone">Phone Number <span className="text-red-500">*</span></Label>
                                        <Input id="phone" name="phone" type="tel" value={formData.phone} onChange={handleChange} placeholder="+91 9876543210" />
                                        {errors.phone && <p className="text-xs text-red-500">{errors.phone}</p>}
                                    </div>
                                </div>

                                <div className="grid md:grid-cols-2 gap-5">
                                    <div className="space-y-2">
                                        <Label htmlFor="department">Department <span className="text-red-500">*</span></Label>
                                        <select id="department" name="department" value={formData.department} onChange={handleChange} className="flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                                            <option value="Computer Science & Engineering">Computer Science & Engineering</option>
                                            <option value="Information Science & Engineering">Information Science & Engineering</option>
                                            <option value="Artificial Intelligence & Machine Learning">AI & Machine Learning</option>
                                            <option value="Master of Computer Applications (MCA)">MCA</option>
                                            <option value="Electronics & Communication Engineering">ECE</option>
                                            <option value="Electrical & Electronics Engineering">EEE</option>
                                            <option value="Mechanical Engineering">Mechanical Engineering</option>
                                            <option value="Civil Engineering">Civil Engineering</option>
                                            <option value="Master of Business Administration (MBA)">MBA</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="semester">Semester <span className="text-red-500">*</span></Label>
                                        <select id="semester" name="semester" value={formData.semester} onChange={handleChange} className="flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                                            <option value="1st Semester">1st Semester</option>
                                            <option value="2nd Semester">2nd Semester</option>
                                            <option value="3rd Semester">3rd Semester</option>
                                            <option value="4th Semester">4th Semester</option>
                                            <option value="5th Semester">5th Semester</option>
                                            <option value="6th Semester">6th Semester</option>
                                            <option value="7th Semester">7th Semester</option>
                                            <option value="8th Semester">8th Semester</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Student Category */}
                                <div className="space-y-2 pt-2 border-t border-gray-100">
                                    <Label className="text-sm font-bold text-gray-900">
                                        Student Category <span className="text-red-500">*</span>
                                    </Label>
                                    <div className="grid grid-cols-3 gap-3">
                                        {(["IT", "Non-IT", "Core"] as const).map(cat => (
                                            <div
                                                key={cat}
                                                onClick={() => setStudentCategory(cat)}
                                                className={`p-3 rounded-xl border-2 cursor-pointer transition-all duration-200 flex flex-col items-center gap-1 text-center ${studentCategory === cat
                                                    ? cat === "IT" ? "border-blue-600 bg-blue-50 ring-2 ring-blue-100"
                                                        : cat === "Non-IT" ? "border-amber-500 bg-amber-50 ring-2 ring-amber-100"
                                                            : "border-emerald-600 bg-emerald-50 ring-2 ring-emerald-100"
                                                    : "border-gray-200 bg-white hover:border-gray-300"
                                                    }`}
                                            >
                                                <span className={`text-sm font-bold ${studentCategory === cat
                                                    ? cat === "IT" ? "text-blue-800"
                                                        : cat === "Non-IT" ? "text-amber-800"
                                                            : "text-emerald-800"
                                                    : "text-gray-700"
                                                    }`}>{cat}</span>
                                                <span className="text-[10px] text-gray-500 leading-tight">
                                                    {cat === "IT" ? "CS / IS / AI / MCA" : cat === "Non-IT" ? "ECE / EEE / MBA" : "Mech / Civil / Other"}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Company Name & Drive Date */}
                                <div className="grid md:grid-cols-2 gap-5 pt-2 border-t border-gray-100">
                                    <div className="space-y-2">
                                        <Label htmlFor="companyName" className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                                            <Building2 className="h-4 w-4 text-blue-600" /> Company Name
                                            {isSimplifiedUnableToAttend
                                                ? <span className="text-red-500">*</span>
                                                : <span className="text-gray-400 text-xs font-normal ml-1">(if applicable)</span>}
                                        </Label>
                                        <Input
                                            id="companyName"
                                            value={companyName}
                                            onChange={e => { setCompanyName(e.target.value); if (errors.companyName) setErrors(p => ({ ...p, companyName: "" })) }}
                                            placeholder="e.g. TCS, Infosys, Wipro..."
                                        />
                                        {errors.companyName && <p className="text-xs text-red-500">{errors.companyName}</p>}
                                    </div>
                                    {isSimplifiedUnableToAttend && (
                                        <div className="space-y-2">
                                            <Label htmlFor="driveDate" className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                                                <Calendar className="h-4 w-4 text-blue-600" /> Drive Date <span className="text-red-500">*</span>
                                            </Label>
                                            <Input
                                                id="driveDate"
                                                type="date"
                                                value={driveDate}
                                                onChange={e => { setDriveDate(e.target.value); if (errors.driveDate) setErrors(p => ({ ...p, driveDate: "" })) }}
                                            />
                                            {errors.driveDate && <p className="text-xs text-red-500">{errors.driveDate}</p>}
                                        </div>
                                    )}
                                </div>

                                {/* Mandatory Reason for Request Textarea */}
                                <div className="space-y-2 pt-2 border-t border-gray-100">
                                    <div className="flex flex-col space-y-1">
                                        <Label htmlFor="reasonDetails" className="text-sm font-bold text-gray-900">
                                            Reason for Request <span className="text-red-500">*</span>
                                        </Label>
                                        <p className="text-xs text-gray-500 leading-relaxed">
                                            Please explain your request in detail so that the Placement Office can review and process it efficiently.
                                        </p>
                                    </div>
                                    <Textarea
                                        id="reasonDetails"
                                        value={reasonDetails}
                                        maxLength={1000}
                                        onChange={e => {
                                            setReasonDetails(e.target.value)
                                            if (errors.reasonDetails) setErrors(p => ({ ...p, reasonDetails: "" }))
                                        }}
                                        placeholder={getReasonPlaceholder(selectedReasonOption)}
                                        className={`min-h-[130px] text-sm p-3.5 transition-all ${errors.reasonDetails ? "border-red-500 focus:ring-red-500" : "border-gray-300 focus:border-blue-500"}`}
                                    />
                                    <div className="flex items-center justify-between text-xs pt-1">
                                        <span className="text-gray-500">Minimum 15 characters required.</span>
                                        <span className={cn("font-medium", reasonDetails.length > 1000 ? "text-red-500 font-bold" : reasonDetails.trim().length > 0 && reasonDetails.trim().length < 15 ? "text-amber-600" : "text-gray-400")}>
                                            {reasonDetails.length} / 1000 characters
                                        </span>
                                    </div>
                                    {errors.reasonDetails && <p className="text-xs text-red-500 font-medium mt-1">{errors.reasonDetails}</p>}
                                </div>

                                {/* Supporting Document (Optional) */}
                                <div className="space-y-2 pt-2 border-t border-gray-100">
                                    <Label className="text-sm font-semibold text-gray-800">
                                        Supporting Document <span className="text-gray-400 text-xs font-normal">(Optional)</span>
                                    </Label>
                                    <div className="border border-dashed border-gray-300 rounded-xl p-5 bg-gray-50/50 text-center hover:border-blue-400 hover:bg-blue-50/20 transition-all cursor-pointer">
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            onChange={e => { if (e.target.files?.[0]) setFile(e.target.files[0]) }}
                                            className="hidden"
                                            accept=".pdf,.png,.jpg,.jpeg"
                                        />
                                        {!file ? (
                                            <div className="space-y-1" onClick={() => fileInputRef.current?.click()}>
                                                <Upload className="h-6 w-6 text-blue-600 mx-auto mb-1" />
                                                <p className="text-xs text-gray-600"><span className="font-medium text-blue-600">Click to upload document</span> (PDF, PNG, JPG, JPEG max 10MB)</p>
                                            </div>
                                        ) : (
                                            <div className="flex items-center justify-between bg-white p-3 rounded-lg border border-gray-200">
                                                <div className="flex items-center gap-2 truncate"><FileText className="h-4 w-4 text-blue-600 flex-shrink-0" /><span className="text-xs font-medium text-gray-900 truncate">{file.name}</span></div>
                                                <Button type="button" variant="ghost" size="sm" onClick={() => setFile(null)} className="h-7 text-xs text-red-600"><X className="h-4 w-4" /></Button>
                                            </div>
                                        )}
                                    </div>
                                    {errors.file && <p className="text-xs text-red-500">{errors.file}</p>}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Action Buttons for Simplified Form */}
                        <div className="flex items-center justify-between pt-2 gap-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={resetForm}
                                disabled={isSubmitting || uploading}
                                className="flex items-center gap-2 border-gray-300 hover:bg-gray-100 text-gray-700 h-11 px-6 font-semibold"
                            >
                                Cancel
                            </Button>

                            <Button
                                type="submit"
                                disabled={isSubmitting || uploading}
                                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 h-11 px-8 font-bold text-white shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all ml-auto disabled:opacity-50"
                            >
                                {isSubmitting || uploading ? (
                                    <><Loader2 className="h-5 w-5 animate-spin" /><span>{uploadProgressStatus || "Submitting Request..."}</span></>
                                ) : (
                                    <><CheckCircle2 className="h-5 w-5" />Submit Request</>
                                )}
                            </Button>
                        </div>
                    </form>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">

                        {/* ── STEP 1: REASON FOR REQUEST ── */}
                        {currentStep === 1 && (
                            <Card className="shadow-md border-gray-200 animate-in fade-in duration-300">
                                <CardHeader className="bg-gradient-to-r from-white to-blue-50/30 border-b border-gray-100">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2.5 bg-blue-50 rounded-xl text-blue-600"><FileText className="h-6 w-6" /></div>
                                        <div>
                                            <CardTitle className="text-xl">What is your request?</CardTitle>
                                            <CardDescription>Select the placement or Superset-related issue you need assistance with.</CardDescription>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent className="pt-6 space-y-6">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {REASON_OPTIONS.map(opt => {
                                            const sel = selectedReasonOption === opt.id
                                            return (
                                                <div
                                                    key={opt.id}
                                                    onClick={() => { setSelectedReasonOption(opt.id); if (errors.reasonOption) setErrors(p => ({ ...p, reasonOption: "" })) }}
                                                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 flex flex-col justify-between space-y-2 group ${sel ? "border-blue-600 bg-blue-50/40 shadow-md ring-2 ring-blue-100 scale-[1.02]" : "border-gray-200 bg-white hover:border-blue-300 hover:bg-gray-50"}`}
                                                >
                                                    <div className="flex items-start justify-between">
                                                        <span className={`text-sm font-bold block ${sel ? "text-blue-900" : "text-gray-900"}`}>{opt.label}</span>
                                                        <div className={`h-5 w-5 rounded-full border flex items-center justify-center transition-colors ${sel ? "bg-blue-600 border-blue-600 text-white" : "border-gray-300 group-hover:border-blue-400"}`}>
                                                            {sel && <Check className="h-3 w-3 stroke-[3]" />}
                                                        </div>
                                                    </div>
                                                    <span className="text-xs text-gray-500 leading-snug">{opt.desc}</span>
                                                </div>
                                            )
                                        })}
                                    </div>
                                    {errors.reasonOption && <p className="text-xs text-red-500 font-medium">{errors.reasonOption}</p>}

                                    {/* Mandatory Reason for Request Textarea */}
                                    <div className="space-y-2 pt-2 border-t border-gray-100">
                                        <div className="flex flex-col space-y-1">
                                            <Label htmlFor="reasonDetails" className="text-sm font-bold text-gray-900">
                                                Reason for Request <span className="text-red-500">*</span>
                                            </Label>
                                            <p className="text-xs text-gray-500 leading-relaxed">
                                                Please explain your request in detail so that the Placement Office can review and process it efficiently.
                                            </p>
                                        </div>
                                        <Textarea
                                            id="reasonDetails"
                                            value={reasonDetails}
                                            maxLength={1000}
                                            onChange={e => {
                                                setReasonDetails(e.target.value)
                                                if (errors.reasonDetails) setErrors(p => ({ ...p, reasonDetails: "" }))
                                            }}
                                            placeholder={getReasonPlaceholder(selectedReasonOption)}
                                            className={`min-h-[130px] text-sm p-3.5 transition-all ${errors.reasonDetails ? "border-red-500 focus:ring-red-500" : "border-gray-300 focus:border-blue-500"}`}
                                        />
                                        <div className="flex items-center justify-between text-xs pt-1">
                                            <span className="text-gray-500">Minimum 20 characters required.</span>
                                            <span className={cn("font-medium", reasonDetails.length > 1000 ? "text-red-500 font-bold" : reasonDetails.trim().length > 0 && reasonDetails.trim().length < 20 ? "text-amber-600" : "text-gray-400")}>
                                                {reasonDetails.length} / 1000 characters
                                            </span>
                                        </div>
                                        {errors.reasonDetails && <p className="text-xs text-red-500 font-medium mt-1">{errors.reasonDetails}</p>}
                                    </div>

                                    {/* Supporting Document */}
                                    <div className="space-y-2 pt-2 border-t border-gray-100">
                                        <Label className="text-sm font-semibold text-gray-800">
                                            Supporting Document <span className="text-gray-400 text-xs font-normal">(Optional)</span>
                                        </Label>
                                        <div className="border border-dashed border-gray-300 rounded-xl p-5 bg-gray-50/50 text-center hover:border-blue-400 hover:bg-blue-50/20 transition-all cursor-pointer">
                                            <input
                                                type="file"
                                                ref={fileInputRef}
                                                onChange={e => { if (e.target.files?.[0]) setFile(e.target.files[0]) }}
                                                className="hidden"
                                                accept=".pdf,.png,.jpg,.jpeg"
                                            />
                                            {!file ? (
                                                <div className="space-y-1" onClick={() => fileInputRef.current?.click()}>
                                                    <Upload className="h-6 w-6 text-blue-600 mx-auto mb-1" />
                                                    <p className="text-xs text-gray-600"><span className="font-medium text-blue-600">Click to upload document</span> (PDF, PNG, JPG, JPEG max 10MB)</p>
                                                </div>
                                            ) : (
                                                <div className="flex items-center justify-between bg-white p-3 rounded-lg border border-gray-200">
                                                    <div className="flex items-center gap-2 truncate"><FileText className="h-4 w-4 text-blue-600 flex-shrink-0" /><span className="text-xs font-medium text-gray-900 truncate">{file.name}</span></div>
                                                    <Button type="button" variant="ghost" size="sm" onClick={() => setFile(null)} className="h-7 text-xs text-red-600"><X className="h-4 w-4" /></Button>
                                                </div>
                                            )}
                                        </div>
                                        {errors.file && <p className="text-xs text-red-500">{errors.file}</p>}
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* ── STEP 2: BASIC DETAILS ── */}
                        {currentStep === 2 && (
                            <Card className="shadow-md border-gray-200 animate-in fade-in duration-300">
                                <CardHeader className="bg-gradient-to-r from-white to-blue-50/30 border-b border-gray-100">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2.5 bg-blue-50 rounded-xl text-blue-600"><User className="h-6 w-6" /></div>
                                        <div>
                                            <CardTitle className="text-xl">Step 2: Basic Details & Category</CardTitle>
                                            <CardDescription>Verify your identity and choose your academic category.</CardDescription>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent className="pt-6 space-y-6">

                                    {/* Category Selection */}
                                    <div className="space-y-3 p-4 bg-gradient-to-r from-blue-50/70 to-indigo-50/70 rounded-2xl border border-blue-100">
                                        <Label className="text-sm font-bold text-gray-900 flex items-center gap-2">
                                            <Layers className="h-4 w-4 text-blue-600" />Student Category <span className="text-red-500">*</span>
                                        </Label>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                            {([
                                                { id: "IT", title: "IT", subtitle: "CS, IS, AI/ML, MCA & IT fields", icon: Laptop },
                                                { id: "Non-IT", title: "Non-IT", subtitle: "Management, Commerce, MBA", icon: Briefcase },
                                                { id: "Core", title: "Core", subtitle: "Civil, Mechanical, ECE, EEE", icon: Wrench }
                                            ] as { id: StudentCategory; title: string; subtitle: string; icon: typeof Laptop }[]).map(cat => {
                                                const Icon = cat.icon
                                                const sel = studentCategory === cat.id
                                                return (
                                                    <div
                                                        key={cat.id}
                                                        onClick={() => setStudentCategory(cat.id)}
                                                        className={`cursor-pointer p-4 rounded-xl border-2 transition-all duration-200 flex flex-col items-center text-center space-y-2 group ${sel ? "border-blue-600 bg-white shadow-md ring-2 ring-blue-100 scale-[1.02]" : "border-gray-200 bg-white hover:border-blue-300"}`}
                                                    >
                                                        <div className={`p-2.5 rounded-lg transition-colors ${sel ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 group-hover:bg-blue-100 group-hover:text-blue-600"}`}><Icon className="h-5 w-5" /></div>
                                                        <div>
                                                            <span className="font-bold text-sm text-gray-900 block">{cat.title}</span>
                                                            <span className="text-[11px] text-gray-500 leading-tight block mt-0.5">{cat.subtitle}</span>
                                                        </div>
                                                        {sel && <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600"><Check className="h-3 w-3" /> Selected</span>}
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-5">
                                        <div className="space-y-2">
                                            <Label htmlFor="name">Full Name <span className="text-red-500">*</span></Label>
                                            <Input id="name" name="name" value={formData.name} onChange={handleChange} placeholder="e.g. John Doe" />
                                            {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="usn">USN <span className="text-red-500">*</span></Label>
                                            <Input id="usn" name="usn" value={formData.usn} onChange={handleChange} placeholder="e.g. 1NH21CS001" className="uppercase" />
                                            {errors.usn && <p className="text-xs text-red-500">{errors.usn}</p>}
                                        </div>
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-5">
                                        <div className="space-y-2">
                                            <Label htmlFor="email">Email Address <span className="text-red-500">*</span></Label>
                                            <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} placeholder="john@example.com" />
                                            {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="phone">Phone Number <span className="text-red-500">*</span></Label>
                                            <Input id="phone" name="phone" type="tel" value={formData.phone} onChange={handleChange} placeholder="+91 9876543210" />
                                            {errors.phone && <p className="text-xs text-red-500">{errors.phone}</p>}
                                        </div>
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-5">
                                        <div className="space-y-2">
                                            <Label htmlFor="department">Department</Label>
                                            <select id="department" name="department" value={formData.department} onChange={handleChange} className="flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                                                <option value="Computer Science & Engineering">Computer Science & Engineering</option>
                                                <option value="Information Science & Engineering">Information Science & Engineering</option>
                                                <option value="Artificial Intelligence & Machine Learning">AI & Machine Learning</option>
                                                <option value="Master of Computer Applications (MCA)">MCA</option>
                                                <option value="Electronics & Communication Engineering">ECE</option>
                                                <option value="Electrical & Electronics Engineering">EEE</option>
                                                <option value="Mechanical Engineering">Mechanical Engineering</option>
                                                <option value="Civil Engineering">Civil Engineering</option>
                                                <option value="Master of Business Administration (MBA)">MBA</option>
                                                <option value="Other">Other</option>
                                            </select>
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="semester">Semester</Label>
                                            <select id="semester" name="semester" value={formData.semester} onChange={handleChange} className="flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                                                <option value="1st Semester">1st Semester</option>
                                                <option value="2nd Semester">2nd Semester</option>
                                                <option value="3rd Semester">3rd Semester</option>
                                                <option value="4th Semester">4th Semester</option>
                                                <option value="5th Semester">5th Semester</option>
                                                <option value="6th Semester">6th Semester</option>
                                                <option value="7th Semester">7th Semester</option>
                                                <option value="8th Semester">8th Semester</option>
                                            </select>
                                        </div>
                                    </div>

                                    {/* Company Name */}
                                    <div className="space-y-2">
                                        <Label htmlFor="step2CompanyName" className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                                            <Building2 className="h-4 w-4 text-blue-600" />
                                            Company Name <span className="text-red-500">*</span>
                                        </Label>
                                        <Input
                                            id="step2CompanyName"
                                            value={companyName}
                                            onChange={e => { setCompanyName(e.target.value); if (errors.companyName) setErrors(p => ({ ...p, companyName: "" })) }}
                                            placeholder="e.g. TCS, Infosys, Wipro..."
                                            className={errors.companyName ? "border-red-500 focus:ring-red-500" : ""}
                                        />
                                        {errors.companyName && <p className="text-xs text-red-500">{errors.companyName}</p>}
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* ── STEP 3: TECHNICAL PROFILE / SKILLS ── */}
                        {currentStep === 3 && (
                            <div className="space-y-6 animate-in fade-in duration-300">
                                {isITCategory && (
                                    <Card className="shadow-md border-gray-200">
                                        <CardHeader className="bg-gradient-to-r from-white to-blue-50/30 border-b border-gray-100 flex flex-row items-center gap-3 space-y-0">
                                            <div className="p-2.5 bg-blue-50 rounded-xl text-blue-600"><Github className="h-6 w-6" /></div>
                                            <div>
                                                <CardTitle className="text-xl">Step 3: Technical Profile</CardTitle>
                                                <CardDescription>GitHub, Coding Profile & Technical Skills for IT Category.</CardDescription>
                                            </div>
                                        </CardHeader>
                                        <CardContent className="pt-6 space-y-6">
                                            <div className="grid md:grid-cols-2 gap-5">
                                                <div className="space-y-2">
                                                    <Label htmlFor="githubUrl">GitHub Profile URL <span className="text-red-500">*</span></Label>
                                                    <Input id="githubUrl" type="url" value={githubUrl} onChange={e => { setGithubUrl(e.target.value); setErrors(p => ({ ...p, githubUrl: "" })) }} placeholder="https://github.com/your-username" />
                                                    {errors.githubUrl && <p className="text-xs text-red-500">{errors.githubUrl}</p>}
                                                </div>
                                                <div className="space-y-2">
                                                    <Label>Upload GitHub Screenshot <span className="text-gray-400 text-xs font-normal">(Optional)</span></Label>
                                                    <Button type="button" variant="outline" onClick={() => githubScreenshotRef.current?.click()} className="w-full justify-start text-xs border-dashed text-gray-600">
                                                        <Upload className="h-4 w-4 mr-2 text-blue-600" />
                                                        {githubScreenshot ? githubScreenshot.name : "Choose screenshot file"}
                                                    </Button>
                                                    <input type="file" ref={githubScreenshotRef} onChange={e => { if (e.target.files?.[0]) setGithubScreenshot(e.target.files[0]) }} className="hidden" accept=".png,.jpg,.jpeg,.pdf" />
                                                    {errors.githubScreenshot && <p className="text-xs text-red-500">{errors.githubScreenshot}</p>}
                                                </div>
                                            </div>

                                            <div className="grid md:grid-cols-2 gap-5">
                                                <div className="space-y-2">
                                                    <Label>Coding Platform <span className="text-red-500">*</span></Label>
                                                    <select value={codingPlatform} onChange={e => setCodingPlatform(e.target.value)} className="flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none">
                                                        {CODING_PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
                                                    </select>
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="codingProfileUrl">Coding Profile URL <span className="text-red-500">*</span></Label>
                                                    <Input id="codingProfileUrl" type="url" value={codingProfileUrl} onChange={e => { setCodingProfileUrl(e.target.value); setErrors(p => ({ ...p, codingProfileUrl: "" })) }} placeholder={`https://${codingPlatform.toLowerCase().replace(/\s+/g, "")}.com/profile`} />
                                                    {errors.codingProfileUrl && <p className="text-xs text-red-500">{errors.codingProfileUrl}</p>}
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <Label>Upload Coding Screenshot <span className="text-gray-400 text-xs font-normal">(Optional)</span></Label>
                                                <Button type="button" variant="outline" onClick={() => codingScreenshotRef.current?.click()} className="w-full justify-start text-xs border-dashed text-gray-600">
                                                    <Upload className="h-4 w-4 mr-2 text-blue-600" />
                                                    {codingScreenshot ? codingScreenshot.name : "Choose coding profile screenshot"}
                                                </Button>
                                                <input type="file" ref={codingScreenshotRef} onChange={e => { if (e.target.files?.[0]) setCodingScreenshot(e.target.files[0]) }} className="hidden" accept=".png,.jpg,.jpeg,.pdf" />
                                                {errors.codingScreenshot && <p className="text-xs text-red-500">{errors.codingScreenshot}</p>}
                                            </div>

                                            <div className="space-y-2 pt-2 border-t border-gray-100">
                                                <Label htmlFor="codingPlan" className="text-sm font-bold text-gray-900">3-Month Coding Preparation Plan <span className="text-red-500">*</span></Label>
                                                <p className="text-xs text-gray-600 bg-blue-50/60 p-3 rounded-lg border border-blue-100">Outline day-wise, week-wise, and month-wise target problem schedules.</p>
                                                <Textarea id="codingPlan" value={codingPlan} onChange={e => { setCodingPlan(e.target.value); setErrors(p => ({ ...p, codingPlan: "" })) }} placeholder="e.g. Month 1: 40 LeetCode problems (Week 1: Arrays, Week 2: Linked Lists...)" className="h-28 text-sm" />
                                                {errors.codingPlan && <p className="text-xs text-red-500 font-medium">{errors.codingPlan}</p>}
                                            </div>
                                        </CardContent>
                                    </Card>
                                )}

                                {/* Technical Skills Card */}
                                <Card className="shadow-md border-gray-200">
                                    <CardHeader className="bg-gradient-to-r from-white to-amber-50/30 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 space-y-0">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2.5 bg-amber-50 rounded-xl text-amber-600"><Award className="h-6 w-6" /></div>
                                            <div>
                                                <CardTitle className="text-xl">
                                                    {CATEGORY_SKILLS_DATA[studentCategory]?.title || "Technical Skills"} <span className="text-red-500">*</span>
                                                </CardTitle>
                                                <CardDescription>Select predefined skills or enter custom skills for {studentCategory} category with self proficiency rating (1–5 Stars).</CardDescription>
                                            </div>
                                        </div>
                                        <Button type="button" onClick={addSkill} variant="outline" size="sm" className="flex items-center gap-1.5 border-blue-200 text-blue-600 hover:bg-blue-50 self-start sm:self-auto">
                                            <Plus className="h-4 w-4" /> Add Custom Skill
                                        </Button>
                                    </CardHeader>
                                    <CardContent className="pt-6 space-y-6">
                                        {/* Predefined Category Skills Quick Selector */}
                                        <div className="space-y-3 p-4 bg-amber-50/40 rounded-xl border border-amber-100/80">
                                            <Label className="text-xs font-bold text-amber-900 uppercase tracking-wider block">
                                                Recommended {studentCategory} Skills (Click to add)
                                            </Label>
                                            <div className="space-y-3">
                                                {CATEGORY_SKILLS_DATA[studentCategory]?.groups.map(group => (
                                                    <div key={group.groupName} className="space-y-1.5">
                                                        <span className="text-[11px] font-semibold text-gray-500 block">{group.groupName}</span>
                                                        <div className="flex flex-wrap gap-1.5">
                                                            {group.skills.map(skName => {
                                                                const isAdded = skills.some(s => s.name.toLowerCase() === skName.toLowerCase())
                                                                return (
                                                                    <button
                                                                        key={skName}
                                                                        type="button"
                                                                        onClick={() => addPredefinedSkill(skName, group.groupName)}
                                                                        disabled={isAdded}
                                                                        className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all flex items-center gap-1 border ${isAdded
                                                                            ? "bg-emerald-50 text-emerald-700 border-emerald-200 opacity-80 cursor-default"
                                                                            : "bg-white text-gray-700 border-gray-200 hover:border-amber-300 hover:bg-amber-50 shadow-xs cursor-pointer"
                                                                            }`}
                                                                    >
                                                                        {isAdded ? <Check className="h-3 w-3 text-emerald-600 stroke-[3]" /> : <Plus className="h-3 w-3 text-amber-600" />}
                                                                        <span>{skName}</span>
                                                                    </button>
                                                                )
                                                            })}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Selected Skills List */}
                                        <div className="space-y-4">
                                            <Label className="text-xs font-bold text-gray-700 block">Your Added Skills & Self Ratings <span className="text-red-500">*</span></Label>
                                            {skills.map(skill => (
                                                <div key={skill.id} className="p-4 bg-gray-50/90 rounded-xl border border-gray-200 space-y-3 animate-in fade-in">
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                        <div className="space-y-1">
                                                            <Label className="text-xs text-gray-500 font-semibold">Skill Name <span className="text-red-500">*</span></Label>
                                                            <Input value={skill.name} onChange={e => updateSkill(skill.id, "name", e.target.value)} placeholder="e.g. Python, AutoCAD, MS Excel..." />
                                                        </div>
                                                        <div className="space-y-1">
                                                            <Label className="text-xs text-gray-500 font-semibold">Category / Domain <span className="text-gray-400 font-normal">(Optional)</span></Label>
                                                            <Input value={skill.category || ""} onChange={e => updateSkill(skill.id, "category", e.target.value)} placeholder="e.g. Software, Mechanical, Business..." />
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center justify-between pt-1">
                                                        <div className="space-y-1">
                                                            <Label className="text-xs text-gray-500 font-semibold block">Proficiency Rating (1–5 Stars) <span className="text-red-500">*</span></Label>
                                                            <div className="flex items-center gap-1">
                                                                {[1, 2, 3, 4, 5].map(star => (
                                                                    <button key={star} type="button" onClick={() => updateSkill(skill.id, "rating", star)} className="p-1 hover:scale-125 transition-transform focus:outline-none">
                                                                        <Star className={`h-5 w-5 ${star <= skill.rating ? "fill-amber-400 text-amber-400" : "text-gray-300"}`} />
                                                                    </button>
                                                                ))}
                                                                <span className="text-xs font-bold ml-2">{skill.rating > 0 ? <span className="text-gray-700">{skill.rating} / 5 Stars</span> : <span className="text-amber-600 font-medium text-[11px]">(Click stars to rate)</span>}</span>
                                                            </div>
                                                        </div>
                                                        <Button type="button" variant="ghost" size="sm" onClick={() => removeSkill(skill.id)} className="text-gray-400 hover:text-red-600 hover:bg-red-50">
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                        {errors.skills && <p className="text-xs text-red-500 font-medium">{errors.skills}</p>}
                                    </CardContent>
                                </Card>
                            </div>
                        )}

                        {/* ── STEP 4: RESUME & COMMITMENT ── */}
                        {currentStep === 4 && (
                            <div className="space-y-6 animate-in fade-in duration-300">
                                {/* Resume Upload */}
                                <Card className="shadow-md border-gray-200">
                                    <CardHeader className="bg-gradient-to-r from-white to-emerald-50/30 border-b border-gray-100 flex flex-row items-center gap-3 space-y-0">
                                        <div className="p-2.5 bg-emerald-50 rounded-xl text-emerald-600"><FileText className="h-6 w-6" /></div>
                                        <div>
                                            <CardTitle className="text-xl">Upload Latest Resume <span className="text-red-500">*</span></CardTitle>
                                            <CardDescription>Accepts PDF, DOC, DOCX files up to 10MB.</CardDescription>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="pt-6">
                                        <div className="border border-dashed border-gray-300 rounded-2xl p-6 bg-gray-50/50 text-center hover:border-emerald-400 hover:bg-emerald-50/20 transition-all cursor-pointer">
                                            <input type="file" ref={resumeInputRef} onChange={e => { if (e.target.files?.[0]) { setResumeFile(e.target.files[0]); setErrors(p => ({ ...p, resumeFile: "" })) } }} className="hidden" accept=".pdf,.doc,.docx" />
                                            {!resumeFile ? (
                                                <div className="space-y-2" onClick={() => resumeInputRef.current?.click()}>
                                                    <div className="h-12 w-12 rounded-full bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center"><Upload className="h-6 w-6" /></div>
                                                    <p className="text-sm font-semibold text-gray-800"><span className="text-emerald-600">Click to upload resume</span> or drag & drop</p>
                                                    <p className="text-xs text-gray-500">PDF, DOC, DOCX up to 10MB</p>
                                                </div>
                                            ) : (
                                                <div className="flex items-center justify-between bg-white p-3.5 rounded-xl border border-gray-200">
                                                    <div className="flex items-center gap-3 truncate">
                                                        <FileText className="h-6 w-6 text-emerald-600 flex-shrink-0" />
                                                        <div className="text-left"><p className="text-sm font-semibold text-gray-900 truncate">{resumeFile.name}</p><p className="text-xs text-gray-500 font-normal">{(resumeFile.size / 1048576).toFixed(2)} MB</p></div>
                                                    </div>
                                                    <Button type="button" variant="ghost" size="sm" onClick={() => setResumeFile(null)} className="hover:bg-red-50 text-red-600"><X className="h-4 w-4" /></Button>
                                                </div>
                                            )}
                                        </div>
                                        {errors.resumeFile && <p className="text-xs text-red-500 mt-2 font-medium">{errors.resumeFile}</p>}
                                    </CardContent>
                                </Card>

                                {/* Placement Commitment */}
                                <Card className="shadow-md border-gray-200">
                                    <CardHeader className="bg-gradient-to-r from-white to-purple-50/30 border-b border-gray-100 flex flex-row items-center gap-3 space-y-0">
                                        <div className="p-2.5 bg-purple-50 rounded-xl text-purple-600"><ShieldCheck className="h-6 w-6" /></div>
                                        <div>
                                            <CardTitle className="text-xl">Placement Commitment Statement <span className="text-red-500">*</span></CardTitle>
                                            <CardDescription>Institutional commitment for placement tracking.</CardDescription>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="pt-6 space-y-2">
                                        <Label htmlFor="placementCommitment" className="text-sm font-bold text-gray-900">Your Placement Strategy Statement <span className="text-red-500">*</span></Label>
                                        <p className="text-xs text-gray-600 bg-purple-50/60 p-3 rounded-lg border border-purple-100">Summarize your preparation strategy, daily routine, and dedication toward securing placement.</p>
                                        <Textarea id="placementCommitment" value={placementCommitment} onChange={e => { setPlacementCommitment(e.target.value); setErrors(p => ({ ...p, placementCommitment: "" })) }} placeholder="Write your commitment here outlining your preparation strategy and daily routine..." className="h-32 text-sm" />
                                        {errors.placementCommitment && <p className="text-xs text-red-500 font-medium">{errors.placementCommitment}</p>}
                                    </CardContent>
                                </Card>
                            </div>
                        )}

                        {/* ── STEP 5: REVIEW & SUBMIT ── */}
                        {currentStep === 5 && (
                            <div className="space-y-6 animate-in fade-in duration-300">
                                <Card className="shadow-md border-gray-200">
                                    <CardHeader className="bg-gradient-to-r from-white to-blue-50/40 border-b border-gray-100 flex flex-row items-center gap-3 space-y-0">
                                        <div className="p-2.5 bg-blue-50 rounded-xl text-blue-600"><CheckCircle2 className="h-6 w-6" /></div>
                                        <div>
                                            <CardTitle className="text-xl">Step 5: Review & Final Confirmation</CardTitle>
                                            <CardDescription>Review all details carefully before submitting your request.</CardDescription>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="pt-6 space-y-6">

                                        {/* Detailed Review Table */}
                                        <div className="space-y-4">
                                            <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-2">
                                                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">Request Type & Reason</span>
                                                <p className="text-sm font-semibold text-gray-900">{selectedReasonOption}</p>
                                                {isFullFormDriveRelated && companyName && (
                                                    <p className="text-xs text-gray-700 flex items-center gap-1.5">
                                                        <Building2 className="h-3.5 w-3.5 text-blue-500 flex-shrink-0" />
                                                        <span className="font-semibold">Company:</span> {companyName}
                                                    </p>
                                                )}
                                                {reasonDetails && <p className="text-xs text-gray-700 bg-white p-3 rounded-lg border border-gray-200 mt-1 whitespace-pre-wrap">{reasonDetails}</p>}
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-blue-50/30 rounded-xl border border-blue-100 text-xs">
                                                <div><span className="text-gray-500 font-medium block">Full Name:</span><span className="font-bold text-gray-900 text-sm">{formData.name}</span></div>
                                                <div><span className="text-gray-500 font-medium block">USN:</span><span className="font-bold text-blue-700 text-sm uppercase">{formData.usn}</span></div>
                                                <div><span className="text-gray-500 font-medium block">Email:</span><span className="font-medium text-gray-900">{formData.email}</span></div>
                                                <div><span className="text-gray-500 font-medium block">Phone:</span><span className="font-medium text-gray-900">{formData.phone}</span></div>
                                                <div><span className="text-gray-500 font-medium block">Department:</span><span className="font-medium text-gray-900">{formData.department} ({formData.semester})</span></div>
                                                <div><span className="text-gray-500 font-medium block">Category:</span><span className="font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded">{studentCategory}</span></div>
                                            </div>

                                            {isITCategory && (
                                                <div className="p-4 bg-indigo-50/30 rounded-xl border border-indigo-100 text-xs space-y-2">
                                                    <span className="font-bold text-indigo-900 uppercase block">GitHub & Coding Platform</span>
                                                    <p><strong>GitHub URL:</strong> {githubUrl}</p>
                                                    <p><strong>Coding Platform:</strong> {codingPlatform} ({codingProfileUrl})</p>
                                                    {codingPlan && <p><strong>Plan:</strong> {codingPlan}</p>}
                                                </div>
                                            )}

                                            <div className="p-4 bg-amber-50/30 rounded-xl border border-amber-100 text-xs space-y-2">
                                                <span className="font-bold text-amber-900 uppercase block">Technical Skills ({skills.filter(s => s.name.trim()).length})</span>
                                                <div className="flex flex-wrap gap-2">
                                                    {skills.filter(s => s.name.trim()).map((s, i) => (
                                                        <span key={i} className="bg-white border border-amber-200 px-2.5 py-1 rounded-md font-semibold text-gray-800 flex items-center gap-1">
                                                            {s.name} <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {s.rating}/5
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="p-4 bg-emerald-50/30 rounded-xl border border-emerald-100 text-xs space-y-1">
                                                <span className="font-bold text-emerald-900 uppercase block">Uploaded Resume</span>
                                                <p className="font-medium text-gray-900">{resumeFile?.name} ({(resumeFile ? resumeFile.size / 1048576 : 0).toFixed(2)} MB)</p>
                                            </div>
                                        </div>

                                        {/* Declaration Checkbox */}
                                        <div className="pt-2 border-t border-gray-100">
                                            <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl border border-gray-200 cursor-pointer" onClick={() => { setIsDeclared(!isDeclared); if (errors.declaration) setErrors(p => ({ ...p, declaration: "" })) }}>
                                                <input type="checkbox" id="declaration" checked={isDeclared} onChange={e => setIsDeclared(e.target.checked)} className="mt-1 h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer" />
                                                <Label htmlFor="declaration" className="text-sm font-semibold text-gray-900 cursor-pointer leading-relaxed">
                                                    I confirm that all provided information is authentic and correct. I accept that false details may lead to placement disqualification. <span className="text-red-500">*</span>
                                                </Label>
                                            </div>
                                            {errors.declaration && <p className="text-xs text-red-500 mt-2 font-medium">{errors.declaration}</p>}
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        )}

                        {/* Navigation Buttons */}
                        <div className="flex items-center justify-between pt-4 gap-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleBack}
                                disabled={currentStep === 1 || isSubmitting || uploading}
                                className="flex items-center gap-2 border-gray-300 hover:bg-gray-100 text-gray-700 h-11 px-5 disabled:opacity-40"
                            >
                                <ArrowLeft className="h-4 w-4" /> Previous
                            </Button>

                            {currentStep < steps.length ? (
                                <Button
                                    type="button"
                                    onClick={handleNext}
                                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 h-11 px-6 font-semibold text-white shadow-md hover:scale-[1.01] active:scale-[0.99] transition-all ml-auto"
                                >
                                    Next Step <ArrowRight className="h-4 w-4" />
                                </Button>
                            ) : (
                                <Button
                                    type="submit"
                                    disabled={isSubmitting || uploading || !isDeclared}
                                    className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 h-11 px-8 font-bold text-white shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all ml-auto disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isSubmitting || uploading ? (
                                        <><Loader2 className="h-5 w-5 animate-spin" /><span>{uploadProgressStatus || "Submitting Request..."}</span></>
                                    ) : (
                                        <><CheckCircle2 className="h-5 w-5" />Submit Request & Profile</>
                                    )}
                                </Button>
                            )}
                        </div>
                    </form>
                )}
            </div>
        </div>
    )
}
