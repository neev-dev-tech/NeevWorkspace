'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    getVendors,
    createVendor,
    updateVendor,
    deleteVendor,
    assessVendor,
    getVendorStats
} from '@/actions/vendors';

// ============================================
// QUERY KEYS
// ============================================

export const vendorKeys = {
    all: ['vendors'] as const,
    lists: () => [...vendorKeys.all, 'list'] as const,
    list: (orgId: string) => [...vendorKeys.lists(), orgId] as const,
    details: () => [...vendorKeys.all, 'detail'] as const,
    detail: (id: string) => [...vendorKeys.details(), id] as const,
    stats: (orgId: string) => [...vendorKeys.all, 'stats', orgId] as const,
};

// ============================================
// HOOKS
// ============================================

export function useVendors(organizationId: string) {
    return useQuery({
        queryKey: vendorKeys.list(organizationId),
        queryFn: () => getVendors(organizationId),
        enabled: !!organizationId,
    });
}

export function useVendorStats(organizationId: string) {
    return useQuery({
        queryKey: vendorKeys.stats(organizationId),
        queryFn: () => getVendorStats(organizationId),
        enabled: !!organizationId,
    });
}

export function useCreateVendor() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ organizationId, data }: {
            organizationId: string;
            data: { name: string; category: string; riskLevel?: string; dataAccess?: string[] }
        }) => createVendor(organizationId, data),
        onSuccess: (_, variables) => {
            // Invalidate and refetch vendors list
            queryClient.invalidateQueries({
                queryKey: vendorKeys.list(variables.organizationId)
            });
            queryClient.invalidateQueries({
                queryKey: vendorKeys.stats(variables.organizationId)
            });
        },
    });
}

export function useUpdateVendor() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, data }: {
            id: string;
            data: Parameters<typeof updateVendor>[1]
        }) => updateVendor(id, data),
        onSuccess: () => {
            // Invalidate all vendor queries
            queryClient.invalidateQueries({ queryKey: vendorKeys.all });
        },
    });
}

export function useDeleteVendor() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => deleteVendor(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: vendorKeys.all });
        },
    });
}

export function useAssessVendor() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, riskLevel }: { id: string; riskLevel: string }) =>
            assessVendor(id, riskLevel),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: vendorKeys.all });
        },
    });
}
