import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const status = searchParams.get('status')

        let query = 'SELECT * FROM block_requests'
        const params: string[] = []

        if (status) {
            query += ' WHERE status = ?'
            params.push(status)
        }

        query += ' ORDER BY created_at DESC'

        const stmt = db.prepare(query)
        const requests = stmt.all(...params)

        return NextResponse.json({ success: true, data: requests })
    } catch (error) {
        console.error('Error fetching requests:', error)
        return NextResponse.json(
            { error: 'Failed to fetch requests' },
            { status: 500 }
        )
    }
}
