import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { cookies } from 'next/headers';

// POST /api/v1/evidence
export async function POST(request: Request) {
    try {
        const cookieStore = await cookies();
        const userCookie = cookieStore.get('auth-user');

        if (!userCookie) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = JSON.parse(userCookie.value);
        if (!user.organizationId) {
            return NextResponse.json({ error: 'Organization context required' }, { status: 400 });
        }

        const body = await request.json();
        const { title, control_id, task_id, file_url, file_name, file_size, description } = body;

        if (!title && !file_name) {
            return NextResponse.json({ error: 'Title or File Name required' }, { status: 400 });
        }

        // Verify control ownership if needed, but for now allow upload
        const evidence = await prisma.evidence.create({
            data: {
                title: title || file_name,
                description,
                fileName: file_name,
                fileUrl: file_url,
                fileSize: file_size,
                type: 'MANUAL',
                status: 'SUBMITTED',
                organizationId: user.organizationId,
                controlId: control_id,
                taskId: task_id,
                uploadedById: user.id
            }
        });

        // Update task if exists
        if (task_id) {
            await prisma.evidenceTask.update({
                where: { id: task_id },
                data: { status: 'SUBMITTED' }
            });
        }

        return NextResponse.json({ data: evidence }, { status: 201 });

    } catch (error) {
        console.error('Create evidence error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
