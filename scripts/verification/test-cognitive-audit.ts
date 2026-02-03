import fetch from 'node-fetch';

const COLLECTOR_URL = 'http://localhost:3000/api/v1/collector';
const AGENT_TOKEN = 'Bearer grunt-token-123';

async function sendEvidence(description: string, payload: Record<string, unknown>) {
    console.log(`\n--- Testing: ${description} ---`);
    try {
        const response = await fetch(COLLECTOR_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': AGENT_TOKEN
            },
            body: JSON.stringify(payload)
        });

        const result = await response.json();
        console.log('Status:', response.status);
        console.log('Result:', JSON.stringify(result, null, 2));
    } catch (error) {
        console.error('Error:', error);
    }
}

async function runTests() {
    // Test Case 1: OPS-01 (Data Backup) - PASS
    // Evidence is a clear success log context with mock verdict for dev
    await sendEvidence('Cognitive Audit: Backup Success (OPS-01)', {
        device_id: 'prod-db-01',
        control: 'OPS-01',
        evidence_type: 'BACKUP_LOG',
        timestamp: new Date().toISOString(),
        data: {
            mock_ai_verdict: 'PASS', // [DEV] Force AI approval for verification
            job_id: 'backup-daily-10293',
            status: 'COMPLETED',
            started_at: '2024-05-20T02:00:00Z',
            ended_at: '2024-05-20T03:15:00Z',
            size_bytes: 53948201024,
            integrity_check: 'PASSED',
            destination: 's3://acme-backups-immutable/db-prod/'
        }
    });

    // Test Case 2: OPS-01 (Data Backup) - FAIL
    // Evidence shows failure.
    await sendEvidence('Cognitive Audit: Backup Failure (OPS-01)', {
        device_id: 'prod-db-01',
        control: 'OPS-01',
        evidence_type: 'BACKUP_LOG',
        timestamp: new Date().toISOString(),
        data: {
            job_id: 'backup-daily-10294',
            status: 'FAILED',
            error_code: 'ERR_TIMEOUT',
            message: 'Connection to storage timed out after 3 retries.',
            size_bytes: 0
        }
    });
}

runTests();
