import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getPolicies, createPolicy } from '@/actions/policies';

export function usePolicies(organizationId?: string) {
    const queryClient = useQueryClient();

    const policiesQuery = useQuery({
        queryKey: ['policies', organizationId],
        queryFn: async () => {
            if (!organizationId) return [];
            return await getPolicies(organizationId);
        },
        enabled: !!organizationId,
    });

    const createPolicyMutation = useMutation({
        mutationFn: async (data: { title: string; content: string; version: string; department: string, user?: { id: string; email: string } }) => {
            if (!organizationId) throw new Error('Org ID missing');
            return await createPolicy(organizationId, data, data.user);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['policies', organizationId] });
        },
    });

    return {
        policies: policiesQuery.data || [],
        isLoading: policiesQuery.isLoading,
        isError: policiesQuery.isError,
        refetch: policiesQuery.refetch,
        createPolicy: createPolicyMutation.mutateAsync,
        isCreating: createPolicyMutation.isPending
    };
}
