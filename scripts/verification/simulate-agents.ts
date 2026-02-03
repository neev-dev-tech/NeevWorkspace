
// @ts-nocheck
import { POST } from '../../src/app/api/v1/collector/route';
import { prisma } from '../../src/lib/db';

async function simulateAgent(name, payload) {
    console.log(`\n--- Simulating ${name} ---`);
    try {
        const req = new Request('http://localhost:3000/api/v1/collector', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer grunt-token-123'
            },
            body: JSON.stringify(payload)
        });

        const res = await POST(req);
        const json = await res.json();
        console.log(`Response: ${res.status}`, json);
    } catch (e) {
        console.error('Simulation Error:', e);
    }
}

async function run() {
    // 1. Windows Agent (LAPS)
    await simulateAgent('Windows Agent', {
        device_id: 'WIN-SIM-01',
        control: 'IAM-05',
        evidence_type: 'CONFIG_STATE',
        timestamp: new Date().toISOString(),
        data: {
            laps_enabled: true,
            password_rotation_days: 15
        }
    });

    // 2. Linux Agent (Patching)
    await simulateAgent('Linux Agent', {
        device_id: 'LINUX-SIM-01',
        control: 'VUL-02',
        evidence_type: 'PATCH_STATUS',
        timestamp: new Date().toISOString(),
        data: {
            last_scan: new Date().toISOString(),
            missing_patches: []
        }
    });

    // 3. Cloud Collector (Intune)
    await simulateAgent('Cloud Collector', {
        device_id: 'INTUNE-SIM-01',
        control: 'IAM-05',
        evidence_type: 'CONFIG_STATE',
        timestamp: new Date().toISOString(),
        data: {
            laps_enabled: false, // Fail case
            password_rotation_days: 0
        }
    });

    // 4. Mac Agent (FileVault)
    await simulateAgent('Mac Agent', {
        device_id: 'MAC-SIM-01',
        control: 'END-01',
        evidence_type: 'CONFIG_STATE',
        timestamp: new Date().toISOString(),
        data: {
            os_version: 'macOS Sonoma 14.2',
            filevault_enabled: true,
            gatekeeper_enabled: true
        }
    });

    await prisma.$disconnect();
}

run();
