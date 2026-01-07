"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { UserPlus, Trash2, X, Loader2, Shield, Pencil } from "lucide-react"
import { cn } from "@/lib/utils"

interface User {
    id: string
    username: string
    role: string
    created_at: string
}

export default function UserManagementPage() {
    const [users, setUsers] = useState<User[]>([])
    const [loading, setLoading] = useState(true)
    const [showAddModal, setShowAddModal] = useState(false)
    const [showEditModal, setShowEditModal] = useState(false)
    const [editingUser, setEditingUser] = useState<User | null>(null)
    
    // Form State
    const [newUserValues, setNewUserValues] = useState({ username: "", password: "", role: "admin" })
    const [editUserValues, setEditUserValues] = useState({ id: "", username: "", password: "", role: "admin" })
    const [isSubmitting, setIsSubmitting] = useState(false)

    useEffect(() => {
        fetchUsers()
    }, [])

    const fetchUsers = async () => {
        try {
            const res = await fetch('/api/users')
            const data = await res.json()
            if (data.success) setUsers(data.data)
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    const handleAddUser = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSubmitting(true)
        try {
            const res = await fetch('/api/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newUserValues)
            })
            
            if (res.ok) {
                setShowAddModal(false)
                setNewUserValues({ username: "", password: "", role: "admin" })
                fetchUsers()
            } else {
                alert('Failed to create user')
            }
        } catch (error) {
            alert('Error creating user')
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleEdit = (user: User) => {
        setEditingUser(user)
        setEditUserValues({ id: user.id, username: user.username, password: "", role: user.role })
        setShowEditModal(true)
    }

    const handleUpdateUser = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSubmitting(true)
        try {
            const res = await fetch('/api/users', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(editUserValues)
            })
            
            if (res.ok) {
                setShowEditModal(false)
                setEditingUser(null)
                setEditUserValues({ id: "", username: "", password: "", role: "admin" })
                fetchUsers()
            } else {
                const data = await res.json()
                alert(data.error || 'Failed to update user')
            }
        } catch (error) {
            alert('Error updating user')
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to remove this administrator?')) return 
        try {
            const res = await fetch(`/api/users?id=${id}`, { method: 'DELETE' })
            if (res.ok) fetchUsers()
        } catch (error) {
            console.error(error)
        }
    }

    const getRoleColor = (role: string) => {
        switch (role) {
            case 'super-admin': return "bg-purple-50 text-purple-700 border-purple-100"
            case 'admin': return "bg-blue-50 text-blue-700 border-blue-100"
            case 'sub-admin': return "bg-indigo-50 text-indigo-700 border-indigo-100"
            default: return "bg-slate-50 text-slate-700 border-slate-100"
        }
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
                    <p className="text-gray-600 text-sm mt-1">Manage administrative access and permissions.</p>
                </div>
                <Button 
                    onClick={() => setShowAddModal(true)}
                    className="h-10 px-4 gap-2"
                >
                    <UserPlus className="h-4 w-4" /> Add Administrator
                </Button>
            </div>

            {/* Edit User Modal */}
            {showEditModal && (
                <div className="fixed inset-0 bg-gray-900/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-6 border border-gray-200">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-semibold text-gray-900">Edit Administrator</h3>
                            <button onClick={() => setShowEditModal(false)} className="text-gray-400 hover:text-gray-600">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleUpdateUser} className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-xs font-medium text-gray-500">Username</label>
                                <input
                                    required
                                    value={editUserValues.username}
                                    onChange={(e) => setEditUserValues({ ...editUserValues, username: e.target.value })}
                                    className="w-full h-10 px-3 rounded-lg border border-gray-300 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all"
                                    placeholder="Enter username"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-medium text-gray-500">New Password (Leave empty to keep current)</label>
                                <input
                                    type="password"
                                    value={editUserValues.password}
                                    onChange={(e) => setEditUserValues({ ...editUserValues, password: e.target.value })}
                                    className="w-full h-10 px-3 rounded-lg border border-gray-300 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all"
                                    placeholder="Enter new password (optional)"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-medium text-gray-500">Role</label>
                                <div className="grid grid-cols-3 gap-2">
                                    {['admin', 'super-admin', 'sub-admin'].map((role) => (
                                        <button
                                            key={role}
                                            type="button"
                                            onClick={() => setEditUserValues({ ...editUserValues, role })}
                                            className={cn(
                                                "h-10 rounded-lg border text-xs font-medium transition-all capitalize",
                                                editUserValues.role === role
                                                    ? "border-blue-500 bg-blue-50 text-blue-700"
                                                    : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
                                            )}
                                        >
                                            {role === 'super-admin' ? 'Super Admin' : 'Admin'}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="flex gap-3 pt-2">
                                <Button 
                                    type="submit" 
                                    className="flex-1"
                                    disabled={isSubmitting}
                                >
                                    {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Update User"}
                                </Button>
                                <Button 
                                    type="button"
                                    variant="outline"
                                    onClick={() => setShowEditModal(false)}
                                >
                                    Cancel
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Add User Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-gray-900/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-6 border border-gray-200">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-semibold text-gray-900">Add New Administrator</h3>
                            <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleAddUser} className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-xs font-medium text-gray-500">Username</label>
                                <input
                                    required
                                    value={newUserValues.username}
                                    onChange={(e) => setNewUserValues({ ...newUserValues, username: e.target.value })}
                                    className="w-full h-10 px-3 rounded-lg border border-gray-300 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all"
                                    placeholder="Enter username"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-medium text-gray-500">Password</label>
                                <input
                                    type="password"
                                    required
                                    value={newUserValues.password}
                                    onChange={(e) => setNewUserValues({ ...newUserValues, password: e.target.value })}
                                    className="w-full h-10 px-3 rounded-lg border border-gray-300 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all"
                                    placeholder="Enter password"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-medium text-gray-500">Role</label>
                                <div className="grid grid-cols-3 gap-2">
                                    {['admin', 'super-admin', 'sub-admin'].map((role) => (
                                        <button
                                            key={role}
                                            type="button"
                                            onClick={() => setNewUserValues({ ...newUserValues, role })}
                                            className={cn(
                                                "h-10 rounded-lg border text-xs font-medium transition-all capitalize",
                                                newUserValues.role === role
                                                    ? "border-blue-500 bg-blue-50 text-blue-700"
                                                    : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
                                            )}
                                        >
                                            {role === 'super-admin' ? 'Super Admin' : 'Admin'}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="flex gap-3 pt-2">
                                <Button 
                                    type="submit" 
                                    className="flex-1"
                                    disabled={isSubmitting}
                                >
                                    {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create User"}
                                </Button>
                                <Button 
                                    type="button"
                                    variant="outline"
                                    onClick={() => setShowAddModal(false)}
                                >
                                    Cancel
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Users Table */}
            <Card className="border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300">
                <CardHeader className="bg-gradient-to-r from-white to-gray-50/50 border-b border-gray-200 py-6 px-6">
                    <div>
                        <CardTitle className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                            <Shield className="h-5 w-5 text-blue-600" />
                            Authorized Administrators
                        </CardTitle>
                        <CardDescription className="text-gray-600 text-sm mt-1">Manage system access and permissions</CardDescription>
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
                                        <th className="px-6 py-4 text-left">Username</th>
                                        <th className="px-6 py-4 text-left">Role</th>
                                        <th className="px-6 py-4 text-left">Created At</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {users.map((user) => (
                                        <tr key={user.id} className="hover:bg-blue-50/30 transition-all duration-200 group">
                                            <td className="px-6 py-4">
                                                <div className="font-medium text-gray-900 group-hover:text-gray-950 transition-colors">{user.username}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={cn(
                                                    "px-2.5 py-1 rounded-full text-xs font-medium border transition-all group-hover:scale-105",
                                                    getRoleColor(user.role)
                                                )}>
                                                    {user.role === 'super-admin' ? 'Super Admin' : 'Admin'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-gray-600 text-xs">{new Date(user.created_at).toLocaleDateString()}</div>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handleEdit(user)}
                                                        className="h-8 w-8 text-gray-400 hover:text-blue-600 hover:bg-blue-50 hover:scale-110 active:scale-95 transition-all"
                                                        title="Edit User"
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handleDelete(user.id)}
                                                        className="h-8 w-8 text-gray-400 hover:text-red-600 hover:bg-red-50 hover:scale-110 active:scale-95 transition-all"
                                                        title="Delete User"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {users.length === 0 && (
                                <div className="text-center py-12">
                                    <div className="h-12 w-12 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                                        <Shield className="h-6 w-6 text-gray-400" />
                                    </div>
                                    <h3 className="text-base font-medium text-gray-900 mb-1">No users found</h3>
                                    <p className="text-gray-500 text-sm">Add administrators to manage the system.</p>
                                </div>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
