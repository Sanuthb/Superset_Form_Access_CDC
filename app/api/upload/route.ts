import { NextRequest, NextResponse } from 'next/server'
import { storeFile, isValidFileType, isValidFileSize } from '@/lib/files'

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData()
        const file = formData.get('file') as File | null
        const uploadedBy = formData.get('uploadedBy') as string | null

        if (!file) {
            return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
        }

        // Validate file type
        if (!isValidFileType(file.type)) {
            return NextResponse.json({ 
                error:  'Invalid file type. Allowed: PDF, Images, Word, Excel' 
            }, { status: 400 })
        }

        // Validate file size (max 10MB)
        if (!isValidFileSize(file.size)) {
            return NextResponse.json({ 
                error: 'File too large. Maximum size is 10MB' 
            }, { status: 400 })
        }

        // Convert file to buffer
        const bytes = await file.arrayBuffer()
        const buffer = Buffer.from(bytes)

        // Store in database as BLOB
        const fileId = await storeFile(
            buffer,
            file.name,
            file.type,
            uploadedBy || undefined
        )

        console.log(`[Upload] File stored as BLOB: ${fileId} (${file.name}, ${file.size} bytes)`)

        return NextResponse.json({
            success: true,
            fileId,
            fileName: file.name,
            fileSize: file.size,
            message: 'File uploaded successfully'
        })
    } catch (error) {
        console.error('Error uploading file:', error)
        return NextResponse.json({ 
            error: 'Failed to upload file' 
        }, { status: 500 })
    }
}
