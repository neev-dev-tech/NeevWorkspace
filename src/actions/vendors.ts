'use server';

// Mock Database
export interface Vendor {
    id: string;
    name: string;
    category: string;
    riskLevel: string;
    status: string;
    dataAccess: string | null;
    lastAssessedAt: Date | null;
    createdAt: Date;
    organizationId: string;
}

let mockVendors: Vendor[] = [
    {
        id: 'v1',
        name: 'AWS',
        category: 'Cloud Provider',
        riskLevel: 'MEDIUM',
        status: 'ASSESSED',
        dataAccess: JSON.stringify(['PII', 'Financial']),
        lastAssessedAt: new Date(),
        createdAt: new Date(),
        organizationId: 'org1'
    }
];

export async function getVendors(organizationId: string) {
    if (!organizationId) return [];
    return mockVendors;
}

export async function getVendor(id: string) {
    const vendor = mockVendors.find(v => v.id === id);
    if (!vendor) return null;
    return vendor;
}

type ActionResponse<T = void> = {
    success: boolean;
    data?: T;
    error?: string;
};

export async function createVendor(organizationId: string, data: Omit<Vendor, 'id' | 'status' | 'lastAssessedAt' | 'createdAt' | 'organizationId'>): Promise<ActionResponse<Vendor>> {
    const newVendor: Vendor = {
        ...data,
        id: `v-${Date.now()}`,
        status: 'PENDING',
        lastAssessedAt: null,
        createdAt: new Date(),
        organizationId
    };
    mockVendors.push(newVendor);
    return { success: true, data: newVendor };
}

export async function updateVendor(id: string, data: Partial<Vendor>): Promise<ActionResponse<Vendor>> {
    const index = mockVendors.findIndex(v => v.id === id);
    if (index === -1) return { success: false, error: 'Vendor not found' };

    mockVendors[index] = { ...mockVendors[index], ...data };
    return { success: true, data: mockVendors[index] };
}

export async function deleteVendor(id: string): Promise<ActionResponse> {
    mockVendors = mockVendors.filter(v => v.id !== id);
    return { success: true };
}

export async function assessVendor(id: string, riskLevel: string): Promise<ActionResponse> {
    const index = mockVendors.findIndex(v => v.id === id);
    if (index === -1) return { success: false, error: 'Vendor not found' };

    mockVendors[index].riskLevel = riskLevel;
    mockVendors[index].status = 'ASSESSED';
    mockVendors[index].lastAssessedAt = new Date();

    return { success: true };
}

export async function getVendorStats(_organizationId: string) {
    // Return mock stats based on array
    return {
        total: mockVendors.length,
        assessed: mockVendors.filter(v => v.status === 'ASSESSED').length,
        pending: mockVendors.filter(v => v.status === 'PENDING').length,
        notAssessed: mockVendors.filter(v => v.status === 'NOT_ASSESSED').length,
        highRisk: mockVendors.filter(v => v.riskLevel === 'HIGH' || v.riskLevel === 'CRITICAL').length
    };
}