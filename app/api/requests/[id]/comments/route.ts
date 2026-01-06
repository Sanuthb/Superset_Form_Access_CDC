import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'
import { randomUUID } from 'crypto'

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params
        const body = await request.json()
        const { text, author } = body

        if (!text || !author) {
            return NextResponse.json(
                { error: 'Comment text and author are required' },
                { status: 400 }
            )
        }

        const commentId = randomUUID()
        await db.execute({
            sql: 'INSERT INTO comments (id, text, author, request_id) VALUES (?, ?, ?, ?)',
            args: [commentId, text, author, id]
        })

        return NextResponse.json({ success: true, message: ' Comment added successfully' })
    } catch (error) {
        console.error('Error adding comment:', error)
        return NextResponse.json(
            { error: 'Failed to add comment' },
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
            sql: 'SELECT * FROM comments WHERE request_id = ? ORDER BY timestamp DESC',
            args: [id]
        })

        return NextResponse.json({ success: true, data: result.rows })
    } catch (error) {
        console.error('Error fetching comments:', error)
        return NextResponse.json(
            { error: 'Failed to fetch comments' },
            { status: 500 }
        )
    }
}
