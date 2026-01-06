import { NextRequest, NextResponse } from 'next/server'
import { getFile, getFileMetadata } from '@/lib/files'

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params
        const { searchParams } = new URL(request.url)
        const download = searchParams.get('download') === 'true'

        // Get file from database
        const file = getFile(id)

        if (!file) {
            return NextResponse.json(
                { error: 'File not found' },
                { status: 404 }
            )
        }

        // Set appropriate headers
        const headers = new Headers()
        headers.set('Content-Type', file.mime_type)
        headers.set('Content-Length', file.file_size.toString())

        if (download) {
            // Force download
            headers.set('Content-Disposition', `attachment; filename="${file.original_name}"`)
        } else {
            // Inline display (for PDFs, images)
            headers.set('Content-Disposition', `inline; filename="${file.original_name}"`)
        }

        // Return file data (convert Buffer to Uint8Array for web compatibility)
        return new NextResponse(new Uint8Array(file.file_data), {
            status: 200,
            headers
        })

    } catch (error) {
        console.error('Error serving file:', error)
        return NextResponse.json(
            { error: 'Failed to serve file' },
            { status: 500 }
        )
    }
}

// Optional: Get file metadata without downloading
export async function HEAD(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params
        
        const metadata = getFileMetadata(id)

        if (!metadata) {
            return new NextResponse(null, { status: 404 })
        }

        const headers = new Headers()
        headers.set('Content-Type', metadata.mime_type)
        headers.set('Content-Length', metadata.file_size.toString())
        headers.set('X-File-Name', metadata.original_name)
        headers.set('X-Upload-Date', metadata.created_at)

        return new NextResponse(null, {
            status: 200,
            headers
        })

    } catch (error) {
        return new NextResponse(null, { status: 500 })
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { requireRole } = await import('@/lib/auth')
        await requireRole(['admin', 'super-admin'])

        const { id } = await params
        const { deleteFile } = await import('@/lib/files')
        
        const success = deleteFile(id)

        if (!success) {
            return NextResponse.json(
                { error: 'File not found' },
                { status: 404 }
            )
        }

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Error deleting file:', error)
        return NextResponse.json(
            { error: 'Failed to delete file' },
            { status: 500 }
        )
    }
}
