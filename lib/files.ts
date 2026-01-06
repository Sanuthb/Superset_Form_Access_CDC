// File utility functions for BLOB storage
import db from './db'
import { randomUUID } from 'crypto'

export interface FileMetadata {
    id: string
    filename: string
    original_name: string
    mime_type: string
    file_size: number
    uploaded_by?: string
    created_at: string
}

export interface FileData extends FileMetadata {
    file_data: Buffer
}

/**
 * Store file as BLOB in database
 */
export async function storeFile(
    fileBuffer: Buffer,
    originalName: string,
    mimeType: string,
    uploadedBy?: string
): Promise<string> {
    const id = randomUUID()
    const filename = sanitizeFilename(originalName)
    const fileSize = fileBuffer.length

    // Convert Buffer to Uint8Array for Turso compatibility
    const fileData = new Uint8Array(fileBuffer)

    await db.execute({
        sql: 'INSERT INTO files (id, filename, original_name, mime_type, file_size, file_data, uploaded_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
        args: [id, filename, originalName, mimeType, fileSize, fileData, uploadedBy || null]
    })

    return id
}

/**
 * Get file data from database
 */
export async function getFile(fileId: string): Promise<FileData | null> {
    const result = await db.execute({
        sql: 'SELECT id, filename, original_name, mime_type, file_size, file_data, uploaded_by, created_at FROM files WHERE id = ?',
        args: [fileId]
    })

    const file = result.rows[0] as unknown as FileData | undefined

    return file || null
}

/**
 * Get file metadata without BLOB data
 */
export async function getFileMetadata(fileId: string): Promise<FileMetadata | null> {
    const result = await db.execute({
        sql: 'SELECT id, filename, original_name, mime_type, file_size, uploaded_by, created_at FROM files WHERE id = ?',
        args: [fileId]
    })

    const metadata = result.rows[0] as unknown as FileMetadata | undefined

    return metadata || null
}

/**
 * Delete file from database
 */
export async function deleteFile(fileId: string): Promise<boolean> {
    const result = await db.execute({
        sql: 'DELETE FROM files WHERE id = ?',
        args: [fileId]
    })

    return (result.rowsAffected || 0) > 0
}

/**
 * Get all files with metadata
 */
export async function getAllFiles(): Promise<FileMetadata[]> {
    const result = await db.execute({
        sql: 'SELECT id, filename, original_name, mime_type, file_size, uploaded_by, created_at FROM files ORDER BY created_at DESC',
        args: []
    })

    return result.rows as unknown as FileMetadata[]
}

/**
 * Get storage statistics
 */
export async function getStorageStats() {
    const statsResult = await db.execute({
        sql: 'SELECT COUNT(*) as totalFiles, SUM(file_size) as totalSize, AVG(file_size) as avgFileSize, MAX(file_size) as largestFileSize FROM files',
        args: []
    })

    const stats = statsResult.rows[0] as unknown as {
        totalFiles: number
        totalSize: number | null
        avgFileSize: number | null
        largestFileSize: number | null
    }

    // Get largest file info
    const largestResult = await db.execute({
        sql: 'SELECT id, filename, file_size FROM files ORDER BY file_size DESC LIMIT 1',
        args: []
    })

    const largestFile = largestResult.rows[0] as unknown as {
        id: string
        filename: string
        file_size: number
    } | undefined

    return {
        totalFiles: stats.totalFiles || 0,
        totalSize: stats.totalSize || 0,
        avgFileSize: stats.avgFileSize || 0,
        largestFile: largestFile || null
    }
}

/**
 * Delete multiple files
 */
export async function bulkDeleteFiles(fileIds: string[]): Promise<number> {
    let deletedCount = 0
    
    for (const fileId of fileIds) {
        const result = await db.execute({
            sql: 'DELETE FROM files WHERE id = ?',
            args: [fileId]
        })
        deletedCount += (result.rowsAffected || 0)
    }

    return deletedCount
}

/**
 * Sanitize filename to prevent path traversal
 */
function sanitizeFilename(filename: string): string {
    // Remove path separators and keep only the filename
    return filename.replace(/^.*[\\/]/, '').replace(/[^a-zA-Z0-9._-]/g, '_')
}

/**
 * Format file size for display
 */
export function formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes'
    
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}

/**
 * Validate file type
 */
export function isValidFileType(mimeType: string): boolean {
    const allowedTypes = [
        'application/pdf',
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/gif',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ]

    return allowedTypes.includes(mimeType)
}

/**
 * Validate file size (max 10MB)
 */
export function isValidFileSize(bytes: number): boolean {
    const maxSize = 10 * 1024 * 1024 // 10MB
    return bytes <= maxSize
}
