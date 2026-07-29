import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'
import { randomUUID } from 'crypto'

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const {
            name,
            usn,
            email,
            phone,
            reason,
            fileUrl,
            githubUrl,
            githubScreenshotId,
            codingPlatform,
            codingProfileUrl,
            codingScreenshotId,
            skills,
            resumeId,
            codingPlan,
            placementCommitment
        } = body

        // Validate required fields
        if (!name || !usn || !email || !phone || !reason || !codingPlan || !placementCommitment) {
            return NextResponse.json(
                { error: 'All mandatory fields including Coding Preparation Plan and Placement Commitment are required' },
                { status: 400 }
            )
        }

        const id = randomUUID()
        const attachedFileId = fileUrl || null
        const skillsJson = Array.isArray(skills) ? JSON.stringify(skills) : (skills ? String(skills) : null)

        // Insert new block request with full student profile information
        await db.execute({
            sql: `INSERT INTO block_requests (
                id, name, usn, email, phone, reason, status, file_id,
                github_url, github_screenshot_id, coding_platform, coding_profile_url, coding_screenshot_id, skills, resume_id,
                coding_plan, placement_commitment
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            args: [
                id,
                name,
                usn,
                email,
                phone,
                reason,
                'Submitted',
                attachedFileId,
                githubUrl || null,
                githubScreenshotId || null,
                codingPlatform || null,
                codingProfileUrl || null,
                codingScreenshotId || null,
                skillsJson,
                resumeId || null,
                codingPlan,
                placementCommitment
            ]
        })

        // Create audit log
        await db.execute({
            sql: 'INSERT INTO audit_logs (id, action, performed_by, request_id) VALUES (?, ?, ?, ?)',
            args: [randomUUID(), `New block request submitted by ${name} (${usn})`, 'Student', id]
        })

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
