'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    getEvidenceTasks,
    createEvidenceTask,
    updateEvidenceTask,
    deleteEvidenceTask,
    submitEvidence,
    reviewEvidence,
    getEvidenceTaskStats
} from '@/actions/evidence-tasks';

// ============================================
// QUERY KEYS
// ============================================

export const evidenceTaskKeys = {
    all: ['evidenceTasks'] as const,
    lists: () => [...evidenceTaskKeys.all, 'list'] as const,
    list: (orgId: string) => [...evidenceTaskKeys.lists(), orgId] as const,
    details: () => [...evidenceTaskKeys.all, 'detail'] as const,
    detail: (id: string) => [...evidenceTaskKeys.details(), id] as const,
    stats: (orgId: string) => [...evidenceTaskKeys.all, 'stats', orgId] as const,
};

// ============================================
// HOOKS
// ============================================

export function useEvidenceTasks(organizationId: string) {
    return useQuery({
        queryKey: evidenceTaskKeys.list(organizationId),
        queryFn: () => getEvidenceTasks(organizationId),
        enabled: !!organizationId,
    });
}

export function useEvidenceTaskStats(organizationId: string) {
    return useQuery({
        queryKey: evidenceTaskKeys.stats(organizationId),
        queryFn: () => getEvidenceTaskStats(organizationId),
        enabled: !!organizationId,
    });
}

export function useCreateEvidenceTask() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ organizationId, data }: {
            organizationId: string;
            data: Parameters<typeof createEvidenceTask>[1]
        }) => createEvidenceTask(organizationId, data),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: evidenceTaskKeys.list(variables.organizationId) });
            queryClient.invalidateQueries({ queryKey: evidenceTaskKeys.stats(variables.organizationId) });
        },
    });
}

export function useUpdateEvidenceTask() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: Parameters<typeof updateEvidenceTask>[1] }) =>
            updateEvidenceTask(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: evidenceTaskKeys.all });
        },
    });
}

export function useSubmitEvidence() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => submitEvidence(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: evidenceTaskKeys.all });
        },
    });
}

export function useReviewEvidence() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, approved }: { id: string; approved: boolean }) =>
            reviewEvidence(id, approved),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: evidenceTaskKeys.all });
        },
    });
}

export function useDeleteEvidenceTask() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => deleteEvidenceTask(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: evidenceTaskKeys.all });
        },
    });
}
