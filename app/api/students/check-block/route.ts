import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { usn, email } = body

        if (!usn && !email) {
            return NextResponse.json(
                { error: 'USN or email is required' },
                { status: 400 }
            )
        }

        // Check if student is currently blocked
        const query = usn 
            ? 'SELECT * FROM student_blocks WHERE usn = ? AND blocked_until > CURRENT_TIMESTAMP ORDER BY blocked_until DESC LIMIT 1'
            : 'SELECT * FROM student_blocks WHERE email = ? AND blocked_until > CURRENT_TIMESTAMP ORDER BY blocked_until DESC LIMIT 1'
        
        const result = await db.execute({
            sql: query,
            args: [usn || email]
        })
        const block = result.rows[0]

        if (block) {
            return NextResponse.json({
                success: true,
                blocked: true,
                data: block
            })
        }

        return NextResponse.json({
            success: true,
            blocked: false
        })
    } catch (error) {
        console.error('Error checking student block:', error)
        return NextResponse.json(
            { error: 'Failed to check student block status' },
            { status: 500 }
        )
    }
}

