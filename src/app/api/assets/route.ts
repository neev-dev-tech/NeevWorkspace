import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
    try {
        const assets = await prisma.asset.findMany({
            include: {
                controls: {
                    include: {
                        control: {
                            select: {
                                id: true,
                                controlCode: true,
                                title: true,
                            }
                        }
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        return NextResponse.json({ assets });
    } catch (error) {
        console.error('Failed to fetch assets:', error);
        return NextResponse.json({ assets: [] });
    }
}
