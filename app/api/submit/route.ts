import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'
import { randomUUID } from 'crypto'

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { name, usn, email, phone, reason } = body

        // Validate required fields
        if (!name || !usn || !email || !phone || !reason) {
            return NextResponse.json(
                { error: 'All fields are required' },
                { status: 400 }
            )
        }

        const id = randomUUID()

        // Insert new block request
        const stmt = db.prepare(`
      INSERT INTO block_requests (id, name, usn, email, phone, reason, status, file_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `)

        stmt.run(id, name, usn, email, phone, reason, 'Submitted', body.fileUrl || null)

        // Create audit log
        const auditStmt = db.prepare(`
      INSERT INTO audit_logs (id, action, performed_by, request_id)
      VALUES (?, ?, ?, ?)
    `)

        auditStmt.run(
            randomUUID(),
            `New block request submitted by ${name} (${usn})`,
            'Student',
            id
        )

        return NextResponse.json(
            { success: true, message: 'Request submitted successfully', id },
            { status: 201 }
        )
    } catch (error) {
        console.error('Error creating block request:', error)
        return NextResponse.json(
            { error: 'Failed to submit request' },
            { status: 500 }
        )
    }
}
