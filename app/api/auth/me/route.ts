import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'

export async function GET() {
    try {
        const session = await getSession()
        
        if (!session) {
            return NextResponse.json(
                { error: 'Not authenticated' },
                { status: 401 }
            )
        }

        return NextResponse.json({
            success: true,
            user: {
                id: session.userId,
                username: session.username,
                role: session.role,
            }
        })
    } catch (error) {
        console.error('Session check error:', error)
        return NextResponse.json(
            { error: 'Failed to get session' },
            { status: 500 }
        )
    }
}
