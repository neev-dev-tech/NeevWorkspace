import { ReasoningProvider } from './ai/reasoning-provider';

interface RuleResult {
    compliant: boolean;
    reason: string;
}

interface ControlContext {
    title: string;
    description: string;
}

export class RulesEngine {

    static async evaluate(controlId: string, params: Record<string, unknown>, context?: ControlContext): Promise<RuleResult> {
        switch (controlId) {
            case 'IAM-05': // LAPS
                return this.evaluateLAPS(params);
            case 'VUL-02': // Patching
                return this.evaluatePatching(params);
            case 'IAM-01': // Privileged Access
                return this.evaluatePAM(params);
            case 'END-01': // Endpoint Security (Mac/Win)
                return this.evaluateEndpoint(params);
            default:
                // Fallback to Cognitive Assessment if context is available
                if (context) {
                    console.log(`[RulesEngine] No deterministic rule for ${controlId}. Delegating to AI.`);
                    const aiResult = await ReasoningProvider.evaluateCompliance(params, {
                        controlId,
                        title: context.title,
                        description: context.description
                    });

                    return {
                        compliant: aiResult.status === 'PASS',
                        reason: `[AI Audit] ${aiResult.reasoning} (Confidence: ${aiResult.confidence})`
                    };
                }

                return {
                    compliant: false,
                    reason: `No automated rules defined for ${controlId} and no context provided for AI analysis.`
                };
        }
    }

    private static evaluateEndpoint(params: Record<string, unknown>): RuleResult {
        // Mac/Win Encryption & Protection
        const encryption = params.filevault_enabled || params.bitlocker_enabled || params.encryption_enabled;
        const gatekeeper = params.gatekeeper_enabled !== false;

        if (!encryption) {
            return { compliant: false, reason: 'Disk encryption (FileVault/BitLocker) is disabled.' };
        }
        if (!gatekeeper) {
            return { compliant: false, reason: 'Gatekeeper/Security settings are disabled.' };
        }
        return { compliant: true, reason: 'Endpoint protection (Encryption/Gatekeeper) is active.' };
    }

    private static evaluateLAPS(params: Record<string, unknown>): RuleResult {
        if (!params.laps_enabled) {
            return { compliant: false, reason: 'LAPS is not enabled.' };
        }
        const days = Number(params.rotation_days) || 0;
        if (days > 30) {
            return { compliant: false, reason: `Password rotation (${days} days) exceeds 30 day policy.` };
        }
        return { compliant: true, reason: 'LAPS enabled and rotation schedule is compliant.' };
    }

    private static evaluatePatching(params: Record<string, unknown>): RuleResult {
        const missing = Number(params.missing_critical_patches) || 0;
        if (missing > 0) {
            return { compliant: false, reason: `Found ${missing} missing critical patches.` };
        }
        return { compliant: true, reason: 'No critical patches missing.' };
    }

    private static evaluatePAM(params: Record<string, unknown>): RuleResult {
        // Mock rule
        const admins = Number(params.admin_count) || 0;
        if (admins > 5) {
            return { compliant: false, reason: 'Too many global admins (>5).' };
        }
        return { compliant: true, reason: 'Admin count within limits.' };
    }
}
