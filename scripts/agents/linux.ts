// @ts-nocheck
// Simulate Linux Agent
const fetch = require('node-fetch'); // Node 18+ has native fetch, but using require for compatibility if needed.

const API_URL = 'http://localhost:3000/api/v1/collector';
const DEVICE_ID = 'LINUX-SERVER-DB01';

async function sendEvidence(payload) {
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer grunt-token-123'
            },
            body: JSON.stringify(payload)
        });
        const json = await response.json();
        console.log(`[Linux Agent] Sent ${payload.evidence_type} -> ${response.status} ${JSON.stringify(json)}`);
    } catch (e) {
        console.error('[Linux Agent] Error sending evidence:', e.message);
    }
}

async function run() {
    console.log(`[Linux Agent] Starting collection on ${DEVICE_ID}...`);

    // 1. Check PAM (IAM-01) - Check sudoers count
    await sendEvidence({
        device_id: DEVICE_ID,
        control: 'IAM-01',
        evidence_type: 'USER_LIST',
        timestamp: new Date().toISOString(),
        data: {
            users: ['root', 'deploy', 'backup'],
            admin_count: 3
        }
    });

    // 2. Check Patching (VUL-02)
    await sendEvidence({
        device_id: DEVICE_ID,
        control: 'VUL-02',
        evidence_type: 'PATCH_STATUS',
        timestamp: new Date().toISOString(),
        data: {
            last_scan: new Date().toISOString(),
            missing_patches: [] // Fully patched
        }
    });

    console.log('[Linux Agent] Collection complete.');
}

run();
