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
        const getRequestResult = await db.execute({
            sql: 'SELECT * FROM block_requests WHERE id = ?',
            args: [id]
        })
        const requestData = getRequestResult.rows[0] as any

        // Get Super Admin's/Admin's latest comment if exists for decision
        let decisionComment = null
        if (status === 'Resolved' || status === 'Rejected') {
            const author = performedBy === 'Super Admin' ? 'Super Admin' : 'Admin'
            const commentResult = await db.execute({
                sql: 'SELECT text FROM comments WHERE request_id = ? AND author = ? ORDER BY timestamp DESC LIMIT 1',
                args: [id, author]
            })
            const lastComment = commentResult.rows[0] as unknown as { text: string } | undefined
            decisionComment = lastComment?.text || `Decision: ${status}`
        }

        // Update request status
        await db.execute({
            sql: 'UPDATE block_requests SET status = ?, revoke_date = ?, super_admin_decision = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            args: [status, blockedUntil || null, decisionComment, id]
        })

        // If blockedUntil is provided, create a student block record
        if (blockedUntil && performedBy === 'Super Admin') {
            // Get student info from request
            const studentResult = await db.execute({
                sql: 'SELECT usn, email, reason FROM block_requests WHERE id = ?',
                args: [id]
            })
            const student = studentResult.rows[0] as unknown as { usn: string, email: string, reason: string } | undefined

            if (student) {
                // Check if student already has an active block
                const existingBlockResult = await db.execute({
                    sql: 'SELECT id FROM student_blocks WHERE usn = ? AND blocked_until > CURRENT_TIMESTAMP ORDER BY blocked_until DESC LIMIT 1',
                    args: [student.usn]
                })
                const existingBlock = existingBlockResult.rows[0] as unknown as { id: string } | undefined

                if (!existingBlock) {
                    // Create new block record
                    await db.execute({
                        sql: 'INSERT INTO student_blocks (id, usn, email, blocked_until, reason, request_id, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
                        args: [randomUUID(), student.usn, student.email, blockedUntil, student.reason, id, performedBy || 'Super Admin']
                    })
                } else {
                    // Update existing block if new date is later
                    await db.execute({
                        sql: 'UPDATE student_blocks SET blocked_until = ?, reason = ?, request_id = ?, created_by = ? WHERE id = ?',
                        args: [blockedUntil, student.reason, id, performedBy || 'Super Admin', existingBlock.id]
                    })
                }
            }
        }

        // Create audit log
        const actionText = blockedUntil 
            ? `Status updated to ${status} - Student blocked until ${new Date(blockedUntil).toLocaleDateString()}`
            : `Status updated to ${status}`

        await db.execute({
            sql: 'INSERT INTO audit_logs (id, action, performed_by, request_id) VALUES (?, ?, ?, ?)',
            args: [randomUUID(), actionText, performedBy || 'Admin', id]
        })

        // ========== EMAIL NOTIFICATION LOGIC ==========
        
        // 1. Send email to Super Admin when complaint is forwarded
        if (status === 'Forwarded' && performedBy === 'Admin') {
            console.log(`[Email] Complaint forwarded - triggering super admin notification`)
            try {
                // Get super admin email from settings
                const settingsResult = await db.execute({
                    sql: 'SELECT value FROM settings WHERE key = ?',
                    args: ['super_admin_email']
                })
                const superAdminEmailRow = settingsResult.rows[0] as unknown as { value: string } | undefined
                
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
                const adminEmailResult = await db.execute({
                    sql: 'SELECT value FROM settings WHERE key = ?',
                    args: ['admin_email']
                })
                const adminEmailRow = adminEmailResult.rows[0] as unknown as { value: string } | undefined

                // Get latest Super Admin comment for decision
                const commentResult = await db.execute({
                    sql: 'SELECT text FROM comments WHERE request_id = ? AND author = ? ORDER BY timestamp DESC LIMIT 1',
                    args: [id, 'Super Admin']
                })
                const lastComment = commentResult.rows[0] as unknown as { text: string } | undefined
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

        // 4. Send emails when Admin rejects complaint
        if (status === 'Rejected' && performedBy === 'Admin') {
            console.log(`[Email] Complaint rejected by Admin - triggering student notification`)
            try {
                const { sendComplaintRejectedEmailByAdminToStudent } = await import('@/lib/mail')
                
                // Get Admin's latest comment for decision
                const commentResult = await db.execute({
                    sql: 'SELECT text FROM comments WHERE request_id = ? AND author = ? ORDER BY timestamp DESC LIMIT 1',
                    args: [id, 'Admin']
                })
                const lastComment = commentResult.rows[0] as unknown as { text: string } | undefined
                const adminDecisionComment = lastComment?.text || `Decision: Rejected by Admin due to invalid reasons / missing documents.`

                if (requestData) {
                    const origin = request.nextUrl.origin || 'http://localhost:3000'
                    const formLink = `${origin}/student`
                    
                    // Send email to student
                    await sendComplaintRejectedEmailByAdminToStudent(
                        requestData.email,
                        requestData.name,
                        requestData.usn,
                        adminDecisionComment,
                        formLink
                    )
                    console.log(`[Email] Admin rejection notification sent to student`)
                }
            } catch (mailErr) {
                console.error(`[Email] Error sending admin rejection notification:`, mailErr)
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

        const result = await db.execute({
            sql: 'SELECT * FROM block_requests WHERE id = ?',
            args: [id]
        })
        const blockRequest = result.rows[0]

        if (!blockRequest) {
            return NextResponse.json(
                { error: 'Request not found' },
                { status: 404 }
            )
        }

        // Get audit logs
        const auditResult = await db.execute({
            sql: 'SELECT * FROM audit_logs WHERE request_id = ? ORDER BY timestamp DESC',
            args: [id]
        })
        const auditLogs = auditResult.rows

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
        const result = await db.execute({
            sql: 'SELECT file_url FROM block_requests WHERE id = ?',
            args: [id]
        })
        const requestData = result.rows[0] as { file_url?: string } | undefined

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
        await db.execute({
            sql: 'DELETE FROM comments WHERE request_id = ?',
            args: [id]
        })

        // Delete audit logs
        await db.execute({
            sql: 'DELETE FROM audit_logs WHERE request_id = ?',
            args: [id]
        })
        
        // Delete student blocks (foreign key constraint)
        await db.execute({
            sql: 'DELETE FROM student_blocks WHERE request_id = ?',
            args: [id]
        })
        
        // Finally delete the main request
        await db.execute({
            sql: 'DELETE FROM block_requests WHERE id = ?',
            args: [id]
        })

        return NextResponse.json({ success: true, message: 'Request deleted successfully' })

    } catch (error) {
        console.error('Error deleting request:', error)
        return NextResponse.json(
            { error: 'Failed to delete request' },
            { status: 500 }
        )
    }
}
