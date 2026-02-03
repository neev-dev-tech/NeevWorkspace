
// @ts-nocheck
// Simulate Mac Agent (FileVault/Gatekeeper)
const fetch = require('node-fetch');

const API_URL = 'http://localhost:3000/api/v1/collector';
const DEVICE_ID = 'MAC-SIM-01';

async function sendEvidence(payload) {
    try {
        const res = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        console.log(`[Mac Agent] Sent ${payload.evidence_type}:`, data.status);
    } catch (e) {
        console.error('[Mac Agent] Error sending evidence:', e.message);
    }
}

async function run() {
    console.log('--- Starting Mac Agent Simulation ---');

    // 1. Check FileVault (Encryption)
    // Control: END-01 (End Point Protection)
    await sendEvidence({
        device_id: DEVICE_ID,
        control: 'END-01',
        evidence_type: 'CONFIG_STATE',
        timestamp: new Date().toISOString(),
        data: {
            os_version: 'macOS Sonoma 14.2',
            filevault_enabled: true,
            gatekeeper_enabled: true,
            firewall_enabled: true,
            sip_enabled: true // System Integrity Protection
        }
    });
}

run();
