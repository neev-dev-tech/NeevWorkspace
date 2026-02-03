import { openai, AI_MODELS } from '../ai';

interface ComplianceResult {
    status: 'PASS' | 'FAIL' | 'PARTIAL';
    reasoning: string;
    confidence: number;
}

interface ControlContext {
    controlId: string;
    title: string;
    description: string;
}

export class ReasoningProvider {
    /**
     * Evaluates whether the provided evidence satisfies the control requirements.
     * Uses GPT-4o to act as an expert IT Auditor.
     */
    static async evaluateCompliance(
        evidence: Record<string, unknown>,
        control: ControlContext
    ): Promise<ComplianceResult> {
        if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'dummy-key-for-build') {
            // [DEV] support mock verdict for testing flow
            const mockVerdict = evidence['mock_ai_verdict'] as 'PASS' | 'FAIL' | 'PARTIAL' | undefined;
            if (mockVerdict) {
                return {
                    status: mockVerdict,
                    reasoning: 'Dev Mock: AI simulated approval based on payload flag.',
                    confidence: 0.99
                };
            }

            // Fallback if no API key
            return {
                status: 'PARTIAL',
                reasoning: 'AI Reasoning unavailable (No API Key).',
                confidence: 0
            };
        }

        try {
            const systemPrompt = `
You are an expert IT Compliance Auditor (CISA certified). 
Your job is to evaluate whether a piece of technical evidence satisfies a specific GRC Control.

Context:
- Control ID: ${control.controlId}
- Title: ${control.title}
- Requirement: ${control.description}

Instructions:
1. Analyze the provided structured evidence JSON.
2. Determine if the evidence proves that the control requirement is met.
3. Be strict but fair. If evidence is missing critical fields needed for verification, FAIL it.
4. If the evidence partialy meets the requirement or requires human judgment, return PARTIAL.
5. Provide a concise "reasoning" paragraph explaining your decision (audit trail).
6. Provide a confidence score (0.0 - 1.0).

Return JSON format only:
{
  "status": "PASS" | "FAIL" | "PARTIAL",
  "reasoning": "string",
  "confidence": number
}`;

            const userPrompt = `Evidence Payload:\n${JSON.stringify(evidence, null, 2)}`;

            const response = await openai.chat.completions.create({
                model: AI_MODELS.SMART,
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt }
                ],
                response_format: { type: 'json_object' },
                temperature: 0.1,
            });

            const text = response.choices[0].message.content || '{}';
            const result = JSON.parse(text);

            return {
                status: result.status || 'PARTIAL',
                reasoning: result.reasoning || 'AI could not generate reasoning.',
                confidence: result.confidence || 0.5
            };

        } catch (error) {
            console.error('AI Reasoning Error:', error);
            return {
                status: 'PARTIAL',
                reasoning: 'AI Reasoning failed due to technical error. Manual review required.',
                confidence: 0
            };
        }
    }
}
