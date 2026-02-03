// @ts-nocheck
// Simulate Windows Agent
const fetch = require('node-fetch'); // Assuming node-fetch is available or we use native fetch in Node 18+

const API_URL = 'http://localhost:3000/api/v1/collector';
const DEVICE_ID = 'WIN-WORKSTATION-01';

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
        console.log(`[Windows Agent] Sent ${payload.evidence_type} -> ${response.status} ${JSON.stringify(json)}`);
    } catch (e) {
        console.error('[Windows Agent] Error sending evidence:', e.message);
    }
}

async function run() {
    console.log(`[Windows Agent] Starting collection on ${DEVICE_ID}...`);

    // 1. Check LAPS (IAM-05)
    await sendEvidence({
        device_id: DEVICE_ID,
        control: 'IAM-05',
        evidence_type: 'CONFIG_STATE',
        timestamp: new Date().toISOString(),
        data: {
            laps_enabled: true,
            password_rotation_days: 14, // Compliant (<30)
            admin_account: 'Administrator'
        }
    });

    // 2. Check Patching (VUL-02)
    // Simulate a failure case
    await sendEvidence({
        device_id: DEVICE_ID,
        control: 'VUL-02',
        evidence_type: 'PATCH_STATUS',
        timestamp: new Date().toISOString(),
        data: {
            last_scan: new Date().toISOString(),
            missing_patches: [
                { kb: 'KB500123', severity: 'Critical', title: 'Security Update' }
            ]
        }
    });

    console.log('[Windows Agent] Collection complete.');
}

run();
