import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'
import { unlink } from 'fs/promises'
import path from 'path'

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { ids } = body

        if (!ids || !Array.isArray(ids) || ids.length === 0) {
            return NextResponse.json(
                { error: 'Invalid request: ids array is required' },
                { status: 400 }
            )
        }

        let deletedCount = 0
        let errors: any[] = []

        // Process each ID
        for (const id of ids) {
            try {
                // 1. Get file URL
                const fileResult = await db.execute({
                    sql: 'SELECT file_url FROM block_requests WHERE id = ?',
                    args: [id]
                })
                const requestData = fileResult.rows[0] as { file_url?: string } | undefined

                // 2. Delete file if exists
                if (requestData?.file_url) {
                    const fileName = requestData.file_url.split('/uploads/')[1]
                    if (fileName) {
                        const filePath = path.join(process.cwd(), 'public', 'uploads', fileName)
                        try {
                            await unlink(filePath)
                        } catch (err) {
                            console.error(`Error deleting file for request ${id}:`, err)
                        }
                    }
                }

                // 3. Delete DB records (in order due to foreign keys)
                await db.execute({
                    sql: 'DELETE FROM comments WHERE request_id = ?',
                    args: [id]
                })
                
                await db.execute({
                    sql: 'DELETE FROM audit_logs WHERE request_id = ?',
                    args: [id]
                })
                
                await db.execute({
                    sql: 'DELETE FROM student_blocks WHERE request_id = ?',
                    args: [id]
                })
                
                await db.execute({
                    sql: 'DELETE FROM block_requests WHERE id = ?',
                    args: [id]
                })

                deletedCount++
            } catch (err) {
                console.error(`Error deleting request ${id}:`, err)
                errors.push({ id, error: String(err) })
            }
        }

        return NextResponse.json({
            success: true,
            message: `Successfully deleted ${deletedCount} requests`,
            deletedCount,
            errors: errors.length > 0 ? errors : undefined
        })

    } catch (error) {
        console.error('Error processing bulk delete:', error)
        return NextResponse.json(
            { error: 'Failed to process bulk delete' },
            { status: 500 }
        )
    }
}
