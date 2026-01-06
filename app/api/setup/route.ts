import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'
import bcrypt from 'bcryptjs'
import { randomUUID } from 'crypto'

export async function GET(request: NextRequest) {
    try {
        const results = []

        // Check if admin already exists
        const adminStmt = db.prepare('SELECT id FROM users WHERE username = ?')
        const admin = adminStmt.get('admin')

        if (!admin) {
            // Create admin user
            const hashedPassword = await bcrypt.hash('admin123', 10)
            const id = randomUUID()

            const insert = db.prepare(`
                INSERT INTO users (id, username, password_hash, role)
                VALUES (?, ?, ?, ?)
            `)

            insert.run(id, 'admin', hashedPassword, 'admin')
            results.push('Admin user created: admin / admin123')
        } else {
            results.push('Admin user already exists')
        }

        // Check if super-admin already exists
        const superAdminStmt = db.prepare('SELECT id FROM users WHERE username = ?')
        const superAdmin = superAdminStmt.get('superadmin')

        if (!superAdmin) {
            // Create super-admin user
            const hashedPassword = await bcrypt.hash('super123', 10)
            const id = randomUUID()

            const insert = db.prepare(`
                INSERT INTO users (id, username, password_hash, role)
                VALUES (?, ?, ?, ?)
            `)

            insert.run(id, 'superadmin', hashedPassword, 'super-admin')
            results.push('Super Admin user created: superadmin / super123')
        } else {
            results.push('Super Admin user already exists')
        }

        return NextResponse.json({ 
            success: true, 
            message: results.join('. ')
        })

    } catch (error) {
        console.error('Setup error:', error)
        return NextResponse.json(
            { error: 'Failed to setup users' },
            { status: 500 }
        )
    }
}
