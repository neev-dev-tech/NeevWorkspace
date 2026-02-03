import { NormalizationProvider } from './ai/normalization-provider';

interface NormalizedEvidence {
    controlId: string; // The unified control code e.g. IAM-05
    status: 'PASS' | 'FAIL' | 'PARTIAL';
    rawParams: Record<string, unknown>; // Key metrics extracted
    confidence: number;
}

export class NormalizationEngine {

    static async normalize(payload: Record<string, unknown>): Promise<NormalizedEvidence> {
        const evidence_type = payload.evidence_type as string | undefined;
        const control = payload.control as string | undefined;

        // Default fallback
        const normalized: NormalizedEvidence = {
            controlId: control || 'UNKNOWN',
            status: 'FAIL',
            rawParams: (payload.data as Record<string, unknown>) || {},
            confidence: 0
        };

        // 1. Try deterministic mapping first
        let result: NormalizedEvidence | null = null;
        switch (evidence_type as string) {
            case 'CONFIG_STATE':
                result = this.normalizeConfigState(payload);
                break;
            case 'PATCH_STATUS':
                result = this.normalizePatchStatus(payload);
                break;
            case 'USER_LIST':
                result = this.normalizeUserList(payload);
                break;
        }

        // 2. If deterministic found a match with high confidence, return it
        if (result && result.confidence > 0.8) {
            return result;
        }

        // 3. Fallback to Neural Normalization (AI)
        console.log(`[Normalization] Deterministic confidence low or no match for ${evidence_type}. Attempting neural mapping...`);
        const neuralResult = await NormalizationProvider.suggestMapping(payload);

        if (neuralResult) {
            console.log(`[Normalization] Neural mapping successful for ${neuralResult.controlId} with confidence ${neuralResult.confidence}`);
            return neuralResult;
        }

        return result || normalized;
    }

    private static normalizeConfigState(payload: Record<string, unknown>): NormalizedEvidence {
        const data = (payload.data as Record<string, unknown>) || {};
        const control = payload.control as string;

        // Example: LAPS
        if (control === 'IAM-05') {
            return {
                controlId: control,
                status: data.laps_enabled ? 'PASS' : 'FAIL',
                rawParams: {
                    laps_enabled: data.laps_enabled,
                    rotation_days: data.password_rotation_days
                },
                confidence: 1.0
            };
        }

        return {
            controlId: control,
            status: 'FAIL',
            rawParams: data,
            confidence: 0.5
        };
    }

    private static normalizePatchStatus(payload: Record<string, unknown>): NormalizedEvidence {
        const data = (payload.data as Record<string, unknown>) || {};
        const control = payload.control as string;

        // Control VUL-02
        const missingPatches = (data.missing_patches as Array<Record<string, unknown>>) || [];
        const missingCritical = missingPatches.filter((p) => p.severity === 'Critical').length || 0;

        return {
            controlId: control || 'VUL-02',
            status: missingCritical === 0 ? 'PASS' : 'FAIL',
            rawParams: {
                missing_critical_patches: missingCritical,
                last_scan: data.last_scan
            },
            confidence: 0.9
        };
    }

    private static normalizeUserList(payload: Record<string, unknown>): NormalizedEvidence {
        const control = payload.control as string;
        const data = (payload.data as Record<string, unknown>) || {};
        // Logic to check unauthorized admins etc.
        // For now, pass through
        return {
            controlId: control,
            status: 'PARTIAL', // Requires manual review usually
            rawParams: {
                user_count: (data.users as unknown[])?.length || 0
            },
            confidence: 0.7
        };
    }
}
