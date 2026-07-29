"use client"

import { useState, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
    Upload,
    X,
    CheckCircle2,
    Loader2,
    FileText,
    Github,
    Code2,
    Award,
    Star,
    Plus,
    Trash2,
    ShieldCheck,
    AlertCircle,
    FileCheck,
    ArrowRight,
    ArrowLeft,
    Check,
    User
} from "lucide-react"
import Image from "next/image"

interface SkillItem {
    id: string
    name: string
    rating: number
}

const CODING_PLATFORMS = [
    "LeetCode",
    "HackerRank",
    "CodeChef",
    "Codeforces",
    "GeeksforGeeks",
    "HackerEarth",
    "Coding Ninjas",
    "Other"
]

const STEPS = [
    { id: 1, name: "Basic Info", icon: User },
    { id: 2, name: "GitHub", icon: Github },
    { id: 3, name: "Coding", icon: Code2 },
    { id: 4, name: "Skills", icon: Award },
    { id: 5, name: "Resume & Submit", icon: ShieldCheck }
]

export default function StudentDashboard() {
    // Current Wizard Step (1 to 5)
    const [currentStep, setCurrentStep] = useState(1)

    // Existing fields
    const [formData, setFormData] = useState({
        name: "",
        usn: "",
        email: "",
        phone: "",
        reason: ""
    })
    const [file, setFile] = useState<File | null>(null)

    // New Fields
    const [githubUrl, setGithubUrl] = useState("")
    const [githubScreenshot, setGithubScreenshot] = useState<File | null>(null)

    const [codingPlatform, setCodingPlatform] = useState("LeetCode")
    const [codingProfileUrl, setCodingProfileUrl] = useState("")
    const [codingScreenshot, setCodingScreenshot] = useState<File | null>(null)

    const [skills, setSkills] = useState<SkillItem[]>([
        { id: "1", name: "", rating: 0 }
    ])

    // Mandatory Preparation & Commitment Fields
    const [codingPlan, setCodingPlan] = useState("")
    const [placementCommitment, setPlacementCommitment] = useState("")

    const [resumeFile, setResumeFile] = useState<File | null>(null)
    const [isDeclared, setIsDeclared] = useState(false)

    // UI state
    const [errors, setErrors] = useState<Record<string, string>>({})
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [uploading, setUploading] = useState(false)
    const [uploadProgressStatus, setUploadProgressStatus] = useState("")
    const [showSuccess, setShowSuccess] = useState(false)
    const [isBlocked, setIsBlocked] = useState(false)
    const [blockInfo, setBlockInfo] = useState<{ blocked_until: string } | null>(null)

    // File input refs
    const fileInputRef = useRef<HTMLInputElement>(null)
    const githubScreenshotRef = useRef<HTMLInputElement>(null)
    const codingScreenshotRef = useRef<HTMLInputElement>(null)
    const resumeInputRef = useRef<HTMLInputElement>(null)

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target
        const newData = { ...formData, [name]: value }
        setFormData(newData)

        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: "" }))
        }

        // Check if student is blocked when USN or email changes
        if ((name === 'usn' || name === 'email') && (newData.usn || newData.email)) {
            checkBlockStatus(newData.usn, newData.email)
        }
    }

    const checkBlockStatus = async (usn: string, email: string) => {
        if (!usn && !email) return

        try {
            const response = await fetch('/api/students/check-block', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ usn, email })
            })
            const data = await response.json()

            if (data.success && data.blocked) {
                setIsBlocked(true)
                setBlockInfo(data.data)
            } else {
                setIsBlocked(false)
                setBlockInfo(null)
            }
        } catch (error) {
            console.error('Error checking block status:', error)
        }
    }

    // Skills handler
    const addSkill = () => {
        setSkills(prev => [...prev, { id: Date.now().toString(), name: "", rating: 0 }])
        if (errors.skills) {
            setErrors(prev => ({ ...prev, skills: "" }))
        }
    }

    const removeSkill = (id: string) => {
        if (skills.length === 1) {
            setSkills([{ id: Date.now().toString(), name: "", rating: 0 }])
        } else {
            setSkills(prev => prev.filter(s => s.id !== id))
        }
    }

    const updateSkillName = (id: string, name: string) => {
        setSkills(prev => prev.map(s => s.id === id ? { ...s, name } : s))
        if (errors.skills) {
            setErrors(prev => ({ ...prev, skills: "" }))
        }
    }

    const updateSkillRating = (id: string, rating: number) => {
        setSkills(prev => prev.map(s => s.id === id ? { ...s, rating } : s))
        if (errors.skills) {
            setErrors(prev => ({ ...prev, skills: "" }))
        }
    }

    // Helper for file validations
    const validateFile = (fileToValidate: File | null, allowedTypes: string[], maxSizeMB: number = 10, isRequired: boolean = false): string | null => {
        if (!fileToValidate) {
            return isRequired ? "File is required." : null
        }
        const fileExt = fileToValidate.name.split('.').pop()?.toLowerCase() || ""
        const isAllowedExt = allowedTypes.some(ext => ext.replace('.', '').toLowerCase() === fileExt)
        const isAllowedType = allowedTypes.includes(fileToValidate.type) || isAllowedExt

        if (!isAllowedType) {
            return `Invalid file format (${fileToValidate.name}). Allowed: ${allowedTypes.join(", ")}`
        }
        if (fileToValidate.size > maxSizeMB * 1024 * 1024) {
            return `File size exceeds ${maxSizeMB}MB limit.`
        }
        return null
    }

    // Per Step Validation Logic
    const validateStep = (step: number): boolean => {
        const stepErrors: Record<string, string> = {}

        if (step === 1) {
            if (!formData.name.trim()) stepErrors.name = "Full Name is required."
            if (!formData.usn.trim()) stepErrors.usn = "USN is required."

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
            if (!formData.email.trim()) {
                stepErrors.email = "Email Address is required."
            } else if (!emailRegex.test(formData.email.trim())) {
                stepErrors.email = "Please enter a valid email address."
            }

            const phoneRegex = /^[0-9+\s\-()]{7,15}$/
            if (!formData.phone.trim()) {
                stepErrors.phone = "Phone Number is required."
            } else if (!phoneRegex.test(formData.phone.trim())) {
                stepErrors.phone = "Please enter a valid phone number."
            }

            if (!formData.reason.trim()) stepErrors.reason = "Reason for request is required."
            if (file && file.size > 10 * 1024 * 1024) {
                stepErrors.file = "Supporting document size exceeds 10MB limit."
            }
        }

        if (step === 2) {
            if (!githubUrl.trim()) {
                stepErrors.githubUrl = "GitHub Profile URL is required."
            } else if (!githubUrl.trim().toLowerCase().startsWith("https://github.com/")) {
                stepErrors.githubUrl = "GitHub URL must begin with https://github.com/"
            }

            const ghErr = validateFile(githubScreenshot, [".png", ".jpg", ".jpeg", ".pdf", "image/png", "image/jpeg", "application/pdf"], 10, false)
            if (ghErr) stepErrors.githubScreenshot = ghErr
        }

        if (step === 3) {
            if (!codingProfileUrl.trim()) {
                stepErrors.codingProfileUrl = "Coding Profile URL is required."
            }

            if (!codingPlan.trim()) {
                stepErrors.codingPlan = "Coding Preparation Plan (day-wise, week-wise, and month-wise) is mandatory."
            }

            const codeErr = validateFile(codingScreenshot, [".png", ".jpg", ".jpeg", ".pdf", "image/png", "image/jpeg", "application/pdf"], 10, false)
            if (codeErr) stepErrors.codingScreenshot = codeErr
        }

        if (step === 4) {
            const validSkills = skills.filter(s => s.name.trim().length > 0)
            if (validSkills.length === 0) {
                stepErrors.skills = "At least one technical skill is required."
            } else {
                const unratedSkill = validSkills.find(s => s.rating < 1 || s.rating > 5)
                if (unratedSkill) {
                    stepErrors.skills = "Every added skill must have a star rating (1–5 Stars)."
                }
            }
        }

        if (step === 5) {
            const resumeErr = validateFile(resumeFile, [".pdf", ".doc", ".docx", "application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"], 10, true)
            if (resumeErr) stepErrors.resumeFile = resumeErr

            if (!placementCommitment.trim()) {
                stepErrors.placementCommitment = "Placement Commitment statement (150–200 words) is mandatory."
            }

            if (!isDeclared) {
                stepErrors.declaration = "You must confirm that all provided information is accurate."
            }
        }

        setErrors(stepErrors)
        return Object.keys(stepErrors).length === 0
    }

    const handleNext = () => {
        if (validateStep(currentStep)) {
            setCurrentStep(prev => Math.min(prev + 1, 5))
            window.scrollTo({ top: 0, behavior: 'smooth' })
        }
    }

    const handleBack = () => {
        setErrors({})
        setCurrentStep(prev => Math.max(prev - 1, 1))
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    const uploadSingleFile = async (fileToUpload: File, label: string): Promise<string> => {
        setUploadProgressStatus(`Uploading ${label}...`)
        const uploadFormData = new FormData()
        uploadFormData.append('file', fileToUpload)
        uploadFormData.append('uploadedBy', formData.usn || formData.name || 'Student')

        const res = await fetch('/api/upload', {
            method: 'POST',
            body: uploadFormData
        })
        const data = await res.json()
        if (!res.ok) {
            throw new Error(data.error || `Failed to upload ${label}`)
        }
        return data.fileId || ""
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        // Validate all steps before submitting
        for (let step = 1; step <= 5; step++) {
            if (!validateStep(step)) {
                setCurrentStep(step)
                return
            }
        }

        setIsSubmitting(true)

        try {
            setUploading(true)

            let fileId = ""
            if (file) {
                fileId = await uploadSingleFile(file, "supporting document")
            }

            let ghScreenshotId = ""
            if (githubScreenshot) {
                ghScreenshotId = await uploadSingleFile(githubScreenshot, "GitHub screenshot")
            }

            let cpScreenshotId = ""
            if (codingScreenshot) {
                cpScreenshotId = await uploadSingleFile(codingScreenshot, "Coding profile screenshot")
            }

            let resId = ""
            if (resumeFile) {
                resId = await uploadSingleFile(resumeFile, "resume")
            }

            setUploadProgressStatus("Submitting request...")

            const formattedSkills = skills
                .filter(s => s.name.trim().length > 0)
                .map(s => ({ name: s.name.trim(), rating: s.rating }))

            const payload = {
                ...formData,
                fileUrl: fileId,
                githubUrl: githubUrl.trim(),
                githubScreenshotId: ghScreenshotId,
                codingPlatform,
                codingProfileUrl: codingProfileUrl.trim(),
                codingScreenshotId: cpScreenshotId,
                skills: formattedSkills,
                resumeId: resId,
                codingPlan: codingPlan.trim(),
                placementCommitment: placementCommitment.trim(),
                isDeclared
            }

            const response = await fetch('/api/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            })

            if (response.ok) {
                setShowSuccess(true)
                // Reset form state
                setFormData({ name: "", usn: "", email: "", phone: "", reason: "" })
                setFile(null)
                setGithubUrl("")
                setGithubScreenshot(null)
                setCodingPlatform("LeetCode")
                setCodingProfileUrl("")
                setCodingScreenshot(null)
                setSkills([{ id: "1", name: "", rating: 0 }])
                setResumeFile(null)
                setCodingPlan("")
                setPlacementCommitment("")
                setIsDeclared(false)
                setCurrentStep(1)
                setErrors({})
            } else {
                const errData = await response.json()
                setErrors({ submit: errData.error || "Failed to submit request. Please try again." })
            }
        } catch (error: any) {
            console.error(error)
            setErrors({ submit: error.message || "An unexpected error occurred during submission." })
        } finally {
            setIsSubmitting(false)
            setUploading(false)
            setUploadProgressStatus("")
        }
    }

    if (showSuccess) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4 animate-in fade-in duration-500">
                <Card className="max-w-md w-full text-center p-8 shadow-lg hover:shadow-xl transition-shadow">
                    <div className="mb-6 flex justify-center animate-in zoom-in duration-500">
                        <div className="h-16 w-16 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 animate-in scale-in duration-500">
                            <CheckCircle2 className="h-8 w-8" />
                        </div>
                    </div>
                    <h2 className="text-2xl font-semibold text-gray-900 mb-2">Request & Profile Submitted</h2>
                    <p className="text-gray-600 mb-8">Your request and updated student profile details have been successfully submitted to the admin team.</p>
                    <Button
                        onClick={() => {
                            setShowSuccess(false)
                            setCurrentStep(1)
                        }}
                        className="w-full bg-blue-600 hover:bg-blue-700 hover:scale-105 active:scale-95 transition-transform"
                    >
                        Submit Another Request
                    </Button>
                </Card>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50 py-10 px-4">
            <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
                {/* LOGO & TITLE HEADER */}
                <div className="text-center">
                    <div className="flex justify-center">
                        <Image src="/nhce_25_1.png" alt="Logo" width={400} height={400} className="" priority />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900">Superset Access & Student Profile Form</h1>
                    <p className="text-gray-600 mt-2">Complete the multi-step form to update your student profile and submit your request</p>
                </div>

                {/* STEP PROGRESS BAR */}
                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                    <div className="flex items-center justify-between">
                        {STEPS.map((step) => {
                            const IconComponent = step.icon
                            const isCompleted = currentStep > step.id
                            const isActive = currentStep === step.id

                            return (
                                <div
                                    key={step.id}
                                    className="flex flex-col items-center cursor-pointer group flex-1"
                                    onClick={() => {
                                        if (step.id < currentStep) {
                                            setCurrentStep(step.id)
                                        }
                                    }}
                                >
                                    <div className={`h-10 w-10 rounded-full flex items-center justify-center font-semibold text-sm transition-all ${isCompleted
                                        ? "bg-emerald-600 text-white shadow-sm"
                                        : isActive
                                            ? "bg-blue-600 text-white ring-4 ring-blue-100 shadow-sm"
                                            : "bg-gray-100 text-gray-400 group-hover:bg-gray-200"
                                        }`}>
                                        {isCompleted ? <Check className="h-5 w-5" /> : <IconComponent className="h-5 w-5" />}
                                    </div>
                                    <span className={`text-xs font-medium mt-2 hidden sm:block ${isActive ? "text-blue-600 font-bold" : isCompleted ? "text-emerald-700" : "text-gray-400"
                                        }`}>
                                        {step.name}
                                    </span>
                                </div>
                            )
                        })}
                    </div>

                    {/* Visual Progress Bar */}
                    <div className="w-full bg-gray-100 h-1.5 rounded-full mt-4 overflow-hidden">
                        <div
                            className="bg-blue-600 h-full transition-all duration-500 ease-out"
                            style={{ width: `${((currentStep - 1) / (STEPS.length - 1)) * 100}%` }}
                        />
                    </div>
                    <div className="flex justify-between items-center text-xs text-gray-500 mt-2 px-1">
                        <span>Step {currentStep} of {STEPS.length}: <strong className="text-gray-800">{STEPS[currentStep - 1].name}</strong></span>
                        <span>{Math.round(((currentStep) / STEPS.length) * 100)}% Completed</span>
                    </div>
                </div>

                {isBlocked && (
                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-3 text-amber-800">
                        <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
                        <div>
                            <p className="font-semibold text-amber-900">Access Block Status Active</p>
                            <p className="text-sm text-amber-700 mt-0.5">
                                Your access is currently restricted
                                {blockInfo?.blocked_until ? ` until ${new Date(blockInfo.blocked_until).toLocaleDateString()}` : ''}.
                                Submitting this form will notify administration for review.
                            </p>
                        </div>
                    </div>
                )}

                {errors.submit && (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3 text-red-800">
                        <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
                        <p className="text-sm font-medium">{errors.submit}</p>
                    </div>
                )}

                {/* FORM STEPS CONTAINER */}
                <form onSubmit={handleSubmit} className="space-y-6">

                    {/* STEP 1: BASIC INFORMATION */}
                    {currentStep === 1 && (
                        <Card className="shadow-sm hover:shadow-md transition-shadow duration-300 animate-in fade-in duration-300">
                            <CardHeader className="bg-gradient-to-r from-white to-gray-50/50">
                                <CardTitle className="text-xl flex items-center gap-2">
                                    <User className="h-5 w-5 text-blue-600" />
                                    Step 1: Basic Information & Request
                                </CardTitle>
                                <CardDescription>Enter your primary contact details and reason for unblocking request.</CardDescription>
                            </CardHeader>
                            <CardContent className="pt-6 space-y-6">
                                <div className="grid md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Full Name <span className="text-red-500">*</span></Label>
                                        <Input
                                            id="name"
                                            name="name"
                                            required
                                            value={formData.name}
                                            onChange={handleChange}
                                            placeholder="Enter your name"
                                        />
                                        {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="usn">USN <span className="text-red-500">*</span></Label>
                                        <Input
                                            id="usn"
                                            name="usn"
                                            required
                                            value={formData.usn}
                                            onChange={handleChange}
                                            placeholder="Enter your USN"
                                            className="uppercase"
                                        />
                                        {errors.usn && <p className="text-xs text-red-500 mt-1">{errors.usn}</p>}
                                    </div>
                                </div>

                                <div className="grid md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="email">Email Address <span className="text-red-500">*</span></Label>
                                        <Input
                                            id="email"
                                            name="email"
                                            type="email"
                                            required
                                            value={formData.email}
                                            onChange={handleChange}
                                            placeholder="Enter your email"
                                        />
                                        {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="phone">Phone Number <span className="text-red-500">*</span></Label>
                                        <Input
                                            id="phone"
                                            name="phone"
                                            type="tel"
                                            required
                                            value={formData.phone}
                                            onChange={handleChange}
                                            placeholder="Enter your phone number"
                                        />
                                        {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="reason">Reason for Request <span className="text-red-500">*</span></Label>
                                    <Textarea
                                        id="reason"
                                        name="reason"
                                        required
                                        value={formData.reason}
                                        onChange={handleChange}
                                        placeholder="Please describe why you are requesting this..."
                                        className="h-28"
                                    />
                                    {errors.reason && <p className="text-xs text-red-500 mt-1">{errors.reason}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label>Supporting Document (Optional)</Label>
                                    <div className="border border-dashed border-gray-300 rounded-lg p-6 bg-gray-50 text-center hover:border-blue-400 hover:bg-blue-50/30 transition-all duration-300 group cursor-pointer">
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            onChange={(e) => {
                                                if (e.target.files && e.target.files[0]) {
                                                    setFile(e.target.files[0])
                                                    if (errors.file) setErrors(prev => ({ ...prev, file: "" }))
                                                }
                                            }}
                                            className="hidden"
                                            accept=".pdf,.jpg,.png"
                                        />

                                        {!file ? (
                                            <div className="space-y-2" onClick={() => fileInputRef.current?.click()}>
                                                <div className="mx-auto h-12 w-12 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white group-hover:scale-110 transition-all duration-300">
                                                    <Upload className="h-6 w-6" />
                                                </div>
                                                <div className="text-sm text-gray-600">
                                                    <span className="font-medium text-blue-600 group-hover:text-blue-700">Click to upload</span> or drag and drop
                                                </div>
                                                <p className="text-xs text-gray-500">PDF, PNG, JPG up to 10MB</p>
                                            </div>
                                        ) : (
                                            <div className="flex items-center justify-between bg-white p-3 rounded-lg border border-gray-200">
                                                <div className="flex items-center gap-3 truncate">
                                                    <FileText className="h-5 w-5 text-blue-600 flex-shrink-0" />
                                                    <span className="text-sm font-medium text-gray-900 truncate">{file.name}</span>
                                                </div>
                                                <Button type="button" variant="ghost" size="sm" onClick={() => setFile(null)} className="hover:bg-red-50 hover:text-red-600">
                                                    <X className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                    {errors.file && <p className="text-xs text-red-500 mt-1">{errors.file}</p>}
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* STEP 2: GITHUB PROFILE */}
                    {currentStep === 2 && (
                        <Card className="shadow-sm hover:shadow-md transition-shadow duration-300 animate-in fade-in duration-300">
                            <CardHeader className="bg-gradient-to-r from-white to-gray-50/50 flex flex-row items-center gap-3 space-y-0">
                                <div className="p-2 bg-gray-100 rounded-lg text-gray-800">
                                    <Github className="h-5 w-5" />
                                </div>
                                <div>
                                    <CardTitle className="text-xl">Step 2: GitHub Profile</CardTitle>
                                    <CardDescription>Provide your public GitHub URL and profile screenshot.</CardDescription>
                                </div>
                            </CardHeader>
                            <CardContent className="pt-6 space-y-6">
                                <div className="space-y-2">
                                    <Label htmlFor="githubUrl">GitHub Profile URL <span className="text-red-500">*</span></Label>
                                    <Input
                                        id="githubUrl"
                                        name="githubUrl"
                                        type="url"
                                        required
                                        value={githubUrl}
                                        onChange={(e) => {
                                            setGithubUrl(e.target.value)
                                            if (errors.githubUrl) setErrors(prev => ({ ...prev, githubUrl: "" }))
                                        }}
                                        placeholder="https://github.com/your-username"
                                    />
                                    <p className="text-xs text-gray-500">Must begin with https://github.com/</p>
                                    {errors.githubUrl && <p className="text-xs text-red-500 mt-1">{errors.githubUrl}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label>Upload GitHub Profile Screenshot <span className="text-gray-400 font-normal text-xs">(Optional)</span></Label>
                                    <div className="border border-dashed border-gray-300 rounded-lg p-6 bg-gray-50 text-center hover:border-blue-400 hover:bg-blue-50/30 transition-all duration-300 group cursor-pointer">
                                        <input
                                            type="file"
                                            ref={githubScreenshotRef}
                                            onChange={(e) => {
                                                if (e.target.files && e.target.files[0]) {
                                                    setGithubScreenshot(e.target.files[0])
                                                    if (errors.githubScreenshot) setErrors(prev => ({ ...prev, githubScreenshot: "" }))
                                                }
                                            }}
                                            className="hidden"
                                            accept=".png,.jpg,.jpeg,.pdf"
                                        />

                                        {!githubScreenshot ? (
                                            <div className="space-y-2" onClick={() => githubScreenshotRef.current?.click()}>
                                                <div className="mx-auto h-12 w-12 rounded-lg bg-gray-100 flex items-center justify-center text-gray-700 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                                                    <Upload className="h-6 w-6" />
                                                </div>
                                                <div className="text-sm text-gray-600">
                                                    <span className="font-medium text-blue-600 group-hover:text-blue-700">Upload screenshot</span> (PNG, JPG, JPEG, PDF)
                                                </div>
                                                <p className="text-xs text-gray-500">Max size: 10MB</p>
                                            </div>
                                        ) : (
                                            <div className="flex items-center justify-between bg-white p-3 rounded-lg border border-gray-200">
                                                <div className="flex items-center gap-3 truncate">
                                                    <FileCheck className="h-5 w-5 text-emerald-600 flex-shrink-0" />
                                                    <span className="text-sm font-medium text-gray-900 truncate">{githubScreenshot.name}</span>
                                                </div>
                                                <Button type="button" variant="ghost" size="sm" onClick={() => setGithubScreenshot(null)} className="hover:bg-red-50 hover:text-red-600">
                                                    <X className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                    {errors.githubScreenshot && <p className="text-xs text-red-500 mt-1">{errors.githubScreenshot}</p>}
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* STEP 3: CODING PLATFORM */}
                    {currentStep === 3 && (
                        <Card className="shadow-sm hover:shadow-md transition-shadow duration-300 animate-in fade-in duration-300">
                            <CardHeader className="bg-gradient-to-r from-white to-gray-50/50 flex flex-row items-center gap-3 space-y-0">
                                <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                                    <Code2 className="h-5 w-5" />
                                </div>
                                <div>
                                    <CardTitle className="text-xl">Step 3: Coding Platform</CardTitle>
                                    <CardDescription>Select your primary coding platform and provide your profile details.</CardDescription>
                                </div>
                            </CardHeader>
                            <CardContent className="pt-6 space-y-6">
                                <div className="grid md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="codingPlatform">Coding Platform <span className="text-red-500">*</span></Label>
                                        <select
                                            id="codingPlatform"
                                            value={codingPlatform}
                                            onChange={(e) => setCodingPlatform(e.target.value)}
                                            className="flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 cursor-pointer"
                                        >
                                            {CODING_PLATFORMS.map(platform => (
                                                <option key={platform} value={platform}>
                                                    {platform}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="codingProfileUrl">Coding Profile URL <span className="text-red-500">*</span></Label>
                                        <Input
                                            id="codingProfileUrl"
                                            name="codingProfileUrl"
                                            type="url"
                                            required
                                            value={codingProfileUrl}
                                            onChange={(e) => {
                                                setCodingProfileUrl(e.target.value)
                                                if (errors.codingProfileUrl) setErrors(prev => ({ ...prev, codingProfileUrl: "" }))
                                            }}
                                            placeholder={`https://${codingPlatform.toLowerCase().replace(/\s+/g, '')}.com/profile`}
                                        />
                                        {errors.codingProfileUrl && <p className="text-xs text-red-500 mt-1">{errors.codingProfileUrl}</p>}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label>Upload Coding Profile Screenshot <span className="text-gray-400 font-normal text-xs">(Optional)</span></Label>
                                    <div className="border border-dashed border-gray-300 rounded-lg p-6 bg-gray-50 text-center hover:border-blue-400 hover:bg-blue-50/30 transition-all duration-300 group cursor-pointer">
                                        <input
                                            type="file"
                                            ref={codingScreenshotRef}
                                            onChange={(e) => {
                                                if (e.target.files && e.target.files[0]) {
                                                    setCodingScreenshot(e.target.files[0])
                                                    if (errors.codingScreenshot) setErrors(prev => ({ ...prev, codingScreenshot: "" }))
                                                }
                                            }}
                                            className="hidden"
                                            accept=".png,.jpg,.jpeg,.pdf"
                                        />

                                        {!codingScreenshot ? (
                                            <div className="space-y-2" onClick={() => codingScreenshotRef.current?.click()}>
                                                <div className="mx-auto h-12 w-12 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                                                    <Upload className="h-6 w-6" />
                                                </div>
                                                <div className="text-sm text-gray-600">
                                                    <span className="font-medium text-blue-600 group-hover:text-blue-700">Upload screenshot</span> (PNG, JPG, JPEG, PDF)
                                                </div>
                                                <p className="text-xs text-gray-500">Max size: 10MB</p>
                                            </div>
                                        ) : (
                                            <div className="flex items-center justify-between bg-white p-3 rounded-lg border border-gray-200">
                                                <div className="flex items-center gap-3 truncate">
                                                    <FileCheck className="h-5 w-5 text-emerald-600 flex-shrink-0" />
                                                    <span className="text-sm font-medium text-gray-900 truncate">{codingScreenshot.name}</span>
                                                </div>
                                                <Button type="button" variant="ghost" size="sm" onClick={() => setCodingScreenshot(null)} className="hover:bg-red-50 hover:text-red-600">
                                                    <X className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                    {errors.codingScreenshot && <p className="text-xs text-red-500 mt-1">{errors.codingScreenshot}</p>}
                                </div>

                                {/* MANDATORY FIELD 5: CODING PREPARATION PLAN */}
                                <div className="space-y-2 pt-2 border-t border-gray-100">
                                    <Label htmlFor="codingPlan" className="flex items-center gap-1 text-sm font-bold text-gray-900">
                                        Coding Preparation Plan <span className="text-red-500">*</span>
                                    </Label>
                                    <p className="text-xs text-gray-600 leading-relaxed bg-blue-50/60 p-3 rounded-lg border border-blue-100">
                                        Prepare a <strong>day-wise, week-wise, and month-wise plan</strong> for the coding problems you intend to complete over the next <strong>three months</strong>, clearly mentioning your target and platform.
                                    </p>
                                    <Textarea
                                        id="codingPlan"
                                        name="codingPlan"
                                        required
                                        value={codingPlan}
                                        onChange={(e) => {
                                            setCodingPlan(e.target.value)
                                            if (errors.codingPlan) setErrors(prev => ({ ...prev, codingPlan: "" }))
                                        }}
                                        placeholder="e.g. Month 1 (Target: 40 Problems on LeetCode) - Week 1: 10 Array/String problems... Week 2: 10 Linked List problems..."
                                        className="h-32 text-sm"
                                    />
                                    {errors.codingPlan && <p className="text-xs text-red-500 font-medium mt-1">{errors.codingPlan}</p>}
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* STEP 4: TECHNICAL SKILLS */}
                    {currentStep === 4 && (
                        <Card className="shadow-sm hover:shadow-md transition-shadow duration-300 animate-in fade-in duration-300">
                            <CardHeader className="bg-gradient-to-r from-white to-gray-50/50 flex flex-row items-center justify-between space-y-0">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-amber-50 rounded-lg text-amber-600">
                                        <Award className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-xl">Step 4: Technical Skills <span className="text-red-500">*</span></CardTitle>
                                        <CardDescription>Add your technical skills and rate your proficiency (1–5 Stars).</CardDescription>
                                    </div>
                                </div>
                                <Button
                                    type="button"
                                    onClick={addSkill}
                                    variant="outline"
                                    size="sm"
                                    className="flex items-center gap-1.5 border-blue-200 text-blue-600 hover:bg-blue-50"
                                >
                                    <Plus className="h-4 w-4" />
                                    Add Skill
                                </Button>
                            </CardHeader>
                            <CardContent className="pt-6 space-y-4">
                                {skills.map((skill) => (
                                    <div key={skill.id} className="p-4 bg-gray-50 rounded-lg border border-gray-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                                        <div className="w-full md:w-1/2 space-y-1">
                                            <Label htmlFor={`skill-${skill.id}`} className="text-xs text-gray-500">Skill Name <span className="text-red-500">*</span></Label>
                                            <Input
                                                id={`skill-${skill.id}`}
                                                value={skill.name}
                                                onChange={(e) => updateSkillName(skill.id, e.target.value)}
                                                placeholder="e.g. React, Python, Data Structures"
                                            />
                                        </div>

                                        <div className="flex items-center justify-between w-full md:w-auto gap-6 pt-2 md:pt-0">
                                            <div className="space-y-1">
                                                <Label className="text-xs text-gray-500 block">Proficiency Rating <span className="text-red-500">*</span></Label>
                                                <div className="flex items-center gap-1">
                                                    {[1, 2, 3, 4, 5].map((star) => (
                                                        <button
                                                            key={star}
                                                            type="button"
                                                            onClick={() => updateSkillRating(skill.id, star)}
                                                            className="p-1 text-amber-400 hover:scale-125 transition-transform focus:outline-none"
                                                            title={`${star} Star${star > 1 ? 's' : ''}`}
                                                        >
                                                            <Star
                                                                className={`h-6 w-6 ${star <= skill.rating
                                                                    ? "fill-amber-400 text-amber-400"
                                                                    : "text-gray-300"
                                                                    }`}
                                                            />
                                                        </button>
                                                    ))}
                                                    <span className="text-xs text-gray-500 ml-2 font-medium">
                                                        {skill.rating > 0 ? `${skill.rating}/5` : "Unrated"}
                                                    </span>
                                                </div>
                                            </div>

                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => removeSkill(skill.id)}
                                                className="text-gray-400 hover:text-red-600 hover:bg-red-50 mt-4 md:mt-0"
                                                title="Delete Skill"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}

                                {errors.skills && <p className="text-xs text-red-500 font-medium pt-1">{errors.skills}</p>}
                            </CardContent>
                        </Card>
                    )}

                    {/* STEP 5: RESUME & DECLARATION */}
                    {currentStep === 5 && (
                        <div className="space-y-6 animate-in fade-in duration-300">
                            {/* RESUME UPLOAD CARD */}
                            <Card className="shadow-sm hover:shadow-md transition-shadow duration-300">
                                <CardHeader className="bg-gradient-to-r from-white to-gray-50/50 flex flex-row items-center gap-3 space-y-0">
                                    <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
                                        <FileText className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-xl">Step 5: Resume Upload</CardTitle>
                                        <CardDescription>Upload your latest updated resume (PDF, DOC, DOCX up to 10MB).</CardDescription>
                                    </div>
                                </CardHeader>
                                <CardContent className="pt-6 space-y-4">
                                    <div className="space-y-2">
                                        <Label>Upload Latest Resume <span className="text-red-500">*</span></Label>
                                        <div className="border border-dashed border-gray-300 rounded-lg p-6 bg-gray-50 text-center hover:border-emerald-400 hover:bg-emerald-50/20 transition-all duration-300 group cursor-pointer">
                                            <input
                                                type="file"
                                                ref={resumeInputRef}
                                                onChange={(e) => {
                                                    if (e.target.files && e.target.files[0]) {
                                                        setResumeFile(e.target.files[0])
                                                        if (errors.resumeFile) setErrors(prev => ({ ...prev, resumeFile: "" }))
                                                    }
                                                }}
                                                className="hidden"
                                                accept=".pdf,.doc,.docx"
                                            />

                                            {!resumeFile ? (
                                                <div className="space-y-2" onClick={() => resumeInputRef.current?.click()}>
                                                    <div className="mx-auto h-12 w-12 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white group-hover:scale-110 transition-all duration-300">
                                                        <Upload className="h-6 w-6" />
                                                    </div>
                                                    <div className="text-sm text-gray-600">
                                                        <span className="font-medium text-emerald-600 group-hover:text-emerald-700">Click to upload resume</span> or drag & drop
                                                    </div>
                                                    <p className="text-xs text-gray-500">PDF, DOC, DOCX up to 10MB</p>
                                                </div>
                                            ) : (
                                                <div className="flex items-center justify-between bg-white p-3.5 rounded-lg border border-gray-200">
                                                    <div className="flex items-center gap-3 truncate">
                                                        <FileText className="h-6 w-6 text-emerald-600 flex-shrink-0" />
                                                        <div>
                                                            <p className="text-sm font-medium text-gray-900 truncate">{resumeFile.name}</p>
                                                            <p className="text-xs text-gray-500 font-normal">{(resumeFile.size / (1024 * 1024)).toFixed(2)} MB</p>
                                                        </div>
                                                    </div>
                                                    <Button type="button" variant="ghost" size="sm" onClick={() => setResumeFile(null)} className="hover:bg-red-50 hover:text-red-600">
                                                        <X className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            )}
                                        </div>
                                        {errors.resumeFile && <p className="text-xs text-red-500 mt-1">{errors.resumeFile}</p>}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* MANDATORY FIELD 6: PLACEMENT COMMITMENT CARD */}
                            <Card className="shadow-sm hover:shadow-md transition-shadow duration-300">
                                <CardHeader className="bg-gradient-to-r from-white to-gray-50/50 flex flex-row items-center gap-3 space-y-0">
                                    <div className="p-2 bg-purple-50 rounded-lg text-purple-600">
                                        <ShieldCheck className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-xl">Placement Commitment Statement <span className="text-red-500">*</span></CardTitle>
                                        <CardDescription>Required commitment statement for institutional placement tracking.</CardDescription>
                                    </div>
                                </CardHeader>
                                <CardContent className="pt-6 space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="placementCommitment" className="text-sm font-bold text-gray-900">
                                            Placement Commitment (150–200 words) <span className="text-red-500">*</span>
                                        </Label>
                                        <p className="text-xs text-gray-600 leading-relaxed bg-purple-50/60 p-3 rounded-lg border border-purple-100">
                                            Write a brief commitment (<strong>150–200 words</strong>) outlining your preparation strategy, daily schedule, and dedication towards securing a placement opportunity.
                                        </p>
                                        <Textarea
                                            id="placementCommitment"
                                            name="placementCommitment"
                                            required
                                            value={placementCommitment}
                                            onChange={(e) => {
                                                setPlacementCommitment(e.target.value)
                                                if (errors.placementCommitment) setErrors(prev => ({ ...prev, placementCommitment: "" }))
                                            }}
                                            placeholder="Write your commitment here outlining your preparation strategy, daily routine, practice schedules, mock interviews, and personal dedication towards securing placement..."
                                            className="h-36 text-sm"
                                        />
                                        <div className="flex justify-between items-center text-xs text-gray-500">
                                            <span>
                                                Word Count: <strong className={placementCommitment.trim().split(/\s+/).filter(Boolean).length >= 150 ? "text-emerald-600 font-bold" : "text-amber-600 font-semibold"}>
                                                    {placementCommitment.trim() ? placementCommitment.trim().split(/\s+/).filter(Boolean).length : 0} words
                                                </strong> (Recommended: 150-200 words)
                                            </span>
                                        </div>
                                        {errors.placementCommitment && <p className="text-xs text-red-500 font-medium mt-1">{errors.placementCommitment}</p>}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* SUMMARY REVIEW */}
                            <Card className="shadow-sm border-blue-100 bg-blue-50/20">
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-sm font-semibold text-blue-900 uppercase tracking-wider">Submission Summary Review</CardTitle>
                                </CardHeader>
                                <CardContent className="text-xs space-y-2 text-gray-700">
                                    <div className="grid grid-cols-2 gap-2">
                                        <p><strong className="text-gray-900">Name:</strong> {formData.name || '-'}</p>
                                        <p><strong className="text-gray-900">USN:</strong> {formData.usn || '-'}</p>
                                        <p><strong className="text-gray-900">Email:</strong> {formData.email || '-'}</p>
                                        <p><strong className="text-gray-900">Phone:</strong> {formData.phone || '-'}</p>
                                        <p><strong className="text-gray-900">GitHub:</strong> {githubUrl || '-'}</p>
                                        <p><strong className="text-gray-900">Coding ({codingPlatform}):</strong> {codingProfileUrl || '-'}</p>
                                        <p><strong className="text-gray-900">Skills Added:</strong> {skills.filter(s => s.name.trim()).length} skill(s)</p>
                                        <p><strong className="text-gray-900">Resume:</strong> {resumeFile?.name || '-'}</p>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* DECLARATION CARD */}
                            <Card className="shadow-sm hover:shadow-md transition-shadow duration-300">
                                <CardHeader className="bg-gradient-to-r from-white to-gray-50/50 flex flex-row items-center gap-3 space-y-0">
                                    <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                                        <ShieldCheck className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-lg">Declaration & Final Confirmation</CardTitle>
                                        <CardDescription>Confirm the accuracy of all submitted information before final submission.</CardDescription>
                                    </div>
                                </CardHeader>
                                <CardContent className="pt-6 space-y-4">
                                    <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
                                        <input
                                            type="checkbox"
                                            id="declaration"
                                            checked={isDeclared}
                                            onChange={(e) => {
                                                setIsDeclared(e.target.checked)
                                                if (errors.declaration) setErrors(prev => ({ ...prev, declaration: "" }))
                                            }}
                                            className="mt-1 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                        />
                                        <Label htmlFor="declaration" className="text-sm font-medium text-gray-800 leading-normal cursor-pointer">
                                            I confirm that all the information provided is accurate and authentic.
                                        </Label>
                                    </div>
                                    {errors.declaration && <p className="text-xs text-red-500 mt-1 font-medium">{errors.declaration}</p>}
                                </CardContent>
                            </Card>
                        </div>
                    )}

                    {/* WIZARD NAVIGATION BUTTONS */}
                    <div className="flex items-center justify-between pt-4 gap-4">
                        {currentStep > 1 ? (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleBack}
                                disabled={isSubmitting || uploading}
                                className="flex items-center gap-2 border-gray-300 hover:bg-gray-100"
                            >
                                <ArrowLeft className="h-4 w-4" />
                                Previous
                            </Button>
                        ) : (
                            <div /> // Spacer
                        )}

                        {currentStep < 5 ? (
                            <Button
                                type="button"
                                onClick={handleNext}
                                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-md ml-auto"
                            >
                                Next Step
                                <ArrowRight className="h-4 w-4" />
                            </Button>
                        ) : (
                            <Button
                                type="submit"
                                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-md ml-auto disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={isSubmitting || uploading || !isDeclared}
                            >
                                {isSubmitting || uploading ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        <span>{uploadProgressStatus || "Submitting..."}</span>
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle2 className="h-4 w-4" />
                                        Submit Request & Profile
                                    </>
                                )}
                            </Button>
                        )}
                    </div>
                </form>
            </div>
        </div>
    )
}
