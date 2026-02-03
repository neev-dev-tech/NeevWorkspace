import { openai, AI_MODELS } from '../ai';

interface NormalizedEvidence {
    controlId: string;
    status: 'PASS' | 'FAIL' | 'PARTIAL';
    rawParams: Record<string, unknown>;
    confidence: number;
}

export class NormalizationProvider {
    /**
     * Uses GPT-4o to analyze a raw evidence payload and map it to a GRC control.
     */
    static async suggestMapping(payload: Record<string, unknown>): Promise<NormalizedEvidence | null> {
        if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'dummy-key-for-build') {
            console.warn('[AI] Skipping neural normalization: No API key configured.');
            return null;
        }

        try {
            const systemPrompt = `You are an expert GRC (Governance, Risk, and Compliance) AI.
Your task is to analyze raw security evidence and map it to a specific Control ID.

CONTEXT:
- Control IDs are typically formatted as: IAM-05 (LAPS), VUL-02 (Patching), END-01 (Device Security), etc.
- You must decide if the evidence indicates a PASS, FAIL, or PARTIAL status.
- You must extract specific parameters that justifiable the decision.

OUTPUT FORMAT (Strict JSON):
{
  "controlId": "string",
  "status": "PASS" | "FAIL" | "PARTIAL",
  "rawParams": { "key": "value", ... },
  "confidence": number (0.0 to 1.0),
  "reason": "string"
}`;

            const userPrompt = `Payload to analyze:
${JSON.stringify(payload, null, 2)}`;

            const response = await openai.chat.completions.create({
                model: AI_MODELS.SMART,
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt }
                ],
                response_format: { type: 'json_object' }
            });

            const result = JSON.parse(response.choices[0].message.content || '{}');

            if (!result.controlId || !result.status) {
                return null;
            }

            return {
                controlId: result.controlId,
                status: result.status,
                rawParams: {
                    ...result.rawParams,
                    ai_reason: result.reason,
                    ai_confidence: result.confidence
                },
                confidence: result.confidence || 0.5
            };

        } catch (error) {
            console.error('[AI] Neural Normalization Error:', error);
            return null;
        }
    }
}
