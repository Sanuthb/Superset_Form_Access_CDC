import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'

export async function GET(request: NextRequest) {
    try {
        console.log('[Migration] Starting database migration...')

        // Check if columns already exist
        const tableInfo = db.prepare("PRAGMA table_info(block_requests)").all() as Array<{ name: string }>
        const columnNames = tableInfo.map(col => col.name)

        let migrationsApplied = []

        // Add revoke_date column if it doesn't exist
        if (!columnNames.includes('revoke_date')) {
            console.log('[Migration] Adding revoke_date column...')
            db.prepare('ALTER TABLE block_requests ADD COLUMN revoke_date TEXT').run()
            migrationsApplied.push('Added revoke_date column')
        } else {
            console.log('[Migration] revoke_date column already exists')
        }

        // Add super_admin_decision column if it doesn't exist
        if (!columnNames.includes('super_admin_decision')) {
            console.log('[Migration] Adding super_admin_decision column...')
            db.prepare('ALTER TABLE block_requests ADD COLUMN super_admin_decision TEXT').run()
            migrationsApplied.push('Added super_admin_decision column')
        } else {
            console.log('[Migration] super_admin_decision column already exists')
        }

        // Add file_id column if it doesn't exist
        if (!columnNames.includes('file_id')) {
            console.log('[Migration] Adding file_id column...')
            db.prepare('ALTER TABLE block_requests ADD COLUMN file_id TEXT').run()
            migrationsApplied.push('Added file_id column')
        } else {
            console.log('[Migration] file_id column already exists')
        }

        if (migrationsApplied.length === 0) {
            return NextResponse.json({ 
                success: true, 
                message: 'Database is already up to date. No migrations needed.',
                currentColumns: columnNames
            })
        }

        console.log('[Migration] Migration completed successfully!')
        
        return NextResponse.json({ 
            success: true, 
            message: 'Database migration completed successfully!',
            migrationsApplied,
            currentColumns: db.prepare("PRAGMA table_info(block_requests)").all()
        })

    } catch (error) {
        console.error('[Migration] Error during migration:', error)
        return NextResponse.json(
            { error: 'Failed to migrate database', details: String(error) },
            { status: 500 }
        )
    }
}
