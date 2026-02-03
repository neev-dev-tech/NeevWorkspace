import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const type = searchParams.get('type');
    const status = searchParams.get('status');
    const limit = parseInt(searchParams.get('limit') || '10');

    // Fetch from real database instead of broken proxy
    const reports = await prisma.report.findMany({
      where: {
        ...(type && { type }),
        ...(status && { status }),
      },
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        createdBy: {
          select: {
            fullName: true,
            email: true,
          }
        }
      }
    });

    return NextResponse.json({ reports });
  } catch (error) {
    console.error('Reports API error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, title, description, organizationId, createdById } = body;

    // Create a new report record in the database
    const report = await prisma.report.create({
      data: {
        type: type || 'EXECUTIVE_SUMMARY',
        title: title || `Untitled Report - ${new Date().toLocaleDateString()}`,
        description: description || '',
        organization: { connect: { id: organizationId || '11111111-1111-1111-1111-111111111111' } },
        ...(createdById && { createdBy: { connect: { id: createdById } } }),
        status: 'DRAFT',
      },
    });

    return NextResponse.json(report);
  } catch (error) {
    console.error('Generate report error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
