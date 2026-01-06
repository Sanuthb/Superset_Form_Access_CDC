"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Search, Eye, Trash, Download, FileText, CheckSquare, Square, Package } from "lucide-react"
import { cn } from "@/lib/utils"

interface FileMetadata {
    id: string
    filename: string
    original_name: string
    mime_type: string
    file_size: number
    uploaded_by?: string
    created_at: string
}

export default function AdminFilesPage() {
    const [files, setFiles] = useState<FileMetadata[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")
    const [selectedIds, setSelectedIds] = useState<string[]>([])
    const [isDeleting, setIsDeleting] = useState(false)

    useEffect(() => {
        fetchFiles()
    }, [])

    const fetchFiles = async () => {
        try {
            const response = await fetch('/api/files/all')
            const data = await response.json()
            if (data.success) {
                setFiles(data.data)
            }
        } catch (error) {
            console.error('Error fetching files:', error)
        } finally {
            setLoading(false)
        }
    }

    const deleteFile = async (id: string) => {
        if (!confirm('Are you sure you want to delete this file? This action cannot be undone.')) return

        setIsDeleting(true)
        try {
            const response = await fetch(`/api/files/${id}`, {
                method: 'DELETE'
            })

            if (response.ok) {
                setFiles(prev => prev.filter(file => file.id !== id))
                setSelectedIds(prev => prev.filter(selectedId => selectedId !== id))
            } else {
                alert('Failed to delete file')
            }
        } catch (error) {
            console.error('Error deleting file:', error)
            alert('Error deleting file')
        } finally {
            setIsDeleting(false)
        }
    }

    const bulkDelete = async () => {
        if (!confirm(`Are you sure you want to delete ${selectedIds.length} files? This action cannot be undone.`)) return

        setIsDeleting(true)
        try {
            const response = await fetch('/api/files/bulk', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ids: selectedIds })
            })

            if (response.ok) {
                setFiles(prev => prev.filter(file => !selectedIds.includes(file.id)))
                setSelectedIds([])
            } else {
                alert('Failed to delete files')
            }
        } catch (error) {
            console.error('Error deleting files:', error)
            alert('Error deleting files')
        } finally {
            setIsDeleting(false)
        }
    }

    const downloadAllFiles = async () => {
        try {
            const response = await fetch('/api/files/download-all')
            const blob = await response.blob()
            const url = window.URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `all_files_${new Date().toISOString().split('T')[0]}.zip`
            document.body.appendChild(a)
            a.click()
            window.URL.revokeObjectURL(url)
            document.body.removeChild(a)
        } catch (error) {
            console.error('Error downloading files:', error)
            alert('Error downloading files')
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
        if (selectedIds.length === filteredFiles.length) {
            setSelectedIds([])
        } else {
            setSelectedIds(filteredFiles.map(file => file.id))
        }
    }

    const formatFileSize = (bytes: number): string => {
        if (bytes === 0) return '0 Bytes'
        const k = 1024
        const sizes = ['Bytes', 'KB', 'MB', 'GB']
        const i = Math.floor(Math.log(bytes) / Math.log(k))
        return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
    }

    const filteredFiles = files.filter(file =>
        file.original_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        file.filename.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="space-y-6">
            <Card className="border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300">
                <CardHeader className="bg-gradient-to-r from-white to-gray-50/50 border-b border-gray-200 py-6 px-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <CardTitle className="text-xl font-semibold text-gray-900">File Management</CardTitle>
                            <CardDescription className="text-gray-600 text-sm mt-1">
                                Manage all uploaded files ({files.length} total)
                            </CardDescription>
                        </div>
                        <div className="flex items-center gap-3">
                            {selectedIds.length > 0 && (
                                <Button
                                    onClick={bulkDelete}
                                    variant="destructive"
                                    className="h-10 gap-2"
                                    disabled={isDeleting}
                                >
                                    <Trash className="h-4 w-4" />
                                    Delete {selectedIds.length}
                                </Button>
                            )}

                            <Button
                                onClick={downloadAllFiles}
                                variant="outline"
                                className="h-10 gap-2"
                            >
                                <Package className="h-4 w-4" />
                                Download All
                            </Button>

                            <div className="relative group">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search files..."
                                    className="pl-10 pr-4 py-2 h-10 w-64 text-sm border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    {loading ? (
                        <div className="text-center py-16">
                            <div className="h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mb-4 mx-auto" />
                            <p className="text-gray-500 text-sm">Loading files...</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-gray-50 text-gray-600 text-xs font-medium border-b border-gray-200">
                                        <th className="px-6 py-4 text-left w-12">
                                            <button onClick={toggleAll} className="hover:text-blue-600">
                                                {selectedIds.length > 0 && selectedIds.length === filteredFiles.length ? (
                                                    <CheckSquare className="h-4 w-4 text-blue-600" />
                                                ) : (
                                                    <Square className="h-4 w-4" />
                                                )}
                                            </button>
                                        </th>
                                        <th className="px-6 py-4 text-left">File Name</th>
                                        <th className="px-6 py-4 text-left">Type</th>
                                        <th className="px-6 py-4 text-left">Size</th>
                                        <th className="px-6 py-4 text-left">Uploaded</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {filteredFiles.map((file) => (
                                        <tr key={file.id} className="hover:bg-blue-50/30 transition-all duration-200 group">
                                            <td className="px-6 py-4">
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); toggleSelection(file.id); }}
                                                    className="text-gray-300 hover:text-blue-600"
                                                >
                                                    {selectedIds.includes(file.id) ? (
                                                        <CheckSquare className="h-4 w-4 text-blue-600" />
                                                    ) : (
                                                        <Square className="h-4 w-4" />
                                                    )}
                                                </button>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-8 w-8 bg-blue-100 rounded flex items-center justify-center">
                                                        <FileText className="h-4 w-4 text-blue-600" />
                                                    </div>
                                                    <div>
                                                        <div className="font-medium text-gray-900">{file.original_name}</div>
                                                        <div className="text-xs text-gray-500">{file.filename}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs font-medium">
                                                    {file.mime_type.split('/')[1]?.toUpperCase() || 'FILE'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-gray-600">
                                                {formatFileSize(file.file_size)}
                                            </td>
                                            <td className="px-6 py-4 text-gray-600 text-xs">
                                                {new Date(file.created_at).toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-gray-400 hover:text-blue-600 hover:bg-blue-50"
                                                        onClick={() => window.open(`/api/files/${file.id}`, '_blank')}
                                                        title="View File"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-gray-400 hover:text-green-600 hover:bg-green-50"
                                                        onClick={() => window.open(`/api/files/${file.id}?download=true`, '_blank')}
                                                        title="Download File"
                                                    >
                                                        <Download className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-gray-400 hover:text-red-600 hover:bg-red-50"
                                                        onClick={() => deleteFile(file.id)}
                                                        title="Delete File"
                                                        disabled={isDeleting}
                                                    >
                                                        <Trash className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {filteredFiles.length === 0 && (
                                <div className="text-center py-12">
                                    <div className="h-12 w-12 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                                        <FileText className="h-6 w-6 text-gray-400" />
                                    </div>
                                    <h3 className="text-base font-medium text-gray-900 mb-1">No files found</h3>
                                    <p className="text-gray-500 text-sm">No uploaded files match your search.</p>
                                </div>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
