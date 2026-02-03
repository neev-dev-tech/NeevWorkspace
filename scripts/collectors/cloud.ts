// @ts-nocheck
// Simulate Cloud Collector (AWS/Entra)
const fetch = require('node-fetch');

const API_URL = 'http://localhost:3000/api/v1/collector';
const DEVICE_ID = 'ENTRA-ID-TENANT-01';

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
        console.log(`[Cloud Collector] Sent ${payload.evidence_type} -> ${response.status} ${JSON.stringify(json)}`);
    } catch (e) {
        console.error('[Cloud Collector] Error sending evidence:', e.message);
    }
}

async function run() {
    console.log(`[Cloud Collector] Starting sync for ${DEVICE_ID}...`);

    // 1. Check MFA (IAM-05 logic or IAM-02? User spec says IAM-05 is LAPS. IAM-02 is MFA.)
    // Let's create a rule logic for IAM-02 if we missed it, or just send raw data and see what normalization does.
    // Normalization engine currently handles IAM-05, VUL-02. 
    // Let's add IAM-05 (LAPS) here too as cloud managed devices might report it.

    // Simulating IAM-05 (LAPS) for Intune devices
    await sendEvidence({
        device_id: 'INTUNE-MANAGED-LAPTOP-99',
        control: 'IAM-05',
        evidence_type: 'CONFIG_STATE',
        timestamp: new Date().toISOString(),
        data: {
            laps_enabled: true,
            password_rotation_days: 7
        }
    });

    console.log('[Cloud Collector] Sync complete.');
}

run();
