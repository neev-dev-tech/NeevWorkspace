'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    getAutomatedTests,
    createAutomatedTest,
    updateAutomatedTest,
    deleteAutomatedTest,
    runTest,
    runAllTests,
    getTestStats
} from '@/actions/tests';

// ============================================
// QUERY KEYS
// ============================================

export const testKeys = {
    all: ['tests'] as const,
    lists: () => [...testKeys.all, 'list'] as const,
    list: (orgId: string) => [...testKeys.lists(), orgId] as const,
    details: () => [...testKeys.all, 'detail'] as const,
    detail: (id: string) => [...testKeys.details(), id] as const,
    stats: (orgId: string) => [...testKeys.all, 'stats', orgId] as const,
};

// ============================================
// HOOKS
// ============================================

export function useTests(organizationId: string) {
    return useQuery({
        queryKey: testKeys.list(organizationId),
        queryFn: () => getAutomatedTests(organizationId),
        enabled: !!organizationId,
        // Tests might change frequently when running
        refetchInterval: 10000, // Refetch every 10 seconds
    });
}

export function useTestStats(organizationId: string) {
    return useQuery({
        queryKey: testKeys.stats(organizationId),
        queryFn: () => getTestStats(organizationId),
        enabled: !!organizationId,
        refetchInterval: 10000,
    });
}

export function useCreateTest() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ organizationId, data }: {
            organizationId: string;
            data: Parameters<typeof createAutomatedTest>[1]
        }) => createAutomatedTest(organizationId, data),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: testKeys.list(variables.organizationId) });
            queryClient.invalidateQueries({ queryKey: testKeys.stats(variables.organizationId) });
        },
    });
}

export function useRunTest() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => runTest(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: testKeys.all });
        },
    });
}

export function useRunAllTests() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (organizationId: string) => runAllTests(organizationId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: testKeys.all });
        },
    });
}

export function useUpdateTest() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: Parameters<typeof updateAutomatedTest>[1] }) =>
            updateAutomatedTest(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: testKeys.all });
        },
    });
}

export function useDeleteTest() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => deleteAutomatedTest(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: testKeys.all });
        },
    });
}
