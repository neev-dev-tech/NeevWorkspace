import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { cookies } from 'next/headers';

// GET /api/v1/reports/framework/[id]
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const cookieStore = await cookies();
        const userCookie = cookieStore.get('auth-user');

        if (!userCookie) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = JSON.parse(userCookie.value);

        const framework = await prisma.framework.findFirst({
            where: {
                id,
                organizationId: user.organizationId
            },
            include: {
                // Assuming we want a summary of controls & status
                // Since direct relation 'controls' is FrameworkControl (libraries),
                // we need to see how instantiated controls map to it.
                // Instantiated controls map via ControlFrameworkMapping -> FrameworkControl -> Framework
                frameworkControls: {
                    include: {
                        mappings: { // ControlFrameworkMapping
                            include: {
                                control: true // The instantiated control
                            }
                        }
                    }
                }
            }
        });

        if (!framework) {
            // Try fetching if it's a generic framework without orgId check?
            // For now assume all relevant frameworks have an org entry or we query distinctly.
            return NextResponse.json({ error: 'Framework not found' }, { status: 404 });
        }

        // Aggregate stats
        let totalControls = 0;
        let implemented = 0;
        let automated = 0;

        const controlsData = framework.frameworkControls.map(fc => {
            // Find if any instantiated control maps to this
            const mapping = fc.mappings.find(m => m.control.organizationId === user.organizationId);
            const control = mapping?.control;

            totalControls++;
            if (control && (control.status === 'ACTIVE' || control.status === 'IMPLEMENTED')) implemented++;
            if (control && control.automationPossible) automated++;

            return {
                code: fc.code,
                title: fc.title,
                status: control?.status || 'NOT_IMPLEMENTED',
                automated: control?.automationPossible || false
            };
        });

        const report = {
            framework: framework.name,
            version: framework.version,
            summary: {
                total_controls: totalControls,
                implemented_controls: implemented,
                automation_coverage: totalControls > 0 ? Math.round((automated / totalControls) * 100) : 0,
                readiness_score: totalControls > 0 ? Math.round((implemented / totalControls) * 100) : 0
            },
            details: controlsData
        };

        return NextResponse.json({ data: report });

    } catch (error) {
        console.error('Fetch report error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
