import nodemailer from 'nodemailer'

// Generic email function for custom emails
export async function sendEmail({ to, subject, html }: { to: string; subject: string; html: string }) {
    console.log(`[Mail] Attempting to send email to ${to}...`)

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.error('[Mail] ERROR: EMAIL_USER or EMAIL_PASS not found in environment variables.')
        return { success: false, error: 'Environment variables missing' }
    }

    const transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 587,
        secure: false,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    })

    const mailOptions = {
        from: `"CDC Support" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        html,
    }

    try {
        await transporter.sendMail(mailOptions)
        console.log(`[Mail] Email successfully sent to ${to}`)
        return { success: true }
    } catch (error) {
        console.error('[Mail] Error sending email:', error)
        return { success: false, error }
    }
}

export async function sendNotificationEmail(to: string, name: string, status: string, comments: string, blockedUntil: string | null = null) {
    console.log(`[Mail] Attempting to send email to ${to}...`)

    // Ensure these are defined in your .env file
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.error('[Mail] ERROR: EMAIL_USER or EMAIL_PASS not found in environment variables.')
        return { success: false, error: 'Environment variables missing' }
    }

    const transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 587,
        secure: false, // Must be false for port 587
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    })

    const statusText = status === 'Resolved' ? 'Accepted' : 'Rejected'

    const blockInfo = blockedUntil 
        ? `<div style="background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; border-radius: 5px; margin: 15px 0;">
            <strong>⚠️ Access Restriction:</strong><br/>
            Your access has been restricted until <strong>${new Date(blockedUntil).toLocaleDateString()}</strong>.
            You will not be able to access superset portal  until this date.
        </div>`
        : ''

    const mailOptions = {
        from: `"CDC Support" <${process.env.EMAIL_USER}>`,
        to,
        subject: `Update on your Request: ${statusText}${blockedUntil ? ' - Access Restricted' : ''}`,
        html: `
            <div style="font-family: sans-serif; padding: 20px;">
                <h2>Request Update: ${statusText}</h2>
                <p>Hello ${name},</p>
                <p>Your request status has been updated to: <strong>${statusText}</strong></p>
                <div style="background: #f0f7ff; padding: 15px; border-radius: 5px; margin: 10px 0;">
                    <strong>Super Admin Comments:</strong><br/>
                    ${comments || "No comments provided."}
                </div>
                ${blockInfo}
                <p>Regards,<br/>CDC Support Team</p>
            </div>
        `,
    }

    try {
        await transporter.sendMail(mailOptions)
        console.log(`[Mail] Email successfully sent to ${to}`)
        return { success: true }
    } catch (error) {
        console.error('[Mail] Error sending email:', error)
        return { success: false, error }
    }
}

// Send email when complaint is forwarded to super admin
export async function sendComplaintForwardedEmail(
    superAdminEmail: string,
    studentName: string,
    studentUSN: string,
    studentEmail: string,
    reason: string,
    submissionDate: string
) {
    console.log(`[Mail] Sending complaint forwarded email to ${superAdminEmail}...`)

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.error('[Mail] ERROR: EMAIL_USER or EMAIL_PASS not found in environment variables.')
        return { success: false, error: 'Environment variables missing' }
    }

    const transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 587,
        secure: false,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    })

    const mailOptions = {
        from: `"CDC Admin System" <${process.env.EMAIL_USER}>`,
        to: superAdminEmail,
        subject: '🔔 New Complaint Forwarded for Review',
        html: `
            <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f9fafb;">
                <div style="background: white; border-radius: 8px; padding: 30px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                    <h2 style="color: #1f2937; margin-top: 0; border-bottom: 3px solid #3b82f6; padding-bottom: 10px;">
                        New Complaint Forwarded for Review
                    </h2>
                    
                    <p style="color: #4b5563; font-size: 16px;">Dear Super Admin,</p>
                    
                    <p style="color: #4b5563;">A new complaint has been escalated to you for review and decision.</p>
                    
                    <div style="background: #eff6ff; border-left: 4px solid #3b82f6; padding: 20px; margin: 20px 0; border-radius: 4px;">
                        <h3 style="color: #1e40af; margin-top: 0; font-size: 16px;">Student Details</h3>
                        <table style="width: 100%; border-collapse: collapse;">
                            <tr>
                                <td style="padding: 8px 0; color: #6b7280; font-weight: 600;">Name:</td>
                                <td style="padding: 8px 0; color: #1f2937;">${studentName}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; color: #6b7280; font-weight: 600;">USN:</td>
                                <td style="padding: 8px 0; color: #1f2937; font-weight: 700;">${studentUSN}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; color: #6b7280; font-weight: 600;">Email:</td>
                                <td style="padding: 8px 0; color: #1f2937;">${studentEmail}</td>
                            </tr>
                        </table>
                    </div>
                    
                    <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 20px; margin: 20px 0; border-radius: 4px;">
                        <h3 style="color: #92400e; margin-top: 0; font-size: 16px;">Complaint Reason</h3>
                        <p style="color: #78350f; margin: 0; line-height: 1.6;">${reason}</p>
                    </div>
                    
                    <div style="margin: 20px 0; padding: 15px; background: #f3f4f6; border-radius: 4px;">
                        <p style="margin: 0; color: #6b7280; font-size: 14px;">
                            <strong>Submitted on:</strong> ${new Date(submissionDate).toLocaleString()}
                        </p>
                    </div>
                    
                    <div style="text-align: center; margin-top: 30px;">
                        <a href="http://localhost:3000/dashboard/super-admin" 
                           style="display: inline-block; background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: 600; box-shadow: 0 2px 4px rgba(59, 130, 246, 0.3);">
                            View Complaint in Dashboard
                        </a>
                    </div>
                    
                    <p style="color: #6b7280; font-size: 14px; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
                        Best regards,<br/>
                        <strong>CDC Admin System</strong>
                    </p>
                </div>
            </div>
        `,
    }

    try {
        await transporter.sendMail(mailOptions)
        console.log(`[Mail] Complaint forwarded email sent to ${superAdminEmail}`)
        return { success: true }
    } catch (error) {
        console.error('[Mail] Error sending complaint forwarded email:', error)
        return { success: false, error }
    }
}

// Send email to student when complaint is resolved
export async function sendComplaintResolvedEmailToStudent(
    studentEmail: string,
    studentName: string,
    studentUSN: string,
    decision: string,
    revokeDate: string | null
) {
    console.log(`[Mail] Sending complaint resolved email to student ${studentEmail}...`)

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.error('[Mail] ERROR: EMAIL_USER or EMAIL_PASS not found in environment variables.')
        return { success: false, error: 'Environment variables missing' }
    }

    const transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 587,
        secure: false,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    })

    const blockInfo = revokeDate
        ? `<div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 20px; margin: 20px 0; border-radius: 4px;">
            <h3 style="color: #92400e; margin-top: 0; font-size: 16px;">⚠️ Important Notice</h3>
            <p style="color: #78350f; margin: 0;">
                Your access has been restricted until <strong>${new Date(revokeDate).toLocaleDateString()}</strong>.
                You will not be able to access superset  until this date.
            </p>
        </div>`
        : ''

    const mailOptions = {
        from: `"CDC Administration" <${process.env.EMAIL_USER}>`,
        to: studentEmail,
        subject: '✅ Your Complaint Has Been Resolved',
        html: `
            <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f9fafb;">
                <div style="background: white; border-radius: 8px; padding: 30px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                    <h2 style="color: #1f2937; margin-top: 0; border-bottom: 3px solid #10b981; padding-bottom: 10px;">
                        Your Complaint Has Been Resolved
                    </h2>
                    
                    <p style="color: #4b5563; font-size: 16px;">Dear ${studentName},</p>
                    
                    <p style="color: #4b5563;">Your complaint (USN: <strong>${studentUSN}</strong>) has been reviewed and resolved by the administration.</p>
                    
                    <div style="background: #d1fae5; border-left: 4px solid #10b981; padding: 20px; margin: 20px 0; border-radius: 4px;">
                        <h3 style="color: #065f46; margin-top: 0; font-size: 16px;">Decision</h3>
                        <p style="color: #047857; margin: 0; line-height: 1.6;">${decision}</p>
                    </div>
                    
                    ${blockInfo}
                    
                    <p style="color: #6b7280; margin-top: 30px;">
                        If you have any questions or concerns regarding this decision, please contact the administration office.
                    </p>
                    
                    <p style="color: #6b7280; font-size: 14px; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
                        Best regards,<br/>
                        <strong>CDC Administration</strong>
                    </p>
                </div>
            </div>
        `,
    }

    try {
        await transporter.sendMail(mailOptions)
        console.log(`[Mail] Complaint resolved email sent to student ${studentEmail}`)
        return { success: true }
    } catch (error) {
        console.error('[Mail] Error sending student resolution email:', error)
        return { success: false, error }
    }
}

// Send email to admin when super admin resolves complaint
export async function sendComplaintResolvedEmailToAdmin(
    adminEmail: string,
    studentName: string,
    studentUSN: string,
    decision: string,
    revokeDate: string | null
) {
    console.log(`[Mail] Sending complaint resolved notification to admin ${adminEmail}...`)

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.error('[Mail] ERROR: EMAIL_USER or EMAIL_PASS not found in environment variables.')
        return { success: false, error: 'Environment variables missing' }
    }

    const transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 587,
        secure: false,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    })

    const blockInfo = revokeDate
        ? `<div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 20px; margin: 20px 0; border-radius: 4px;">
            <h3 style="color: #92400e; margin-top: 0; font-size: 16px;">⚠️ Action Required</h3>
            <p style="color: #78350f; margin: 0;">
                Student access has been blocked until <strong>${new Date(revokeDate).toLocaleDateString()}</strong>.
                Please ensure this restriction is enforced in the system.
            </p>
        </div>`
        : ''

    const mailOptions = {
        from: `"CDC Admin System" <${process.env.EMAIL_USER}>`,
        to: adminEmail,
        subject: '📋 Complaint Resolved by Super Admin',
        html: `
            <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f9fafb;">
                <div style="background: white; border-radius: 8px; padding: 30px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                    <h2 style="color: #1f2937; margin-top: 0; border-bottom: 3px solid #8b5cf6; padding-bottom: 10px;">
                        Complaint Resolved by Super Admin
                    </h2>
                    
                    <p style="color: #4b5563; font-size: 16px;">Dear Admin,</p>
                    
                    <p style="color: #4b5563;">A complaint has been reviewed and resolved by the Super Admin.</p>
                    
                    <div style="background: #eff6ff; border-left: 4px solid #3b82f6; padding: 20px; margin: 20px 0; border-radius: 4px;">
                        <h3 style="color: #1e40af; margin-top: 0; font-size: 16px;">Student Details</h3>
                        <table style="width: 100%; border-collapse: collapse;">
                            <tr>
                                <td style="padding: 8px 0; color: #6b7280; font-weight: 600;">Name:</td>
                                <td style="padding: 8px 0; color: #1f2937;">${studentName}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; color: #6b7280; font-weight: 600;">USN:</td>
                                <td style="padding: 8px 0; color: #1f2937; font-weight: 700;">${studentUSN}</td>
                            </tr>
                        </table>
                    </div>
                    
                    <div style="background: #d1fae5; border-left: 4px solid #10b981; padding: 20px; margin: 20px 0; border-radius: 4px;">
                        <h3 style="color: #065f46; margin-top: 0; font-size: 16px;">Resolution</h3>
                        <p style="color: #047857; margin: 0; line-height: 1.6;">${decision}</p>
                    </div>
                    
                    ${blockInfo}
                    
                    <p style="color: #6b7280; font-size: 14px; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
                        Best regards,<br/>
                        <strong>CDC Admin System</strong>
                    </p>
                </div>
            </div>
        `,
    }

    try {
        await transporter.sendMail(mailOptions)
        console.log(`[Mail] Complaint resolved notification sent to admin ${adminEmail}`)
        return { success: true }
    } catch (error) {
        console.error('[Mail] Error sending admin notification email:', error)
        return { success: false, error }
    }
}

// Send email to student when complaint is rejected at the Admin level
export async function sendComplaintRejectedEmailByAdminToStudent(
    studentEmail: string,
    studentName: string,
    studentUSN: string,
    adminComment: string,
    formLink: string
) {
    console.log(`[Mail] Sending complaint rejected email (Admin level) to student ${studentEmail}...`)

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.error('[Mail] ERROR: EMAIL_USER or EMAIL_PASS not found in environment variables.')
        return { success: false, error: 'Environment variables missing' }
    }

    const transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 587,
        secure: false,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    })

    const mailOptions = {
        from: `"CDC Administration" <${process.env.EMAIL_USER}>`,
        to: studentEmail,
        subject: '❌ Update on your CDC Request: Rejected',
        html: `
            <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f9fafb;">
                <div style="background: white; border-radius: 8px; padding: 30px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); border-top: 4px solid #ef4444;">
                    <h2 style="color: #ef4444; margin-top: 0; padding-bottom: 10px;">
                        Request Status: Rejected
                    </h2>
                    
                    <p style="color: #4b5563; font-size: 16px;">Dear ${studentName},</p>
                    
                    <p style="color: #4b5563;">Your unblocking request (USN: <strong>${studentUSN}</strong>) has been reviewed by the CDC Administration and has been <strong>rejected</strong> due to invalid reasons or incomplete documentation.</p>
                    
                    <div style="background: #fef2f2; border-left: 4px solid #ef4444; padding: 20px; margin: 20px 0; border-radius: 4px;">
                        <h3 style="color: #991b1b; margin-top: 0; font-size: 15px;">Reason for Rejection / Admin Comments:</h3>
                        <p style="color: #b91c1c; margin: 0; line-height: 1.6;">${adminComment}</p>
                    </div>

                    <div style="background: #eff6ff; border-left: 4px solid #3b82f6; padding: 20px; margin: 20px 0; border-radius: 4px;">
                        <h3 style="color: #1e40af; margin-top: 0; font-size: 15px;">ℹ️ Next Steps</h3>
                        <p style="color: #1e3a8a; margin: 0; line-height: 1.6;">
                            Please submit a new request with the required additional documents and correct details using the link below.
                        </p>
                    </div>
                    
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${formLink}" 
                           style="display: inline-block; background: #2563eb; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: 600; box-shadow: 0 2px 4px rgba(37, 99, 235, 0.3); transition: background-color 0.2s;">
                            Resubmit Request & Upload Documents
                        </a>
                    </div>
                    
                    <p style="color: #6b7280; font-size: 13px; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
                        This is an automated message from the CDC Administration System. If you have further queries, please visit the CDC office directly.
                    </p>
                </div>
            </div>
        `,
    }

    try {
        await transporter.sendMail(mailOptions)
        console.log(`[Mail] Complaint rejected email sent to student ${studentEmail}`)
        return { success: true }
    } catch (error) {
        console.error('[Mail] Error sending student rejection email:', error)
        return { success: false, error }
    }
}
