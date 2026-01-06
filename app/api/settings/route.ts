import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'
import { requireRole } from '@/lib/auth'

// GET - Fetch all settings
export async function GET(request: NextRequest) {
    try {
        await requireRole(['admin', 'super-admin'])
        
        const result = await db.execute({
            sql: 'SELECT key, value FROM settings',
            args: []
        })
        const rows = result.rows as unknown as Array<{ key: string; value: string }>
        
        // Convert to key-value object
        const settings: Record<string, string> = {}
        rows.forEach(row => {
            settings[row.key] = row.value
        })
        
        return NextResponse.json({ success: true, data: settings })
    } catch (error: any) {
        if (error.message === 'Unauthorized' || error.message === 'Forbidden') {
            return NextResponse.json({ error: error.message }, { status: 401 })
        }
        return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 })
    }
}

// PUT - Update settings
export async function PUT(request: NextRequest) {
    try {
        await requireRole(['admin', 'super-admin'])
        
        const body = await request.json()
        const { admin_email, super_admin_email } = body
        
        if (!admin_email || !super_admin_email) {
            return NextResponse.json({ 
                error: 'Both admin_email and super_admin_email are required' 
            }, { status: 400 })
        }
        
        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(admin_email) || !emailRegex.test(super_admin_email)) {
            return NextResponse.json({ 
                error: 'Invalid email format' 
            }, { status: 400 })
        }
        
        //  Update settings (note: Turso may not support ON CONFLICT, so we'll use a workaround)
        await db.execute({
            sql: "INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, datetime('now'))",
            args: ['admin_email', admin_email]
        })
        
        await db.execute({
            sql: "INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, datetime('now'))",
            args: ['super_admin_email', super_admin_email]
        })
        
        return NextResponse.json({ 
            success: true, 
            message: 'Settings updated successfully' 
        })
    } catch (error: any) {
        if (error.message === 'Unauthorized' || error.message === 'Forbidden') {
            return NextResponse.json({ error: error.message }, { status: 401 })
        }
        console.error('Settings update error:', error)
        return NextResponse.json({ 
            error: 'Failed to update settings' 
        }, { status: 500 })
    }
}
