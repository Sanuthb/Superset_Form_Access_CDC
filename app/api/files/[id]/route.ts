import { NextRequest, NextResponse } from 'next/server'
import { getFile, getFileMetadata, deleteFile } from '@/lib/files'

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params
        const { searchParams } = new URL(request.url)
        const download = searchParams.get('download') === 'true'

        // Get file from database
        const file = await getFile(id)

        if (!file) {
            return new NextResponse(
                `<!DOCTYPE html>
                <html lang="en">
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Document Not Found</title>
                    <style>
                        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; background-color: #f8fafc; color: #1e293b; }
                        .card { background: white; padding: 2.5rem; border-radius: 1rem; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1); border: 1px solid #e2e8f0; text-align: center; max-width: 420px; width: 90%; }
                        .icon { width: 56px; height: 56px; background: #fef2f2; color: #ef4444; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.25rem; }
                        h2 { margin: 0 0 0.5rem; font-size: 1.25rem; font-weight: 700; color: #0f172a; }
                        p { margin: 0 0 1.5rem; font-size: 0.875rem; color: #64748b; line-height: 1.5; }
                        .btn { display: inline-block; background-color: #2563eb; color: white; padding: 0.625rem 1.25rem; border-radius: 0.5rem; font-size: 0.875rem; font-weight: 600; text-decoration: none; transition: background-color 0.2s; }
                        .btn:hover { background-color: #1d4ed8; }
                    </style>
                </head>
                <body>
                    <div class="card">
                        <div class="icon">
                            <svg width="28" height="28" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                        </div>
                        <h2>Document Not Available</h2>
                        <p>The requested file or resume was not uploaded for this record or has been removed from the server database.</p>
                        <a href="javascript:window.close()" class="btn">Close Window</a>
                    </div>
                </body>
                </html>`,
                {
                    status: 404,
                    headers: { 'Content-Type': 'text/html' }
                }
            )
        }

        // Safely parse BLOB data into Uint8Array
        let rawData: Uint8Array
        if (Buffer.isBuffer(file.file_data)) {
            rawData = new Uint8Array(file.file_data)
        } else if (file.file_data && typeof file.file_data === 'object' && 'data' in (file.file_data as any)) {
            rawData = new Uint8Array((file.file_data as any).data)
        } else if ((file.file_data as any) instanceof Uint8Array) {
            rawData = file.file_data as unknown as Uint8Array
        } else {
            rawData = new Uint8Array(Buffer.from(file.file_data as any))
        }

        // Set appropriate headers
        const headers = new Headers()
        headers.set('Content-Type', file.mime_type || 'application/pdf')
        headers.set('Content-Length', rawData.length.toString())

        if (download) {
            // Force download
            headers.set('Content-Disposition', `attachment; filename="${file.original_name}"`)
        } else {
            // Inline display (for PDFs, images)
            headers.set('Content-Disposition', `inline; filename="${file.original_name}"`)
        }

        // Return file data
        return new NextResponse(rawData as any, {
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

        const metadata = await getFileMetadata(id)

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

        const success = await deleteFile(id)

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
