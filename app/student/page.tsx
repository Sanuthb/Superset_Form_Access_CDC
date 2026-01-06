"use client"

import { useState, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Upload, X, CheckCircle2, Loader2, FileText } from "lucide-react"
import Image from "next/image"

export default function StudentDashboard() {
    const [formData, setFormData] = useState({
        name: "",
        usn: "",
        email: "",
        phone: "",
        reason: ""
    })
    const [file, setFile] = useState<File | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [uploading, setUploading] = useState(false)
    const [showSuccess, setShowSuccess] = useState(false)
    const [isBlocked, setIsBlocked] = useState(false)
    const [blockInfo, setBlockInfo] = useState<{ blocked_until: string } | null>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0])
        }
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const newData = { ...formData, [e.target.name]: e.target.value }
        setFormData(newData)
        
        // Check if student is blocked when USN or email changes
        if ((e.target.name === 'usn' || e.target.name === 'email') && (newData.usn || newData.email)) {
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

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        
        setIsSubmitting(true)

        try {
            let fileId = ""
            if (file) {
                setUploading(true)
                const uploadFormData = new FormData()
                uploadFormData.append('file', file)
                const uploadRes = await fetch('/api/upload', {
                    method: 'POST',
                    body: uploadFormData
                })
                const uploadData = await uploadRes.json()
                if (uploadRes.ok) fileId = uploadData.fileId
                setUploading(false)
            }

            const response = await fetch('/api/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, fileUrl: fileId })
            })

            if (response.ok) {
                setShowSuccess(true)
                setFormData({ name: "", usn: "", email: "", phone: "", reason: "" })
                setFile(null)
            }
        } catch (error) {
            console.error(error)
        } finally {
            setIsSubmitting(false)
            setUploading(false)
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
                    <h2 className="text-2xl font-semibold text-gray-900 mb-2">Request Submitted</h2>
                    <p className="text-gray-600 mb-8">Your request has been successfully submitted to the admin team.</p>
                    <Button onClick={() => setShowSuccess(false)} className="w-full hover:scale-105 active:scale-95 transition-transform">
                        Submit Another Request
                    </Button>
                </Card>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50 py-10 px-4">
            <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
                <div className="text-center">
                    <div className="flex justify-center">
                        <Image src="/nhce_25_1.png" alt="Logo" width={400} height={400} className="" loading="lazy"/>
                    </div>
                    <h1 className="text-3xl font-bold text-blue-slate-600 text-gray-900">Superset Access Block Form</h1>
                    <p className="text-gray-600 mt-2">Submit your details for unblocking requests</p>
                </div>

                <Card className="shadow-sm hover:shadow-md transition-shadow duration-300">
                    <CardHeader className="bg-gradient-to-r from-white to-gray-50/50">
                        <CardTitle>Request Form</CardTitle>
                        <CardDescription>Please fill in all the required fields correctly.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Full Name</Label>
                                    <Input id="name" name="name" required value={formData.name} onChange={handleChange} placeholder="Enter your name" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="usn">USN</Label>
                                    <Input id="usn" name="usn" required value={formData.usn} onChange={handleChange} placeholder="Enter your USN" className="uppercase" />
                                </div>
                            </div>

                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email Address</Label>
                                    <Input id="email" name="email" type="email" required value={formData.email} onChange={handleChange} placeholder="Enter your email" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="phone">Phone Number</Label>
                                    <Input id="phone" name="phone" type="tel" required value={formData.phone} onChange={handleChange} placeholder="Enter your phone number" />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="reason">Reason for Request</Label>
                                <Textarea 
                                    id="reason" 
                                    name="reason" 
                                    required 
                                    value={formData.reason} 
                                    onChange={handleChange} 
                                    placeholder="Please describe why you are requesting this..." 
                                    className="h-32" 
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>Supporting Document (Optional)</Label>
                                <div className="border border-dashed border-gray-300 rounded-lg p-6 bg-gray-50 text-center hover:border-blue-400 hover:bg-blue-50/30 transition-all duration-300 group cursor-pointer">
                                    <input 
                                        type="file" 
                                        ref={fileInputRef}
                                        onChange={handleFileChange}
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
                                        <div className="flex items-center justify-between bg-white p-3 rounded-lg border border-gray-200 hover:border-blue-300 hover:shadow-sm transition-all">
                                           <div className="flex items-center gap-3">
                                               <FileText className="h-5 w-5 text-blue-600" />
                                               <span className="text-sm font-medium text-gray-900">{file.name}</span>
                                           </div>
                                           <Button type="button" variant="ghost" size="sm" onClick={() => setFile(null)} className="hover:bg-red-50 hover:text-red-600 hover:scale-110 active:scale-95 transition-all">
                                               <X className="h-4 w-4" />
                                           </Button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="pt-4">
                                <Button 
                                    type="submit" 
                                    className="w-full bg-blue-600 hover:bg-blue-700 hover:scale-105 active:scale-95 transition-transform shadow-md hover:shadow-lg" 
                                    disabled={isSubmitting || uploading}
                                >
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Submitting...
                                        </>
                                    ) : (
                                        "Submit Request"
                                    )}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
