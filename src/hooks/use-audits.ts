'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    getAudits,
    getInternalAudits,
    getExternalAudits,
    createAudit,
    updateAudit,
    updateAuditStatus,
    deleteAudit,
    getAuditStats
} from '@/actions/audits';

// ============================================
// QUERY KEYS
// ============================================

export const auditKeys = {
    all: ['audits'] as const,
    lists: () => [...auditKeys.all, 'list'] as const,
    list: (orgId: string) => [...auditKeys.lists(), orgId] as const,
    internal: (orgId: string) => [...auditKeys.all, 'internal', orgId] as const,
    external: (orgId: string) => [...auditKeys.all, 'external', orgId] as const,
    details: () => [...auditKeys.all, 'detail'] as const,
    detail: (id: string) => [...auditKeys.details(), id] as const,
    stats: (orgId: string) => [...auditKeys.all, 'stats', orgId] as const,
};

// ============================================
// HOOKS
// ============================================

export function useAudits(organizationId: string) {
    return useQuery({
        queryKey: auditKeys.list(organizationId),
        queryFn: () => getAudits(organizationId),
        enabled: !!organizationId,
    });
}

export function useInternalAudits(organizationId: string) {
    return useQuery({
        queryKey: auditKeys.internal(organizationId),
        queryFn: () => getInternalAudits(organizationId),
        enabled: !!organizationId,
    });
}

export function useExternalAudits(organizationId: string) {
    return useQuery({
        queryKey: auditKeys.external(organizationId),
        queryFn: () => getExternalAudits(organizationId),
        enabled: !!organizationId,
    });
}

export function useAuditStats(organizationId: string) {
    return useQuery({
        queryKey: auditKeys.stats(organizationId),
        queryFn: () => getAuditStats(organizationId),
        enabled: !!organizationId,
    });
}

export function useCreateAudit() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ organizationId, data }: {
            organizationId: string;
            data: Parameters<typeof createAudit>[1]
        }) => createAudit(organizationId, data),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: auditKeys.list(variables.organizationId) });
            queryClient.invalidateQueries({ queryKey: auditKeys.internal(variables.organizationId) });
            queryClient.invalidateQueries({ queryKey: auditKeys.external(variables.organizationId) });
            queryClient.invalidateQueries({ queryKey: auditKeys.stats(variables.organizationId) });
        },
    });
}

export function useUpdateAudit() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: Parameters<typeof updateAudit>[1] }) =>
            updateAudit(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: auditKeys.all });
        },
    });
}

export function useUpdateAuditStatus() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, status }: { id: string; status: string }) =>
            updateAuditStatus(id, status),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: auditKeys.all });
        },
    });
}

export function useDeleteAudit() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => deleteAudit(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: auditKeys.all });
        },
    });
}
