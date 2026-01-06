import { NextRequest, NextResponse } from 'next/server'
import { getAllFiles, getFile, bulkDeleteFiles, getStorageStats, formatFileSize } from '@/lib/files'
import { requireRole } from '@/lib/auth'

// Get all files (admin only)
export async function GET(request: NextRequest) {
    try {
        await requireRole(['admin', 'super-admin'])

        const { searchParams } = new URL(request.url)
        const action = searchParams.get('action')

        if (action === 'stats') {
            // Return storage statistics
            const stats = await getStorageStats()
            
            return NextResponse.json({
                success: true,
                stats: {
                    totalFiles: stats.totalFiles,
                    totalSize: stats.totalSize,
                    totalSizeFormatted: formatFileSize(stats.totalSize),
                    avgFileSize: Math.round(stats.avgFileSize),
                    avgFileSizeFormatted: formatFileSize(Math.round(stats.avgFileSize)),
                    largestFile: stats.largestFile ? {
                        ...stats.largestFile,
                        fileSizeFormatted: formatFileSize(stats.largestFile.file_size)
                    } : null
                }
            })
        }

        // Return all files metadata
        const files = await getAllFiles()
        
        return NextResponse.json({
            success: true,
            files: files.map(f => ({
                ...f,
                fileSizeFormatted: formatFileSize(f.file_size)
            }))
        })

    } catch (error: any) {
        if (error.message === 'Unauthorized' || error.message === 'Forbidden') {
            return NextResponse.json({ error: error.message }, { status: 401 })
        }
        console.error('Error fetching files:', error)
        return NextResponse.json({ error: 'Failed to fetch files' }, { status: 500 })
    }
}

// Bulk operations (admin only)
export async function POST(request: NextRequest) {
    try {
        await requireRole(['admin', 'super-admin'])

        const body = await request.json()
        const { action, fileIds } = body

        if (!action || !Array.isArray(fileIds) || fileIds.length === 0) {
            return NextResponse.json({
                error: 'Missing action or fileIds'
            }, { status: 400 })
        }

        if (action === 'download') {
            // Bulk download as ZIP
            const filePromises = fileIds.map(id => getFile(id))
            const files = (await Promise.all(filePromises)).filter(f => f !== null)

            if (files.length === 0) {
                return NextResponse.json({
                    error: 'No valid files found'
                }, { status: 404 })
            }

            return NextResponse.json({
                success: true,
                message: `${files.length} files ready for download`,
                files: files.map(f => ({
                    id: f!.id,
                    name: f!.original_name,
                    size: formatFileSize(f!.file_size)
                }))
            })

        } else if (action === 'delete') {
            // Bulk delete
            const deletedCount = await bulkDeleteFiles(fileIds)

            return NextResponse.json({
                success: true,
                message: `${deletedCount} file(s) deleted successfully`,
                deletedCount
            })

        } else {
            return NextResponse.json({
                error: 'Invalid action'
            }, { status: 400 })
        }

    } catch (error: any) {
        if (error.message === 'Unauthorized' || error.message === 'Forbidden') {
            return NextResponse.json({ error: error.message }, { status: 401 })
        }
        console.error('Error in bulk operation:', error)
        return NextResponse.json({ error: 'Bulk operation failed' }, { status: 500 })
    }
}

// DELETE method for bulk file deletion
export async function DELETE(request: NextRequest) {
    try {
        await requireRole(['admin', 'super-admin'])

        const body = await request.json()
        const { ids } = body

        if (!ids || !Array.isArray(ids) || ids.length === 0) {
            return NextResponse.json({
                error: 'Missing ids array'
            }, { status: 400 })
        }

        // Bulk delete
        const deletedCount = await bulkDeleteFiles(ids)

        return NextResponse.json({
            success: true,
            message: `${deletedCount} file(s) deleted successfully`,
            deletedCount
        })

    } catch (error: any) {
        if (error.message === 'Unauthorized' || error.message === 'Forbidden') {
            return NextResponse.json({ error: error.message }, { status: 401 })
        }
        console.error('Error in bulk delete:', error)
        return NextResponse.json({ error: 'Failed to delete files' }, { status: 500 })
    }
}
