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

    const stmt = db.prepare(`
        INSERT INTO files (id, filename, original_name, mime_type, file_size, file_data, uploaded_by)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `)

    stmt.run(id, filename, originalName, mimeType, fileSize, fileBuffer, uploadedBy)

    return id
}

/**
 * Get file data from database
 */
export function getFile(fileId: string): FileData | null {
    const stmt = db.prepare(`
        SELECT id, filename, original_name, mime_type, file_size, file_data, uploaded_by, created_at
        FROM files
        WHERE id = ?
    `)

    const file = stmt.get(fileId) as FileData | undefined

    return file || null
}

/**
 * Get file metadata without BLOB data
 */
export function getFileMetadata(fileId: string): FileMetadata | null {
    const stmt = db.prepare(`
        SELECT id, filename, original_name, mime_type, file_size, uploaded_by, created_at
        FROM files
        WHERE id = ?
    `)

    const metadata = stmt.get(fileId) as FileMetadata | undefined

    return metadata || null
}

/**
 * Delete file from database
 */
export function deleteFile(fileId: string): boolean {
    const stmt = db.prepare('DELETE FROM files WHERE id = ?')
    const result = stmt.run(fileId)

    return result.changes > 0
}

/**
 * Get all files with metadata
 */
export function getAllFiles(): FileMetadata[] {
    const stmt = db.prepare(`
        SELECT id, filename, original_name, mime_type, file_size, uploaded_by, created_at
        FROM files
        ORDER BY created_at DESC
    `)

    return stmt.all() as FileMetadata[]
}

/**
 * Get storage statistics
 */
export function getStorageStats() {
    const stmt = db.prepare(`
        SELECT 
            COUNT(*) as totalFiles,
            SUM(file_size) as totalSize,
            AVG(file_size) as avgFileSize,
            MAX(file_size) as largestFileSize
        FROM files
    `)

    const stats = stmt.get() as {
        totalFiles: number
        totalSize: number | null
        avgFileSize: number | null
        largestFileSize: number | null
    }

    // Get largest file info
    const largestStmt = db.prepare(`
        SELECT id, filename, file_size
        FROM files
        ORDER BY file_size DESC
        LIMIT 1
    `)

    const largestFile = largestStmt.get() as {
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
export function bulkDeleteFiles(fileIds: string[]): number {
    const placeholders = fileIds.map(() => '?').join(',')
    const stmt = db.prepare(`DELETE FROM files WHERE id IN (${placeholders})`)
    const result = stmt.run(...fileIds)

    return result.changes
}

/**
 * Sanitize filename to prevent path traversal
 */
function sanitizeFilename(filename: string): string {
    // Remove path separators and keep only the filename
    return filename.replace(/^.*[\\\/]/, '').replace(/[^a-zA-Z0-9._-]/g, '_')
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
