import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { existsSync } from 'fs';

// Configure max file size (50MB to handle ZIP files)
const MAX_FILE_SIZE = 50 * 1024 * 1024;

// Allowed file extensions
const ALLOWED_EXTENSIONS = [
    // Documents
    '.pdf', '.doc', '.docx', '.txt', '.rtf',
    // Spreadsheets
    '.xls', '.xlsx', '.csv', '.numbers',
    // Images
    '.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg', '.bmp',
    // Archives
    '.zip', '.rar', '.7z', '.tar', '.gz',
    // Presentations
    '.ppt', '.pptx', '.key',
    // Other
    '.json', '.xml', '.yaml', '.yml', '.log'
];

// Export config to allow larger body size
export const config = {
    api: {
        bodyParser: false,
    },
};

export async function POST(request: NextRequest) {
    try {
        let formData;
        try {
            formData = await request.formData();
        } catch (formError: any) {
            console.error('FormData parse error:', formError);
            return NextResponse.json(
                { success: false, error: 'Failed to parse form data. File may be too large.' },
                { status: 400 }
            );
        }

        const files = formData.getAll('files') as File[];
        const taskId = formData.get('taskId') as string || 'general';
        const organizationId = formData.get('organizationId') as string || 'default';

        if (!files || files.length === 0) {
            return NextResponse.json(
                { success: false, error: 'No files provided' },
                { status: 400 }
            );
        }

        // Sanitize organizationId to prevent path traversal
        const safeOrgId = organizationId.replace(/[^a-zA-Z0-9-_]/g, '_');

        // Create upload directory if it doesn't exist
        const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'evidence', safeOrgId);

        try {
            if (!existsSync(uploadDir)) {
                await mkdir(uploadDir, { recursive: true });
            }
        } catch (dirError: any) {
            console.error('Directory creation error:', dirError);
            return NextResponse.json(
                { success: false, error: 'Failed to create upload directory' },
                { status: 500 }
            );
        }

        const uploadedFiles = [];
        const errors = [];

        for (const file of files) {
            try {
                // Get file extension
                const ext = path.extname(file.name).toLowerCase();

                // Validate file extension
                if (!ALLOWED_EXTENSIONS.includes(ext)) {
                    errors.push(`${file.name}: File type '${ext}' not allowed`);
                    continue;
                }

                // Validate file size
                if (file.size > MAX_FILE_SIZE) {
                    errors.push(`${file.name}: File too large (max 50MB)`);
                    continue;
                }

                // Generate unique filename
                const timestamp = Date.now();
                const randomSuffix = Math.random().toString(36).substring(2, 8);
                const safeFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
                const uniqueFileName = `${timestamp}-${randomSuffix}-${safeFileName}`;
                const filePath = path.join(uploadDir, uniqueFileName);

                // Get file bytes
                let bytes;
                try {
                    bytes = await file.arrayBuffer();
                } catch (readError: any) {
                    console.error('File read error:', readError);
                    errors.push(`${file.name}: Failed to read file data`);
                    continue;
                }

                // Write file to disk
                const buffer = Buffer.from(bytes);

                // Calculate hash (SHA-256) for evidence integrity
                const crypto = require('crypto');
                const hashSum = crypto.createHash('sha256');
                hashSum.update(buffer);
                const fileHash = hashSum.digest('hex');

                try {
                    await writeFile(filePath, buffer);
                } catch (writeError: any) {
                    console.error('File write error:', writeError);
                    errors.push(`${file.name}: Failed to save file`);
                    continue;
                }

                // Store file metadata
                uploadedFiles.push({
                    id: `${timestamp}-${randomSuffix}`,
                    originalName: file.name,
                    storedName: uniqueFileName,
                    size: file.size,
                    type: file.type || 'application/octet-stream',
                    path: `/uploads/evidence/${safeOrgId}/${uniqueFileName}`,
                    taskId: taskId,
                    uploadedAt: new Date().toISOString(),
                    fileHash: fileHash
                });
            } catch (fileError: any) {
                console.error('File processing error:', fileError);
                errors.push(`${file.name}: Processing failed`);
            }
        }

        // Return success even if some files failed
        return NextResponse.json({
            success: uploadedFiles.length > 0,
            files: uploadedFiles,
            errors: errors.length > 0 ? errors : undefined,
            message: uploadedFiles.length > 0
                ? `${uploadedFiles.length} file(s) uploaded successfully`
                : 'No files were uploaded'
        });

    } catch (error: any) {
        console.error('Upload error:', error);
        return NextResponse.json(
            { success: false, error: error.message || 'Upload failed' },
            { status: 500 }
        );
    }
}

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const organizationId = searchParams.get('organizationId') || 'default';

        // Return info about the upload endpoint
        return NextResponse.json({
            success: true,
            maxFileSize: '50MB',
            allowedExtensions: ALLOWED_EXTENSIONS,
            message: 'Use POST to upload files'
        });

    } catch (error: any) {
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}
