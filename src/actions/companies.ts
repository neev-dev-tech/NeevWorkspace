'use server';

// NOTE: company model not yet implemented - placeholder implementations

export async function getCompanies() {
    return [];
}

export async function getCompany(id: string) {
    return null;
}

export async function createCompany(data: any) {
    return { success: false, error: 'Not yet implemented' };
}

export async function updateCompany(id: string, data: any) {
    return { success: false, error: 'Not yet implemented' };
}

export async function deleteCompany(id: string) {
    return { success: false, error: 'Not yet implemented' };
}

