"use client"

import { useEffect, useState, FormEvent } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Settings as SettingsIcon, Mail, CheckCircle2, AlertCircle } from "lucide-react"

export default function SettingsPage() {
    const [adminEmail, setAdminEmail] = useState("")
    const [superAdminEmail, setSuperAdminEmail] = useState("")
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

    useEffect(() => {
        fetchSettings()
    }, [])

    const fetchSettings = async () => {
        try {
            const response = await fetch('/api/settings')
            const data = await response.json()
            
            if (data.success) {
                setAdminEmail(data.data.admin_email || '')
                setSuperAdminEmail(data.data.super_admin_email || '')
            }
        } catch (error) {
            console.error('Error fetching settings:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault()
        setMessage(null)
        setSaving(true)

        try {
            const response = await fetch('/api/settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    admin_email: adminEmail,
                    super_admin_email: superAdminEmail,
                })
            })

            const data = await response.json()

            if (response.ok) {
                setMessage({ type: 'success', text: 'Settings saved successfully!' })
            } else {
                setMessage({ type: 'error', text: data.error || 'Failed to save settings' })
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'An unexpected error occurred' })
        } finally {
            setSaving(false)
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <SettingsIcon className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Email Settings</h1>
                    <p className="text-gray-600 text-sm">Configure notification email addresses</p>
                </div>
            </div>

            {/* Settings Card */}
            <Card className="border-gray-200 shadow-sm">
                <CardHeader className="bg-gradient-to-r from-white to-gray-50/50 border-b border-gray-200">
                    <CardTitle className="flex items-center gap-2 text-lg">
                        <Mail className="h-5 w-5 text-blue-600" />
                        Email Configuration
                    </CardTitle>
                    <CardDescription>
                        Configure email addresses for automatic notifications when complaints are forwarded or resolved
                    </CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {message && (
                            <div className={`flex items-start gap-3 p-4 rounded-lg border ${
                                message.type === 'success' 
                                    ? 'bg-green-50 border-green-200' 
                                    : 'bg-red-50 border-red-200'
                            }`}>
                                {message.type === 'success' ? (
                                    <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                                ) : (
                                    <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                                )}
                                <p className={`text-sm ${
                                    message.type === 'success' ? 'text-green-800' : 'text-red-800'
                                }`}>
                                    {message.text}
                                </p>
                            </div>
                        )}

                        <div className="space-y-6">
                            {/* Admin Email */}
                            <div className="space-y-2">
                                <label htmlFor="adminEmail" className="text-sm font-medium text-gray-700 block">
                                    Admin Email Address
                                </label>
                                <input
                                    id="adminEmail"
                                    type="email"
                                    value={adminEmail}
                                    onChange={(e) => setAdminEmail(e.target.value)}
                                    className="w-full h-11 px-4 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all text-gray-900"
                                    placeholder="admin@example.com"
                                    required
                                    disabled={saving}
                                />
                                <p className="text-xs text-gray-500">
                                    Email address where admin will receive notifications when super admin resolves complaints
                                </p>
                            </div>

                            {/* Super Admin Email */}
                            <div className="space-y-2">
                                <label htmlFor="superAdminEmail" className="text-sm font-medium text-gray-700 block">
                                    Super Admin Email Address
                                </label>
                                <input
                                    id="superAdminEmail"
                                    type="email"
                                    value={superAdminEmail}
                                    onChange={(e) => setSuperAdminEmail(e.target.value)}
                                    className="w-full h-11 px-4 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all text-gray-900"
                                    placeholder="superadmin@example.com"
                                    required
                                    disabled={saving}
                                />
                                <p className="text-xs text-gray-500">
                                    Email address where super admin will receive notifications when complaints are forwarded
                                </p>
                            </div>
                        </div>

                        {/* Info Box */}
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <div className="flex items-start gap-3">
                                <Mail className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                                <div className="space-y-2">
                                    <p className="text-sm font-medium text-blue-900">Email Notification Triggers</p>
                                    <ul className="text-xs text-blue-800 space-y-1">
                                        <li>• Super admin receives email when admin forwards a complaint</li>
                                        <li>• Student receives email when super admin resolves their complaint</li>
                                        <li>• Admin receives email when super admin resolves a complaint</li>
                                    </ul>
                                </div>
                            </div>
                        </div>

                        {/* Save Button */}
                        <div className="pt-4 border-t border-gray-200">
                            <Button
                                type="submit"
                                className="bg-blue-600 hover:bg-blue-700 text-white font-medium h-11 px-6"
                                disabled={saving}
                            >
                                {saving ? (
                                    <div className="flex items-center gap-2">
                                        <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        Saving...
                                    </div>
                                ) : (
                                    <>
                                        <CheckCircle2 className="h-4 w-4 mr-2" />
                                        Save Settings
                                    </>
                                )}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>

            {/* Environment Variables Info */}
            <Card className="border-amber-200 bg-amber-50/50">
                <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                        <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                        <div className="space-y-1">
                            <p className="text-sm font-medium text-amber-900">SMTP Configuration Required</p>
                            <p className="text-xs text-amber-800">
                                Ensure EMAIL_USER and EMAIL_PASS environment variables are set in your .env file for emails to work properly.
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
