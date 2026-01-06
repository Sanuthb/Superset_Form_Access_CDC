import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const status = searchParams.get('status')

        let query = 'SELECT * FROM block_requests'
        const args: string[] = []

        if (status) {
            query += ' WHERE status = ?'
            args.push(status)
        }

        query += ' ORDER BY created_at DESC'

        const result = await db.execute({
            sql: query,
            args
        })

        return NextResponse.json({ success: true, data: result.rows })
    } catch (error) {
        console.error('Error fetching requests:', error)
        return NextResponse.json(
            { error: 'Failed to fetch requests' },
            { status: 500 }
        )
    }
}
