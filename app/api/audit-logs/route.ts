import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'
import { requireRole } from '@/lib/auth'

export async function GET(request: NextRequest) {
    try {
        // Only admins and super-admins can view audit logs
        await requireRole(['admin', 'super-admin'])
        
        const result = await db.execute({
            sql: `
                SELECT 
                    l.id, 
                    l.action, 
                    l.performed_by, 
                    l.request_id, 
                    l.timestamp,
                    r.name as student_name,
                    r.usn as student_usn
                FROM audit_logs l
                LEFT JOIN block_requests r ON l.request_id = r.id
                ORDER BY l.timestamp DESC
            `,
            args: []
        })
        
        return NextResponse.json({ success: true, data: result.rows })
    } catch (error: any) {
        if (error.message === 'Unauthorized') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }
        if (error.message === 'Forbidden') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
        }
        console.error('Error fetching audit logs:', error)
        return NextResponse.json(
            { error: 'Failed to fetch audit logs' },
            { status: 500 }
        )
    }
}
