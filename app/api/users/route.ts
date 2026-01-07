import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'
import bcrypt from 'bcryptjs'
import { randomUUID } from 'crypto'
import { requireRole } from '@/lib/auth'

export async function GET(request: NextRequest) {
    try {
        // Only admins and super-admins can view users
        await requireRole(['admin', 'super-admin'])
        
        const result = await db.execute({
            sql: 'SELECT id, username, role, created_at FROM users ORDER BY created_at DESC',
            args: []
        })
        return NextResponse.json({ success: true, data: result.rows })
    } catch (error: any) {
        if (error.message === 'Unauthorized' || error.message === 'Forbidden') {
            return NextResponse.json({ error: error.message }, { status: 401 })
        }
        return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    try {
        // Both admins and super-admins can create users
        await requireRole(['admin', 'super-admin'])
        
        const body = await request.json()
        const { username, password, role } = body

        if (!username || !password || !role) {
            return NextResponse.json({ error: 'All fields required' }, { status: 400 })
        }

        // Validate role
        if (!['admin', 'super-admin'].includes(role)) {
            return NextResponse.json({ error: 'Invalid role' }, { status: 400 })
        }

        // Check unique
        const checkResult = await db.execute({
            sql: 'SELECT id FROM users WHERE username = ?',
            args: [username]
        })
        if (checkResult.rows.length > 0) {
            return NextResponse.json({ error: 'Username already exists' }, { status: 409 })
        }

        const hashedPassword = await bcrypt.hash(password, 10)
        const id = randomUUID()

        await db.execute({
            sql: 'INSERT INTO users (id, username, password_hash, role) VALUES (?, ?, ?, ?)',
            args: [id, username, hashedPassword, role]
        })

        return NextResponse.json({ success: true, message: 'User created' })
    } catch (error: any) {
        if (error.message === 'Unauthorized' || error.message === 'Forbidden') {
            return NextResponse.json({ error: error.message }, { status: 401 })
        }
        return NextResponse.json({ error: 'Failed to create user' }, { status: 500 })
    }
}

export async function DELETE(request: NextRequest) {
    try {
        // Only super-admins can delete users
        await requireRole(['super-admin'])
        
        const { searchParams } = new URL(request.url)
        const id = searchParams.get('id')

        if (!id) {
            return NextResponse.json({ error: 'ID required' }, { status: 400 })
        }

        await db.execute({
            sql: 'DELETE FROM users WHERE id = ?',
            args: [id]
        })

        return NextResponse.json({ success: true, message: 'User deleted' })
    } catch (error: any) {
        if (error.message === 'Unauthorized' || error.message === 'Forbidden') {
            return NextResponse.json({ error: error.message }, { status: 401 })
        }
        return NextResponse.json({ error: 'Failed to delete user' }, { status: 500 })
    }
}

