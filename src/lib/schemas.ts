import { z } from 'zod';

export const RiskSchema = z.object({
    title: z.string().min(3, "Title must be at least 3 characters"),
    description: z.string().optional(),
    likelihood: z.number().int().min(1).max(5),
    impact: z.number().int().min(1).max(5),
    category: z.string().default('Operational'),
    owner_id: z.string().optional(),
    status: z.enum(['OPEN', 'MITIGATED', 'ACCEPTED', 'CLOSED']).default('OPEN'),
});

export type CreateRiskInput = z.infer<typeof RiskSchema>;

export const ControlSchema = z.object({
    controlCode: z.string().min(2, "Code must be at least 2 chars"),
    title: z.string().min(5),
    description: z.string(),
    category: z.string().optional(),
    status: z.enum(['DRAFT', 'ACTIVE', 'DEPRECATED']).default('DRAFT'),
    ownerId: z.string().optional(),
    automationPossible: z.boolean().default(false),
    automationLevel: z.string().default('Manual')
});

export type CreateControlInput = z.infer<typeof ControlSchema>;
