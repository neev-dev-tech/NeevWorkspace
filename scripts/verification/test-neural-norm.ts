// @ts-nocheck
import fetch from 'node-fetch';

async function testNeuralNormalization() {
    console.log('--- Testing Neural Normalization ---');

    const API_URL = 'http://localhost:3000/api/v1/collector';
    const AGENT_TOKEN = 'grunt-token-123';

    // This payload doesn't match any deterministic cases in normalization.ts
    // It should trigger GPT-4o mapping.
    const ambiguousPayload = {
        device_id: 'AI-TEST-AGENT-01',
        control: 'SEC-10', // Made up code, AI should map it or find best candidate
        evidence_type: 'SECURITY_SCAN',
        timestamp: new Date().toISOString(),
        data: {
            title: "Nightly Security Compliance Scan",
            findings: [
                { id: "W01", severity: "High", description: "Default admin password not changed" },
                { id: "W02", severity: "Low", description: "SSH banner missing" }
            ],
            summary: "Critical vulnerabilities found in system baseline."
        }
    };

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${AGENT_TOKEN}`
            },
            body: JSON.stringify(ambiguousPayload)
        });

        const result = (await response.json()) as any;
        console.log('Result from Collector:', JSON.stringify(result, null, 2));

        if (result.status === 'Received') {
            console.log('\nPASSED: Collector received and processed the ambiguous payload.');
            console.log('AI Logic path was likely followed.');
        } else {
            console.error('\nFAILED: Collector rejected the payload.');
        }

    } catch (error: any) {
        console.error('Test Error:', error.message);
    }
}

testNeuralNormalization();
