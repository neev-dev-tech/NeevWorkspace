import { openai, AI_MODELS } from '../ai';

export interface ScenarioEvent {
    timestampOffset: number; // Seconds from start
    type: 'LOG' | 'ALERT' | 'EVIDENCE';
    source: string; // device_id or user
    severity: 'INFO' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    message: string;
    details: Record<string, unknown>;
    controlId?: string; // If relevant to a control check
}

export class ScenarioProvider {
    /**
     * Generates a coherent timeline of events simulating a specific security scenario.
     */
    static async generateScenario(type: 'RANSOMWARE' | 'INSIDER_THREAT' | 'AUDIT_PREP'): Promise<ScenarioEvent[]> {
        if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'dummy-key-for-build') {
            // [DEV] Mock Fallback
            return this.getMockScenario(type);
        }

        try {
            const systemPrompt = `
You are a Cyber Security Red Team expert and GRC Specialist.
Your job is to generate a realistic "Attack Timeline" or "Compliance Story" for simulation (Digital Twin).

Context:
- The system ingests Logs, Alerts, and Evidence.
- Events should be causal (e.g., Login -> Failed Access -> Alert -> Lockout).
- Use relative time offsets (0 seconds, 60 seconds, etc.).

Instructions:
1. Generate a sequence of 5-10 events for the requested scenario type: "${type}".
2. Ensure the narrative makes technical sense.
3. Include specific details (IP addresses, filenames, error codes) in the 'details' object.
4. Map events to GRC Controls (e.g., IAM-01, OPS-01) where applicable.

Output JSON format:
{
  "events": [
    {
      "timestampOffset": number,
      "type": "LOG" | "ALERT" | "EVIDENCE",
      "source": "string",
      "severity": "INFO"..."CRITICAL",
      "message": "string",
      "details": {},
      "controlId": "string" (optional)
    }
  ]
}`;

            const response = await openai.chat.completions.create({
                model: AI_MODELS.SMART,
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: `Generate a ${type} scenario.` }
                ],
                response_format: { type: 'json_object' },
                temperature: 0.7, // Higher temp for creativity in scenarios
            });

            const text = response.choices[0].message.content || '{}';
            const result = JSON.parse(text);
            return result.events || [];

        } catch (error) {
            console.error('Scenario Generation Error:', error);
            return [];
        }
    }

    private static getMockScenario(type: string): ScenarioEvent[] {
        // Simple hardcoded fallback for dev
        return [
            {
                timestampOffset: 0,
                type: 'LOG',
                source: 'firewall-01',
                severity: 'INFO',
                message: `[MOCK ${type}] Simulation started.`,
                details: { type }
            },
            {
                timestampOffset: 5,
                type: 'ALERT',
                source: 'ids-01',
                severity: 'HIGH',
                message: 'Suspicious outbound traffic detected.',
                details: { dest_ip: '192.168.1.100' },
                controlId: 'SEC-01'
            }
        ];
    }
}
