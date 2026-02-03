import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001';

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth-token')?.value;

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const response = await fetch(`${BACKEND_URL}/reports/control-matrix/excel`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
      let backendMessage = 'Failed to generate report';
      try {
        const t = await response.text();
        if (t) backendMessage = t;
      } catch (e) { /* ignore */ }
      return NextResponse.json({ error: backendMessage }, { status: response.status });
    }

    const buffer = await response.arrayBuffer();
    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': 'attachment; filename="control-matrix.xlsx"',
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown backend error';
    return NextResponse.json({ error: `Backend unavailable: ${message}` }, { status: 502 });
  }
}
