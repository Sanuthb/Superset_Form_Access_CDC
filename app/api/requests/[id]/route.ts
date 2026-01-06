import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'
import { randomUUID } from 'crypto'

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const body = await request.json()
        const { status, performedBy, blockedUntil } = body
        const { id } = await params

        if (!status) {
            return NextResponse.json(
                { error: 'Status is required' },
                { status: 400 }
            )
        }

        // Get request data before update for email purposes
        const getRequestStmt = db.prepare('SELECT * FROM block_requests WHERE id = ?')
        const requestData = getRequestStmt.get(id) as any

        // Update request status
        const stmt = db.prepare(`
      UPDATE block_requests 
      SET status = ?, 
          revoke_date = ?,
          super_admin_decision = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `)

        // Get Super Admin's latest comment if exists
        let superAdminDecision = null
        if (performedBy === 'Super Admin' && (status === 'Resolved' || status === 'Rejected')) {
            const commentStmt = db.prepare('SELECT text FROM comments WHERE request_id = ? AND author = ? ORDER BY timestamp DESC LIMIT 1')
            const lastComment = commentStmt.get(id, 'Super Admin') as { text: string } | undefined
            superAdminDecision = lastComment?.text || `Decision: ${status}`
        }

        stmt.run(status, blockedUntil || null, superAdminDecision, id)

        // If blockedUntil is provided, create a student block record
        if (blockedUntil && performedBy === 'Super Admin') {
            // Get student info from request
            const studentStmt = db.prepare('SELECT usn, email, reason FROM block_requests WHERE id = ?')
            const student = studentStmt.get(id) as { usn: string, email: string, reason: string } | undefined

            if (student) {
                // Check if student already has an active block
                const existingBlockStmt = db.prepare(`
                    SELECT id FROM student_blocks 
                    WHERE usn = ? AND blocked_until > CURRENT_TIMESTAMP
                    ORDER BY blocked_until DESC LIMIT 1
                `)
                const existingBlock = existingBlockStmt.get(student.usn) as { id: string } | undefined

                if (!existingBlock) {
                    // Create new block record
                    const blockStmt = db.prepare(`
                        INSERT INTO student_blocks (id, usn, email, blocked_until, reason, request_id, created_by)
                        VALUES (?, ?, ?, ?, ?, ?, ?)
                    `)
                    blockStmt.run(
                        randomUUID(),
                        student.usn,
                        student.email,
                        blockedUntil,
                        student.reason,
                        id,
                        performedBy || 'Super Admin'
                    )
                } else {
                    // Update existing block if new date is later
                    const updateBlockStmt = db.prepare(`
                        UPDATE student_blocks 
                        SET blocked_until = ?, reason = ?, request_id = ?, created_by = ?
                        WHERE id = ?
                    `)
                    updateBlockStmt.run(
                        blockedUntil,
                        student.reason,
                        id,
                        performedBy || 'Super Admin',
                        existingBlock.id
                    )
                }
            }
        }

        // Create audit log
        const auditStmt = db.prepare(`
      INSERT INTO audit_logs (id, action, performed_by, request_id)
      VALUES (?, ?, ?, ?)
    `)

        const actionText = blockedUntil 
            ? `Status updated to ${status} - Student blocked until ${new Date(blockedUntil).toLocaleDateString()}`
            : `Status updated to ${status}`

        auditStmt.run(
            randomUUID(),
            actionText,
            performedBy || 'Admin',
            id
        )

        // ========== EMAIL NOTIFICATION LOGIC ==========
        
        // 1. Send email to Super Admin when complaint is forwarded
        if (status === 'Forwarded' && performedBy === 'Admin') {
            console.log(`[Email] Complaint forwarded - triggering super admin notification`)
            try {
                // Get super admin email from settings
                const settingsStmt = db.prepare('SELECT value FROM settings WHERE key = ?')
                const superAdminEmailRow = settingsStmt.get('super_admin_email') as { value: string } | undefined
                
                if (superAdminEmailRow && requestData) {
                    const { sendComplaintForwardedEmail } = await import('@/lib/mail')
                    
                    await sendComplaintForwardedEmail(
                        superAdminEmailRow.value,
                        requestData.name,
                        requestData.usn,
                        requestData.email,
                        requestData.reason,
                        requestData.created_at
                    )
                    console.log(`[Email] Forwarded notification sent to super admin`)
                } else {
                    console.warn(`[Email] Super admin email not configured`)
                }
            } catch (mailErr) {
                console.error(`[Email] Error sending forwarded notification:`, mailErr)
            }
        }

        // 2. Send email to student when complaint is marked as "Under Review"
        if (status === 'Under Review' && performedBy === 'Admin') {
            console.log(`[Email] Complaint marked as Under Review - notifying student`)
            try {
                if (requestData) {
                    const { sendEmail } = await import('@/lib/mail')
                    
                    await sendEmail({
                        to: requestData.email,
                        subject: 'Complaint Status Update - Under Review',
                        html: `
                            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                                <h2 style="color: #2563eb; border-bottom: 2px solid #2563eb; padding-bottom: 10px;">Complaint Status Update</h2>
                                <p>Dear <strong>${requestData.name}</strong>,</p>
                                <p>Your complaint submitted on <strong>${new Date(requestData.created_at).toLocaleDateString()}</strong> is now under review.</p>
                                
                                <div style="background-color: #eff6ff; padding: 20px; border-left: 4px solid #2563eb; margin: 25px 0;">
                                    <p style="margin: 0;"><strong>Status:</strong> <span style="color: #d97706;">Under Review</span></p>
                                    <p style="margin: 10px 0 0 0;"><strong>USN:</strong> ${requestData.usn}</p>
                                </div>
                                
                                <div style="background-color: #fef3c7; padding: 15px; border-left: 4px solid #f59e0b; margin: 20px 0;">
                                    <p style="margin: 0; color: #92400e;"><strong>⚠️ Action Required</strong></p>
                                    <p style="margin: 10px 0 0 0; color: #78350f;">Please contact the CDC Department for any questions or additional information regarding your complaint.</p>
                                </div>
                                
                                <p style="color: #6b7280; font-size: 14px; margin-top: 30px; border-top: 1px solid #e5e7eb; padding-top: 15px;">
                                    This is an automated notification from the CDC Complaint Management System.<br/>
                                    Please do not reply to this email.
                                </p>
                            </div>
                        `
                    })
                    console.log(`[Email] "Under Review" notification sent to ${requestData.email}`)
                }
            } catch (emailError) {
                console.error('[Email] Error sending Under Review notification:', emailError)
                // Don't fail the request if email fails
            }
        }

        // 3. Send emails when Super Admin resolves complaint
        if ((status === 'Resolved' || status === 'Rejected') && performedBy === 'Super Admin') {
            console.log(`[Email] Complaint resolved - triggering notifications`)
            try {
                const { 
                    sendComplaintResolvedEmailToStudent, 
                    sendComplaintResolvedEmailToAdmin 
                } = await import('@/lib/mail')

                // Get admin email from settings
                const settingsStmt = db.prepare('SELECT value FROM settings WHERE key = ?')
                const adminEmailRow = settingsStmt.get('admin_email') as { value: string } | undefined

                // Get latest Super Admin comment for decision
                const commentStmt = db.prepare('SELECT text FROM comments WHERE request_id = ? AND author = ? ORDER BY timestamp DESC LIMIT 1')
                const lastComment = commentStmt.get(id, 'Super Admin') as { text: string } | undefined
                const decision = lastComment?.text || `Decision: ${status}`

                if (requestData) {
                    // Send email to student
                    await sendComplaintResolvedEmailToStudent(
                        requestData.email,
                        requestData.name,
                        requestData.usn,
                        decision,
                        blockedUntil || null
                    )
                    console.log(`[Email] Resolution notification sent to student`)

                    // Send email to admin
                    if (adminEmailRow) {
                        await sendComplaintResolvedEmailToAdmin(
                            adminEmailRow.value,
                            requestData.name,
                            requestData.usn,
                            decision,
                            blockedUntil || null
                        )
                        console.log(`[Email] Resolution notification sent to admin`)
                    } else {
                        console.warn(`[Email] Admin email not configured`)
                    }
                }
            } catch (mailErr) {
                console.error(`[Email] Error sending resolution notifications:`, mailErr)
            }
        }

        return NextResponse.json({ success: true, message: 'Status updated successfully' })
    } catch (error) {
        console.error('Error updating request:', error)
        return NextResponse.json(
            { error: 'Failed to update request' },
            { status: 500 }
        )
    }
}


export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params

        const stmt = db.prepare('SELECT * FROM block_requests WHERE id = ?')
        const blockRequest = stmt.get(id)

        if (!blockRequest) {
            return NextResponse.json(
                { error: 'Request not found' },
                { status: 404 }
            )
        }

        // Get audit logs
        const auditStmt = db.prepare(`
      SELECT * FROM audit_logs 
      WHERE request_id = ? 
      ORDER BY timestamp DESC
    `)
        const auditLogs = auditStmt.all(id)

        return NextResponse.json({
            success: true,
            data: { ...blockRequest, auditLogs }
        })
    } catch (error) {
        console.error('Error fetching request:', error)
        return NextResponse.json(
            { error: 'Failed to fetch request' },
            { status: 500 }
        )
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params
        const { unlink } = await import('fs/promises')
        const path = await import('path')

        // 1. Get request to find file_url
        const stmt = db.prepare('SELECT file_url FROM block_requests WHERE id = ?')
        const requestData = stmt.get(id) as { file_url?: string } | undefined

        if (!requestData) {
            return NextResponse.json(
                { error: 'Request not found' },
                { status: 404 }
            )
        }

        // 2. Delete file if exists
        if (requestData.file_url) {
            const fileName = requestData.file_url.split('/uploads/')[1]
            if (fileName) {
                const filePath = path.join(process.cwd(), 'public', 'uploads', fileName)
                try {
                    await unlink(filePath)
                } catch (err) {
                    console.error('Error deleting file:', err)
                    // Continue deletion of record even if file deletion fails
                }
            }
        }

        // 3. Delete from database (delete all related records first due to foreign keys)
        // Delete comments
        const deleteComments = db.prepare('DELETE FROM comments WHERE request_id = ?')
        deleteComments.run(id)

        // Delete audit logs
        const deleteAudit = db.prepare('DELETE FROM audit_logs WHERE request_id = ?')
        deleteAudit.run(id)
        
        // Delete student blocks (foreign key constraint)
        const deleteBlocks = db.prepare('DELETE FROM student_blocks WHERE request_id = ?')
        deleteBlocks.run(id)
        
        // Finally delete the main request
        const deleteRequest = db.prepare('DELETE FROM block_requests WHERE id = ?')
        deleteRequest.run(id)

        return NextResponse.json({ success: true, message: 'Request deleted successfully' })

    } catch (error) {
        console.error('Error deleting request:', error)
        return NextResponse.json(
            { error: 'Failed to delete request' },
            { status: 500 }
        )
    }
}
