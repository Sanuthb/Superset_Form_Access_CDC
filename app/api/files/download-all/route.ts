import { NextRequest, NextResponse } from 'next/server'
import { getFile } from '@/lib/files'
import { requireRole } from '@/lib/auth'
import archiver from 'archiver'
import db from '@/lib/db'

export async function GET(request: NextRequest) {
    try {
        await requireRole(['admin', 'super-admin'])

        // Get all file IDs from database
        const result = await db.execute({
            sql: 'SELECT id, original_name FROM files',
            args: []
        })
        const fileRecords = result.rows as unknown as Array<{ id: string; original_name: string }>

        if (fileRecords.length === 0) {
            return NextResponse.json(
                { error: 'No files to download' },
                { status: 404 }
            )
        }

        // Create zip archive
        const archive = archiver('zip', { zlib: { level: 9 } })
        
        // Convert archive to buffer
        const chunks: Buffer[] = []
        
        archive.on('data', (chunk: Buffer) => {
            chunks.push(chunk)
        })

        const archivePromise = new Promise<Buffer>((resolve, reject) => {
            archive.on('end', () => {
                resolve(Buffer.concat(chunks))
            })
            archive.on('error', reject)
        })

        // Add files to archive
        for (const record of fileRecords) {
            const file = await getFile(record.id)
            if (file) {
                archive.append(file.file_data, { name: record.original_name })
            }
        }

        archive.finalize()

        const zipBuffer = await archivePromise

        return new NextResponse(new Uint8Array(zipBuffer), {
            headers: {
                'Content-Type': 'application/zip',
                'Content-Disposition': `attachment; filename="all_files_${new Date().toISOString().split('T')[0]}.zip"`
            }
        })

    } catch (error) {
        console.error('Error creating zip:', error)
        return NextResponse.json(
            { error: 'Failed to create zip file' },
            { status: 500 }
        )
    }
}
