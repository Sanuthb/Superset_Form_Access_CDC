import { NextRequest, NextResponse } from 'next/server'
import { getAllFiles } from '@/lib/files'
import { requireRole } from '@/lib/auth'

export async function GET(request: NextRequest) {
    try {
        await requireRole(['admin', 'super-admin'])

        const files = await getAllFiles()

        return NextResponse.json({
            success: true,
            data: files
        })
    } catch (error) {
        console.error('Error fetching all files:', error)
        return NextResponse.json(
            { error: 'Failed to fetch files' },
            { status: 500 }
        )
    }
}
